package check_test

import (
	"bytes"
	"context"
	"errors"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"

	"github.com/ReidMason/devkit/internal/check"
)

type call struct{ dir, cmd string }

type fakeRunner struct {
	calls   []call
	results map[string]result
}

type result struct {
	output string
	err    error
}

func (f *fakeRunner) Run(_ context.Context, dir, name string, args ...string) (string, error) {
	cmd := strings.Join(append([]string{name}, args...), " ")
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
	return root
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
	if strings.TrimSpace(out) != "check: 4 passed" {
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
	for _, want := range []string{"FAIL go vet", root, "main.go:3: unreachable code", "fix:", "check: 1 failed, 3 passed"} {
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
	if strings.TrimSpace(out) != "check: 3 passed" {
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
	if code != 0 || !slices.Equal(r.calls, want) {
		t.Errorf("code=%d calls=%v", code, r.calls)
	}
	if strings.TrimSpace(out) != "check: 4 passed" {
		t.Errorf("output = %q", out)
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
	code, out := run(t, repo(t, "go.mod", "web/package.json"), r)

	if code != 0 || len(r.calls) != 7 {
		t.Errorf("code=%d calls=%v", code, r.calls)
	}
	if strings.TrimSpace(out) != "check: 7 passed" {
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
	for _, want := range []string{"FAIL web lint", "src/App.tsx: unused export", "check: 1 failed, 3 passed"} {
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
