package main

import (
	"context"
	"fmt"
	"os"
	"os/signal"

	"github.com/ReidMason/devkit/v3/internal/check"
)

func main() {
	os.Exit(run())
}

func run() int {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()

	dir, err := os.Getwd()
	if err != nil {
		fmt.Fprintf(os.Stderr, "check: %v\n", err)
		return 2
	}
	return check.Run(ctx, dir, os.Args[1:], check.ExecRunner{}, os.Stdout)
}
