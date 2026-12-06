package check

import (
	"context"
	"path/filepath"
)

// Flags are the options that decide which Checks run.
type Flags struct {
	Fast bool
	Fix  bool
}

// Check is one automated enforcement of a Standard.
type Check struct {
	Name    string
	Hint    string
	Applies func(Repo, Flags) bool
	Run     func(ctx context.Context, repo Repo, r Runner) (output string, err error)
	// Repair rewrites what the Check found drifted; only called with --fix.
	Repair func(repo Repo) error
}

func commandCheck(name, hint string, applies func(Repo, Flags) bool, cmd string, args ...string) Check {
	return Check{
		Name:    name,
		Hint:    hint,
		Applies: applies,
		Run: func(ctx context.Context, repo Repo, r Runner) (string, error) {
			return r.Run(ctx, repo.Root, cmd, args...)
		},
	}
}

func webCheck(name, hint string, args ...string) Check {
	return Check{
		Name:    name,
		Hint:    hint,
		Applies: func(r Repo, _ Flags) bool { return r.HasWeb },
		Run: func(ctx context.Context, repo Repo, r Runner) (string, error) {
			return r.Run(ctx, filepath.Join(repo.Root, "web"), "pnpm", args...)
		},
	}
}

// Checks lists every Check in run order; later tickets append here.
func Checks() []Check {
	checks := []Check{
		commandCheck("go vet", "fix the reported issues, then re-run go vet ./...",
			func(r Repo, _ Flags) bool { return r.HasGo }, "go", "vet", "./..."),
		commandCheck("go test", "fix the failing tests, then re-run go test ./...",
			func(r Repo, f Flags) bool { return r.HasGo && !f.Fast }, "go", "test", "./..."),
		webCheck("web install", "fix the dependency errors, then re-run pnpm install --frozen-lockfile in web/", "install", "--frozen-lockfile"),
		webCheck("web build", "fix the reported errors, then re-run pnpm build in web/", "build"),
		webCheck("web lint", "fix the reported issues, then re-run pnpm lint in web/", "lint"),
		configSyncCheck(),
	}
	checks = append(checks, conformanceChecks()...)
	return append(checks, lintChecks()...)
}
