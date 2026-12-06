package check

import (
	"context"
	"flag"
	"fmt"
	"io"
	"strings"
)

// Run detects the repo from dir, runs the applicable Checks and writes a
// failures-only report to out. It returns the process exit code.
func Run(ctx context.Context, dir string, args []string, r Runner, out io.Writer) int {
	var flags Flags
	fs := flag.NewFlagSet("check", flag.ContinueOnError)
	fs.SetOutput(out)
	fs.BoolVar(&flags.Fast, "fast", false, "skip tests")
	fs.BoolVar(&flags.Fix, "fix", false, "rewrite drifted configs from the canonical copies")
	if err := fs.Parse(args); err != nil {
		return 2
	}

	repo, err := Detect(dir)
	if err != nil {
		fmt.Fprintf(out, "check: %v\n", err)
		return 2
	}

	passed, failed := 0, 0
	for _, c := range Checks() {
		if !c.Applies(repo, flags) {
			continue
		}
		output, err := c.Run(ctx, repo, r)
		if err != nil && flags.Fix && c.Repair != nil {
			if rerr := c.Repair(repo); rerr != nil {
				output, err = rerr.Error(), rerr
			} else {
				output, err = c.Run(ctx, repo, r)
			}
		}
		if err == nil {
			passed++
			continue
		}
		failed++
		fmt.Fprintf(out, "FAIL %s\n  at:  %s\n  fix: %s\n%s\n", c.Name, repo.Root, c.Hint, indent(output))
	}

	if failed > 0 {
		fmt.Fprintf(out, "check: %d failed, %d passed\n", failed, passed)
		return 1
	}
	fmt.Fprintf(out, "check: %d passed\n", passed)
	return 0
}

func indent(s string) string {
	s = strings.TrimRight(s, "\n")
	if s == "" {
		return ""
	}
	return "    " + strings.ReplaceAll(s, "\n", "\n    ")
}
