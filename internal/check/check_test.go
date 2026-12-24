package check_test

import (
	"bytes"
	"context"
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"slices"
	"strings"
	"sync"
	"testing"
	"testing/synctest"
	"time"

	"github.com/ReidMason/devkit/v3/internal/check"
)

type call struct{ dir, cmd string }

type fakeRunner struct {
	mu      sync.Mutex
	calls   []call
	results map[string]result
}

type result struct {
	output string
	err    error
}

func (f *fakeRunner) Run(_ context.Context, dir, name string, args ...string) (string, error) {
	cmd := strings.Join(append([]string{name}, args...), " ")
	f.mu.Lock()
	defer f.mu.Unlock()
	f.calls = append(f.calls, call{dir, cmd})
	r := f.results[cmd]
	return r.output, r.err
}

func (f *fakeRunner) ran(cmd string) bool {
	for _, c := range f.calls {
		if c.cmd == cmd {
			return true
		}
	}
	return false
}

func (f *fakeRunner) ranMatching(sub string) bool {
	for _, c := range f.calls {
		if strings.Contains(c.cmd, sub) {
			return true
		}
	}
	return false
}

func repo(t *testing.T, files ...string) string {
	t.Helper()
	root := t.TempDir()
	for _, f := range files {
		p := filepath.Join(root, f)
		if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, nil, 0o644); err != nil {
			t.Fatal(err)
		}
	}
	writeConfigs(t, root, isDir(root, "web"))
	return root
}

func isDir(root, name string) bool {
	fi, err := os.Stat(filepath.Join(root, name))
	return err == nil && fi.IsDir()
}

func run(t *testing.T, dir string, r check.Runner, args ...string) (int, string) {
	t.Helper()
	var out bytes.Buffer
	code := check.Run(context.Background(), dir, args, r, &out)
	return code, out.String()
}

func TestGoRepoPassesWithSummaryLine(t *testing.T) {
	r := &fakeRunner{}
	code, out := run(t, repo(t, "go.mod"), r)

	if code != 0 {
		t.Fatalf("exit = %d, output:\n%s", code, out)
	}
	if !r.ran("go vet ./...") || !r.ran("go test ./...") {
		t.Errorf("calls = %v", r.calls)
	}
	if strings.TrimSpace(out) != "check: 5 passed" {
		t.Errorf("output = %q", out)
	}
}

func TestFailureNamesCheckLocationAndHint(t *testing.T) {
	root := repo(t, "go.mod")
	r := &fakeRunner{results: map[string]result{
		"go vet ./...": {"main.go:3: unreachable code", errors.New("exit status 1")},
	}}
	code, out := run(t, root, r)

	if code == 0 {
		t.Fatal("exit = 0, want non-zero")
	}
	for _, want := range []string{"FAIL go vet", root, "main.go:3: unreachable code", "fix:", "check: 1 failed, 4 passed"} {
		if !strings.Contains(out, want) {
			t.Errorf("output missing %q:\n%s", want, out)
		}
	}
}

func TestFastSkipsTests(t *testing.T) {
	r := &fakeRunner{}
	code, out := run(t, repo(t, "go.mod"), r, "--fast")

	if code != 0 || r.ran("go test ./...") || !r.ran("go vet ./...") {
		t.Errorf("code=%d calls=%v", code, r.calls)
	}
	if strings.TrimSpace(out) != "check: 4 passed" {
		t.Errorf("output = %q", out)
	}
}

func TestDetectsRepoRootFromSubdirectory(t *testing.T) {
	root := repo(t, "go.mod", "internal/x/x.go")
	r := &fakeRunner{}
	run(t, filepath.Join(root, "internal", "x"), r)

	for _, c := range r.calls {
		if c.dir != root {
			t.Errorf("%s ran in %s, want %s", c.cmd, c.dir, root)
		}
	}
	if len(r.calls) != 4 {
		t.Errorf("calls = %v", r.calls)
	}
}

func TestWebOnlyRepoRunsInstallBuildLintInWebDir(t *testing.T) {
	root := repo(t, "web/package.json")
	r := &fakeRunner{}
	code, out := run(t, root, r)

	want := []call{
		{filepath.Join(root, "web"), "pnpm install --frozen-lockfile"},
		{filepath.Join(root, "web"), "pnpm build"},
		{filepath.Join(root, "web"), "pnpm lint"},
		{root, editorconfigCmd},
	}
	if code != 0 || !sameCalls(r.calls, want) {
		t.Errorf("code=%d calls=%v", code, r.calls)
	}
	if strings.TrimSpace(out) != "check: 5 passed" {
		t.Errorf("output = %q", out)
	}
}

func sameCalls(got, want []call) bool {
	if len(got) != len(want) {
		return false
	}
	for _, c := range want {
		if !slices.Contains(got, c) {
			return false
		}
	}
	return true
}

type span struct{ start, end time.Time }

type slowRunner struct {
	mu    sync.Mutex
	spans map[string]span
}

