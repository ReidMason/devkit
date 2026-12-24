package check

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"io"
	"os/exec"
	"strings"
	"sync"
	"time"
)

const (
	exitUsage           = 2
	minReportedDuration = 100 * time.Millisecond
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
		return exitUsage
	}

	repo, err := Detect(dir)
	if err != nil {
		fmt.Fprintf(out, "check: %v\n", err)
		return exitUsage
	}

	start := time.Now()
	outcomes := runAll(ctx, repo, flags, r)
	var timings []string
	failed := 0
	for _, o := range outcomes {
		if o.took >= minReportedDuration {
			timings = append(timings, fmt.Sprintf("%s %.1fs", o.check.Name, o.took.Seconds()))
		}
		if o.err == nil {
			continue
		}
		failed++
		output := describeFailure(o.output, o.err)
		fmt.Fprintf(out, "FAIL %s\n  at:  %s\n  fix: %s\n%s\n", o.check.Name, repo.Root, o.check.Hint, indent(output))
	}

	summary := fmt.Sprintf("%d passed", len(outcomes)-failed)
	if failed > 0 {
		summary = fmt.Sprintf("%d failed, %s", failed, summary)
	}
	if len(timings) > 0 {
		summary += fmt.Sprintf(" in %.1fs (%s)", time.Since(start).Seconds(), strings.Join(timings, ", "))
	}
	fmt.Fprintf(out, "check: %s\n", summary)
	if failed > 0 {
		return 1
	}
	return 0
}

type outcome struct {
	check  Check
	output string
	err    error
	took   time.Duration
}

// runAll runs the applicable Checks concurrently, honouring After, and returns outcomes in report order.
func runAll(ctx context.Context, repo Repo, flags Flags, r Runner) []outcome {
	var outcomes []outcome
	done := map[string]chan struct{}{}
	for _, c := range Checks() {
		if c.Applies(repo, flags) {
			outcomes = append(outcomes, outcome{check: c})
			done[c.Name] = make(chan struct{})
		}
	}
	var wg sync.WaitGroup
	for i := range outcomes {
		o := &outcomes[i]
		wg.Go(func() {
			defer close(done[o.check.Name])
			for _, name := range o.check.After {
				if ch, ok := done[name]; ok {
					<-ch
				}
			}
			start := time.Now()
			o.output, o.err = runCheck(ctx, o.check, repo, flags, r)
			o.took = time.Since(start)
		})
	}
	wg.Wait()
	return outcomes
}

func runCheck(ctx context.Context, c Check, repo Repo, flags Flags, r Runner) (string, error) {
	output, err := c.Run(ctx, repo, r)
	if err == nil || !flags.Fix || c.Repair == nil {
		return output, err
	}
	if err := c.Repair(repo); err != nil {
		return err.Error(), err
	}
	return c.Run(ctx, repo, r)
}

func indent(s string) string {
	s = strings.TrimRight(s, "\n")
	if s == "" {
		return ""
	}
	return "    " + strings.ReplaceAll(s, "\n", "\n    ")
}

func describeFailure(output string, err error) string {
	var execErr *exec.Error
	if output == "" && errors.As(err, &execErr) && errors.Is(err, exec.ErrNotFound) {
		return fmt.Sprintf("required tool `%s` not found on PATH", execErr.Name)
	}
	return output
}
