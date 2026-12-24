package check

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"text/template"

	"github.com/ReidMason/devkit/v3/configs"
)

const (
	editorconfigCheckerModule = "github.com/editorconfig-checker/editorconfig-checker/v3/cmd/editorconfig-checker@v3.11.3"
	golangciLintModule        = "github.com/golangci/golangci-lint/v2/cmd/golangci-lint@v2.15.0"
)

func lintChecks() []Check {
	return []Check{
		commandCheck("editorconfig-checker", "fix the reported files to match .editorconfig; see "+standardsIndex,
			func(r Repo, _ Flags) bool { return r.HasGo || r.HasWeb },
			"", "go", "run", editorconfigCheckerModule),
		{
			Name:    "golangci-lint",
			Hint:    "fix the reported issues, then re-run check; architecture violations: see " + layoutStandard,
			Applies: func(r Repo, _ Flags) bool { return r.HasGo },
			Run:     runGolangci,
		},
	}
}

type adapterRule struct {
	Name   string
	Others []string
}

func golangciConfig(repo Repo) ([]byte, error) {
	if !repo.IsAPI() {
		return configs.FS.ReadFile("golangci.yml")
	}
	if repo.Module == "" {
		return nil, errors.New("go.mod has no module directive")
	}
	text, err := configs.FS.ReadFile("golangci-api.yml")
	if err != nil {
		return nil, fmt.Errorf("read embedded golangci-api config: %w", err)
	}
	tmpl, err := template.New("golangci-api").Parse(string(text))
	if err != nil {
		return nil, fmt.Errorf("parse golangci-api template: %w", err)
	}
	adapters, err := adapterRules(repo)
	if err != nil {
		return nil, err
	}
	var buf bytes.Buffer
	data := struct {
		Module   string
		Adapters []adapterRule
	}{repo.Module, adapters}
	if err := tmpl.Execute(&buf, data); err != nil {
		return nil, fmt.Errorf("render golangci-api template: %w", err)
	}
	return buf.Bytes(), nil
}

func adapterRules(repo Repo) ([]adapterRule, error) {
	entries, err := os.ReadDir(filepath.Join(repo.Root, "internal", "adapters"))
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return nil, fmt.Errorf("list adapters: %w", err)
	}
	var names []string
	for _, e := range entries {
		if e.IsDir() {
			names = append(names, e.Name())
		}
	}
	rules := make([]adapterRule, len(names))
	for i, n := range names {
		rules[i].Name = n
		for _, o := range names {
			if o != n {
				rules[i].Others = append(rules[i].Others, o)
			}
		}
	}
	return rules, nil
}

func runGolangci(ctx context.Context, repo Repo, r Runner) (string, error) {
	cfg, err := golangciConfig(repo)
	if err != nil {
		return "", fmt.Errorf("build golangci config: %w", err)
	}
	dir, err := os.MkdirTemp("", "devkit-check-")
	if err != nil {
		return "", fmt.Errorf("create temp dir: %w", err)
	}
	defer os.RemoveAll(dir)
	path := filepath.Join(dir, "golangci.yml")
	if err := os.WriteFile(path, cfg, 0o600); err != nil {
		return "", fmt.Errorf("write golangci config: %w", err)
	}
	return r.Run(ctx, repo.Root, "go", "run", golangciLintModule, "run", "--config", path, "./...")
}