func (s *slowRunner) Run(_ context.Context, _, name string, args ...string) (string, error) {
	start := time.Now()
	time.Sleep(time.Second)
	s.mu.Lock()
	defer s.mu.Unlock()
	s.spans[strings.Join(append([]string{name}, args...), " ")] = span{start, time.Now()}
	return "", nil
}

func TestIndependentChecksOverlapAndDependentOnesWait(t *testing.T) {
	root := appRepo(t, nil)
	writeFile(t, root, "web/package.json", []byte(`{"scripts":{"test":"vitest run"}}`))
	synctest.Test(t, func(t *testing.T) {
		r := &slowRunner{spans: map[string]span{}}
		_, out := run(t, root, r)

		install, build := r.spans["pnpm install --frozen-lockfile"], r.spans["pnpm build"]
		if !r.spans["go vet ./..."].start.Equal(install.start) {
			t.Error("go vet did not overlap web install")
		}
		if !r.spans["go test ./..."].start.Equal(r.spans["pnpm test"].start) {
			t.Error("go test did not overlap web test")
		}
		for _, cmd := range []string{"pnpm test", "pnpm lint"} {
			if r.spans[cmd].start.Before(install.end) {
				t.Errorf("%s started before web install finished", cmd)
			}
		}
		for _, cmd := range []string{"pnpm test", "go test ./..."} {
			for other, s := range r.spans {
				compiles := other == "go vet ./..." || strings.HasPrefix(other, "go run ")
				if compiles && r.spans[cmd].start.Before(s.end) {
					t.Errorf("%s started before %s finished", cmd, other)
				}
			}
		}
		for cmd, s := range r.spans {
			if cmd != "pnpm build" && build.start.Before(s.end) {
				t.Errorf("web build overlapped %s", cmd)
			}
		}
		if !strings.Contains(out, "in 3.0s (go vet 1.0s, go test 1.0s, web install 1.0s, web build 1.0s") {
			t.Errorf("output = %q", out)
		}
	})
}

func webTestRepo(t *testing.T, packageJSON string) string {
	t.Helper()
	root := repo(t, "web/package.json")
	if err := os.WriteFile(filepath.Join(root, "web", "package.json"), []byte(packageJSON), 0o644); err != nil {
		t.Fatal(err)
	}
	return root
}

func TestWebTestRunsWhenScriptDefined(t *testing.T) {
	root := webTestRepo(t, `{"scripts":{"test":"vitest run"}}`)
	r := &fakeRunner{}
	code, _ := run(t, root, r)

	if code != 0 || !slices.Contains(r.calls, call{filepath.Join(root, "web"), "pnpm test"}) {
		t.Errorf("code=%d calls=%v", code, r.calls)
	}
}

func TestWebTestSkippedWithoutScript(t *testing.T) {
	r := &fakeRunner{}
	run(t, webTestRepo(t, `{"scripts":{"build":"vite build"}}`), r)

	if r.ran("pnpm test") {
		t.Errorf("unexpected pnpm test: %v", r.calls)
	}
}

func TestWebTestSkippedUnderFast(t *testing.T) {
	r := &fakeRunner{}
	run(t, webTestRepo(t, `{"scripts":{"test":"vitest run"}}`), r, "--fast")

	if r.ran("pnpm test") {
		t.Errorf("unexpected pnpm test: %v", r.calls)
	}
}

func TestGoOnlyRepoSkipsWebChecks(t *testing.T) {
	r := &fakeRunner{}
	run(t, repo(t, "go.mod"), r)

	for _, c := range r.calls {
		if strings.HasPrefix(c.cmd, "pnpm") {
			t.Errorf("unexpected %v", c)
		}
	}
}

func TestRepoWithGoAndWebRunsBoth(t *testing.T) {
	r := &fakeRunner{}
	code, out := run(t, appRepo(t, nil), r)

	if code != 0 || len(r.calls) != 7 {
		t.Errorf("code=%d calls=%v", code, r.calls)
	}
	if strings.TrimSpace(out) != "check: 12 passed" {
		t.Errorf("output = %q", out)
	}
}

func TestWebFailureReportsCheckNameAndOutput(t *testing.T) {
	r := &fakeRunner{results: map[string]result{
		"pnpm lint": {"src/App.tsx: unused export", errors.New("exit status 1")},
	}}
	code, out := run(t, repo(t, "web/package.json"), r)

	if code == 0 {
		t.Fatal("exit = 0, want non-zero")
	}
	for _, want := range []string{"FAIL web lint", "src/App.tsx: unused export", "check: 1 failed, 4 passed"} {
		if !strings.Contains(out, want) {
			t.Errorf("output missing %q:\n%s", want, out)
		}
	}
}

func TestUnknownFlagFails(t *testing.T) {
	code, _ := run(t, repo(t, "go.mod"), &fakeRunner{}, "--bogus")
	if code == 0 {
		t.Error("exit = 0, want non-zero")
	}
}

