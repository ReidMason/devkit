package check_test

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"regexp"
	"strings"
	"testing"

	"github.com/ReidMason/devkit/v3/configs"
)

const (
	editorconfigCmd = "go run github.com/editorconfig-checker/editorconfig-checker/v3/cmd/editorconfig-checker@v3.11.3"
	golangciPrefix  = "go run github.com/golangci/golangci-lint/v2/cmd/golangci-lint@v2.15.0 run --config "
)

type recordingRunner struct {
	fakeRunner
	configAtCall string
}

func (f *recordingRunner) Run(ctx context.Context, dir, name string, args ...string) (string, error) {
	for i, a := range args {
		if a == "--config" && i+1 < len(args) {
			b, err := os.ReadFile(args[i+1])
			if err != nil {
				return "", err
			}
			f.configAtCall = string(b)
		}
	}
	return f.fakeRunner.Run(ctx, dir, name, args...)
}

func TestLintChecksRunPinnedTools(t *testing.T) {
	r := &fakeRunner{}
	code, out := run(t, repo(t, "go.mod"), r)

	if code != 0 {
		t.Fatalf("exit = %d, output:\n%s", code, out)
	}
	if !r.ran(editorconfigCmd) {
		t.Errorf("editorconfig-checker not run: %v", r.calls)
	}
	if !r.ranMatching(golangciPrefix) {
		t.Errorf("golangci-lint not run with pinned version and --config: %v", r.calls)
	}
}

func TestGolangciReceivesEmbeddedConfigByPath(t *testing.T) {
	r := &recordingRunner{}
	run(t, repo(t, "go.mod"), r)

	want, err := configs.FS.ReadFile("golangci.yml")
	if err != nil {
		t.Fatal(err)
	}
	if r.configAtCall != string(want) {
		t.Errorf("config at call = %q, want embedded golangci.yml", r.configAtCall)
	}
	var path string
	for _, c := range r.calls {
		if strings.Contains(c.cmd, "golangci-lint") {
			path = c.cmd[strings.Index(c.cmd, "--config ")+len("--config "):]
			path = strings.Fields(path)[0]
		}
	}
	if _, err := os.Stat(path); err == nil {
		t.Errorf("temp config %s not cleaned up", path)
	}
}

func TestLintViolationFailsWithCheckNameAndLocation(t *testing.T) {
	root := repo(t, "go.mod")
	r := &lintFailRunner{fakeRunner{}}
	code, out := run(t, root, r)

	if code == 0 {
		t.Fatal("exit = 0, want non-zero")
	}
	for _, want := range []string{"FAIL golangci-lint", "main.go:3:1: Comment should end in a period (godot)", "FAIL editorconfig-checker", "a.go: wrong indent"} {
		if !strings.Contains(out, want) {
			t.Errorf("output missing %q:\n%s", want, out)
		}
	}
}

type lintFailRunner struct{ fakeRunner }

func (f *lintFailRunner) Run(ctx context.Context, dir, name string, args ...string) (string, error) {
	cmd := strings.Join(append([]string{name}, args...), " ")
	switch {
	case strings.Contains(cmd, "golangci-lint"):
		return "main.go:3:1: Comment should end in a period (godot)", errors.New("exit status 1")
	case strings.Contains(cmd, "editorconfig-checker"):
		return "a.go: wrong indent", errors.New("exit status 1")
	}
	return f.fakeRunner.Run(ctx, dir, name, args...)
}

func TestEditorconfigRunsForWebOnlyRepo(t *testing.T) {
	r := &fakeRunner{}
	run(t, repo(t, "web/package.json"), r)

	if !r.ran(editorconfigCmd) || r.ranMatching("golangci-lint") {
		t.Errorf("calls = %v", r.calls)
	}
}

func TestAPIConfigIsBaseConfigPlusDepguard(t *testing.T) {
	base, err := configs.FS.ReadFile("golangci.yml")
	if err != nil {
		t.Fatal(err)
	}
	api, err := configs.FS.ReadFile("golangci-api.yml")
	if err != nil {
		t.Fatal(err)
	}

	var kept []string
	skipping := false
	for _, line := range strings.Split(string(api), "\n") {
		switch {
		case line == "    depguard:":
			skipping = true
		case line == "  exclusions:":
			skipping = false
		}
		if !skipping && line != "    - depguard" {
			kept = append(kept, line)
		}
	}
	if got := strings.Join(kept, "\n"); got != string(base) {
		t.Errorf("golangci-api.yml minus depguard differs from golangci.yml:\n%s", got)
	}
}

func TestEditorconfigCheckerIgnoresPackages(t *testing.T) {
	b, err := configs.FS.ReadFile("editorconfig-checker.json")
	if err != nil {
		t.Fatal(err)
	}
	var cfg struct{ Exclude []string }
	if err := json.Unmarshal(b, &cfg); err != nil {
		t.Fatal(err)
	}
	for _, path := range []string{"packages/ui/src/button.tsx", "packages/ui/package.json"} {
		ignored := false
		for _, pattern := range cfg.Exclude {
			ignored = ignored || regexp.MustCompile(pattern).MatchString(path)
		}
		if !ignored {
			t.Errorf("%s not excluded by %v", path, cfg.Exclude)
		}
	}
}
