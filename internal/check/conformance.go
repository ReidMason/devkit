package check

import (
	"context"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"strings"
)

const (
	layoutStandard    = "docs/standards/project-layout.md"
	pipelinesStandard = "docs/agents/pipelines.md"
	goStandard        = "docs/standards/go-backend.md"
	reactStandard     = "docs/standards/react-frontend.md"
	testingStandard   = "docs/standards/testing.md"
	standardsIndex    = "docs/standards/README.md"
)

var requiredFiles = []string{
	"Dockerfile",
	"GLOSSARY.md",
	".github/workflows/ci.yml",
	".github/workflows/publish.yml",
}

var (
	baseCSSImport = regexp.MustCompile(`(?m)^\s*@import\s+["']\./base\.css["']`)
	argVersion    = regexp.MustCompile(`(?m)^\s*ARG\s+VERSION(\s|=|$)`)
	usesLine      = regexp.MustCompile(`^\s*uses:\s*(\S+)`)
	devkitRef     = regexp.MustCompile(`^ReidMason/devkit/\.github/workflows/[\w.-]+@(.+)$`)
	majorRef      = regexp.MustCompile(`^v\d+$`)
)

func isAppRepo(r Repo, _ Flags) bool { return r.HasGo && r.HasWeb }

func conformanceChecks() []Check {
	return []Check{
		{
			Name:    "required files (" + layoutStandard + ")",
			Hint:    "add the missing files as described in " + layoutStandard,
			Applies: isAppRepo,
			Run:     func(_ context.Context, repo Repo, _ Runner) (string, error) { return missingFiles(repo) },
		},
		{
			Name:    "Dockerfile ARG VERSION (" + layoutStandard + ")",
			Hint:    "declare ARG VERSION in the build stage; see the Dockerfile section of " + layoutStandard,
			Applies: isAppRepo,
			Run:     func(_ context.Context, repo Repo, _ Runner) (string, error) { return dockerfileVersion(repo) },
		},
		{
			Name:    "base.css import (" + reactStandard + ")",
			Hint:    `add @import "./base.css"; to web/src/index.css; see ` + reactStandard,
			Applies: isAppRepo,
			Run:     func(_ context.Context, repo Repo, _ Runner) (string, error) { return baseCSSImported(repo) },
		},
		{
			Name:    "workflow callers (" + pipelinesStandard + ")",
			Hint:    "pin uses: to the floating major (@v1) and keep callers thin; see " + pipelinesStandard,
			Applies: isAppRepo,
			Run:     func(_ context.Context, repo Repo, _ Runner) (string, error) { return workflowCallers(repo) },
		},
	}
}

func missingFiles(repo Repo) (string, error) {
	var missing []string
	for _, f := range requiredFiles {
		if !isFile(repo.Root, filepath.FromSlash(f)) {
			missing = append(missing, "missing required file: "+f)
		}
	}
	if !isDir(repo.Root, filepath.FromSlash("docs/adr")) {
		missing = append(missing, "missing required directory: docs/adr")
	}
	return joinProblems(missing)
}

func dockerfileVersion(repo Repo) (string, error) {
	b, err := os.ReadFile(filepath.Join(repo.Root, "Dockerfile"))
	if err != nil {
		return "", nil // absence is reported by the required files check
	}
	if !argVersion.Match(b) {
		return joinProblems([]string{"Dockerfile does not declare ARG VERSION"})
	}
	return "", nil
}

func baseCSSImported(repo Repo) (string, error) {
	b, err := os.ReadFile(filepath.Join(repo.Root, "web", "src", "index.css"))
	if err != nil {
		return joinProblems([]string{"missing web/src/index.css"})
	}
	if !baseCSSImport.Match(b) {
		return joinProblems([]string{`web/src/index.css does not import "./base.css"`})
	}
	return "", nil
}

func workflowCallers(repo Repo) (string, error) {
	files, _ := filepath.Glob(filepath.Join(repo.Root, ".github", "workflows", "*.y*ml"))
	var problems []string
	for _, path := range files {
		b, err := os.ReadFile(path)
		if err != nil {
			problems = append(problems, fmt.Sprintf("%s: %v", filepath.Base(path), err))
			continue
		}
		problems = append(problems, callerProblems(filepath.Base(path), string(b))...)
	}
	return joinProblems(problems)
}

func callerProblems(name, body string) []string {
	var problems []string
	devkitCalls := 0
	noOtherProblems := func() bool { return len(problems) == 0 }
	for _, line := range strings.Split(body, "\n") {
		trimmed := strings.TrimSpace(line)
		if strings.HasPrefix(trimmed, "runs-on:") || strings.HasPrefix(trimmed, "steps:") {
			problems = append(problems, fmt.Sprintf("%s: inlined workflow body (%q); use a thin caller", name, trimmed))
			continue
		}
		m := usesLine.FindStringSubmatch(line)
		if m == nil || !strings.HasPrefix(m[1], "ReidMason/devkit/") {
			continue
		}
		devkitCalls++
		ref := devkitRef.FindStringSubmatch(m[1])
		switch {
		case ref == nil:
			problems = append(problems, fmt.Sprintf("%s: %s is not pinned to a floating major tag (e.g. @v1)", name, m[1]))
		case !majorRef.MatchString(ref[1]):
			problems = append(problems, fmt.Sprintf("%s: %s is pinned to @%s; use the floating major (e.g. @v1)", name, m[1], ref[1]))
		}
	}
	if devkitCalls == 0 && noOtherProblems() {
		problems = append(problems, name+": does not call a devkit reusable workflow")
	}
	return problems
}

func joinProblems(problems []string) (string, error) {
	if len(problems) == 0 {
		return "", nil
	}
	return strings.Join(problems, "\n"), errors.New("non-conforming")
}