func canonical(t *testing.T, name string) []byte {
	t.Helper()
	b, err := os.ReadFile(filepath.Join("..", "..", "configs", name))
	if err != nil {
		t.Fatal(err)
	}
	return b
}

func writeFile(t *testing.T, root, rel string, body []byte) {
	t.Helper()
	p := filepath.Join(root, rel)
	if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(p, body, 0o644); err != nil {
		t.Fatal(err)
	}
}

func syncedRepo(t *testing.T, web bool) string {
	t.Helper()
	root := t.TempDir()
	writeConfigs(t, root, web)
	return root
}

func writeConfigs(t *testing.T, root string, web bool) {
	t.Helper()
	writeFile(t, root, ".editorconfig", canonical(t, "editorconfig"))
	writeFile(t, root, ".editorconfig-checker.json", canonical(t, "editorconfig-checker.json"))
	if web {
		writeFile(t, root, "web/eslint.config.js", canonical(t, "eslint.config.js"))
		writeFile(t, root, "web/tsconfig.json", canonical(t, "tsconfig.json"))
		writeFile(t, root, "web/src/base.css", canonical(t, "base.css"))
	}
}

func snapshot(t *testing.T, root string) map[string]string {
	t.Helper()
	m := map[string]string{}
	err := filepath.WalkDir(root, func(p string, d os.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return err
		}
		b, err := os.ReadFile(p)
		m[p] = string(b)
		return err
	})
	if err != nil {
		t.Fatal(err)
	}
	return m
}

func TestSyncedConfigsPass(t *testing.T) {
	code, out := run(t, syncedRepo(t, true), &fakeRunner{})
	if code != 0 {
		t.Fatalf("exit = %d, output:\n%s", code, out)
	}
}

func TestDriftedAndMissingConfigsFailNamingFileWithoutWriting(t *testing.T) {
	root := syncedRepo(t, true)
	writeFile(t, root, ".editorconfig", []byte("root = false\n"))
	if err := os.Remove(filepath.Join(root, "web", "tsconfig.json")); err != nil {
		t.Fatal(err)
	}
	before := snapshot(t, root)

	code, out := run(t, root, &fakeRunner{})

	if code == 0 {
		t.Fatal("exit = 0, want non-zero")
	}
	for _, want := range []string{".editorconfig", "web/tsconfig.json", "--fix"} {
		if !strings.Contains(out, want) {
			t.Errorf("output missing %q:\n%s", want, out)
		}
	}
	if strings.Contains(out, ".editorconfig-checker.json") || strings.Contains(out, "eslint.config.js") {
		t.Errorf("synced files reported:\n%s", out)
	}
	if !reflect.DeepEqual(before, snapshot(t, root)) {
		t.Error("working tree changed without --fix")
	}
}

func TestFixRewritesDriftedAndMissingConfigs(t *testing.T) {
	root := syncedRepo(t, true)
	writeFile(t, root, ".editorconfig", []byte("root = false\n"))
	if err := os.Remove(filepath.Join(root, "web", "tsconfig.json")); err != nil {
		t.Fatal(err)
	}

	code, out := run(t, root, &fakeRunner{}, "--fix")

	if code != 0 {
		t.Fatalf("exit = %d, output:\n%s", code, out)
	}
	for rel, name := range map[string]string{".editorconfig": "editorconfig", "web/tsconfig.json": "tsconfig.json"} {
		got, err := os.ReadFile(filepath.Join(root, rel))
		if err != nil || !bytes.Equal(got, canonical(t, name)) {
			t.Errorf("%s not restored (err=%v)", rel, err)
		}
	}
}

func TestWebConfigsOnlyCheckedWhenWebDirExists(t *testing.T) {
	root := syncedRepo(t, false)
	before := snapshot(t, root)

	code, out := run(t, root, &fakeRunner{}, "--fix")

	if code != 0 {
		t.Fatalf("exit = %d, output:\n%s", code, out)
	}
	if !reflect.DeepEqual(before, snapshot(t, root)) {
		t.Error("web configs written to a repo without web/")
	}
}

func TestMissingToolIsReportedByName(t *testing.T) {
	root := repo(t, "web/package.json")
	r := &fakeRunner{results: map[string]result{
		"pnpm install --frozen-lockfile": {err: &exec.Error{Name: "pnpm", Err: exec.ErrNotFound}},
	}}
	code, out := run(t, root, r)
	if code == 0 || !strings.Contains(out, "required tool `pnpm` not found on PATH") {
		t.Fatalf("exit = %d:\n%s", code, out)
	}
}

func TestEveryFailingCheckHintNamesAStandard(t *testing.T) {
	for _, c := range check.Checks() {
		if !strings.Contains(c.Hint, "docs/standards/") && !strings.Contains(c.Hint, "docs/agents/") {
			t.Errorf("%s: hint %q names no Standard", c.Name, c.Hint)
		}
	}
}
