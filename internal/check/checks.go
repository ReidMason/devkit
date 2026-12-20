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

func commandCheck(name, hint string, applies func(Repo, Flags) bool, subdir, cmd string, args ...string) Check {
	return Check{
		Name:    name,
		Hint:    hint,
		Applies: applies,
		Run: func(ctx context.Context, repo Repo, r Runner) (string, error) {
			return r.Run(ctx, filepath.Join(repo.Root, subdir), cmd, args...)
		},
	}
}

func webCheck(name, hint string, args ...string) Check {
	return commandCheck(name, hint, func(r Repo, _ Flags) bool { return r.HasWeb }, "web", "pnpm", args...)
}

func webTestCheck() Check {
	return commandCheck("web test", "fix the failing tests, then re-run pnpm test in web/; see "+testingStandard,
		func(r Repo, f Flags) bool { return r.HasWeb && !f.Fast && r.HasWebScript("test") }, "web", "pnpm", "test")
}

// Checks lists every Check in run order.
func Checks() []Check {
	checks := []Check{
		commandCheck("go vet", "fix the reported issues, then re-run go vet ./...; see "+goStandard,
			func(r Repo, _ Flags) bool { return r.HasGo }, "", "go", "vet", "./..."),
		commandCheck("go test", "fix the failing tests, then re-run go test ./...; see "+testingStandard,
			func(r Repo, f Flags) bool { return r.HasGo && !f.Fast }, "", "go", "test", "./..."),
		webCheck("web install", "fix the dependency errors, then re-run pnpm install --frozen-lockfile in web/; see "+reactStandard, "install", "--frozen-lockfile"),
		webCheck("web build", "fix the reported errors, then re-run pnpm build in web/; see "+reactStandard, "build"),
		webTestCheck(),
		webCheck("web lint", "fix the reported issues, then re-run pnpm lint in web/; see "+reactStandard, "lint"),
		configSyncCheck(),
	}
	checks = append(checks, conformanceChecks()...)
	return append(checks, lintChecks()...)
}
