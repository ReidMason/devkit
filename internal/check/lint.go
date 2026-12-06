package check

import (
	"context"
	"fmt"
	"os"
	"path/filepath"

	"github.com/ReidMason/devkit/configs"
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
			Hint:    "fix the reported issues, then re-run check; see " + goStandard,
			Applies: func(r Repo, _ Flags) bool { return r.HasGo },
			Run:     runGolangci,
		},
	}
}

func runGolangci(ctx context.Context, repo Repo, r Runner) (string, error) {
	cfg, err := configs.FS.ReadFile("golangci.yml")
	if err != nil {
		return "", fmt.Errorf("read embedded golangci config: %w", err)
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
