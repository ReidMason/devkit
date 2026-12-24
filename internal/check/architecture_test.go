package check_test

import (
	"context"
	"os/exec"
	"strings"
	"testing"

	"github.com/ReidMason/devkit/v3/internal/check"
)

const (
	module        = "example.com/app"
	ordersPort    = "package orders\n\ntype Store interface{ Get(id string) string }\n"
	postgresStore = "package postgres\n\nimport (\n\t_ \"" + module + "/internal/adapters/postgres/internal/dbgen\"\n\t\"" + module + "/internal/orders\"\n)\n\nvar _ orders.Store\n"
)

type realLintRunner struct{}

func (realLintRunner) Run(ctx context.Context, dir, name string, args ...string) (string, error) {
	if !strings.Contains(strings.Join(args, " "), "golangci-lint") {
		return "", nil
	}
	return check.ExecRunner{}.Run(ctx, dir, name, args...)
}

func layeredFiles(overrides map[string]string) map[string]string {
	files := map[string]string{
		"go.mod":                                         "module " + module + "\n\ngo 1.22\n",
		"internal/orders/orders.go":                      ordersPort,
		"internal/config/config.go":                      "package config\n\nimport \"net/http\"\n\nvar _ = http.StatusOK\n",
		"internal/adapters/oidc/o.go":                    "package oidc\n",
		"internal/adapters/postgres/s.go":                postgresStore,
		"internal/adapters/postgres/internal/dbgen/q.go": "package dbgen\n",
		"internal/adapters/http/h.go":                    "package http\n\nimport (\n\t\"net/http\"\n\n\t\"" + module + "/internal/orders\"\n)\n\nvar _ = http.StatusOK\nvar _ orders.Store\n",
		"cmd/app/main.go":                                "package main\n\nimport (\n\t_ \"" + module + "/internal/adapters/http\"\n\t_ \"" + module + "/internal/adapters/postgres\"\n)\n\nfunc main() {}\n",
	}
	for k, v := range overrides {
		files[k] = v
	}
	return files
}

func requireGo(t *testing.T) {
	t.Helper()
	if testing.Short() {
		t.Skip("runs real golangci-lint")
	}
	if _, err := exec.LookPath("go"); err != nil {
		t.Skip("go not on PATH")
	}
}

func TestLayeredAPIProjectPassesArchitectureRules(t *testing.T) {
	requireGo(t)
	code, out := run(t, appRepo(t, layeredFiles(nil)), realLintRunner{})
	if code != 0 {
		t.Fatalf("exit = %d, output:\n%s", code, out)
	}
}

func TestAPIProjectViolationsFailWithMoveHint(t *testing.T) {
	requireGo(t)
	cases := []struct {
		name  string
		files map[string]string
		want  string
	}{
		{
			name:  "core imports net/http",
			files: map[string]string{"internal/orders/orders.go": "package orders\n\nimport \"net/http\"\n\nvar _ = http.StatusOK\n"},
			want:  "core imports net/http; move it to internal/adapters/http",
		},
		{
			name:  "core imports the database driver",
			files: map[string]string{"internal/orders/orders.go": "package orders\n\nimport \"database/sql\"\n\nvar _ sql.DB\n"},
			want:  "core imports a database driver; move it to the database adapter under internal/adapters/",
		},
		{
			name:  "core imports pgx",
			files: map[string]string{"internal/orders/orders.go": "package orders\n\nimport _ \"github.com/jackc/pgx/v5\"\n"},
			want:  "core imports a database driver; move it to the database adapter under internal/adapters/",
		},
		{
			name:  "core imports oauth2",
			files: map[string]string{"internal/orders/orders.go": "package orders\n\nimport _ \"golang.org/x/oauth2\"\n"},
			want:  "core imports an identity provider library; move it to the identity adapter under internal/adapters/",
		},
		{
			name:  "core imports an adapter",
			files: map[string]string{"internal/billing/b.go": "package billing\n\nimport _ \"" + module + "/internal/adapters/postgres\"\n"},
			want:  "core imports an adapter; define a port in the core and wire the adapter in cmd/<app>",
		},
		{
			name:  "http adapter imports the database adapter",
			files: map[string]string{"internal/adapters/http/h.go": "package http\n\nimport _ \"" + module + "/internal/adapters/postgres\"\n"},
			want:  "adapter imports another adapter; move the shared logic to the core and wire both in cmd/<app>",
		},
		{
			name:  "adapter imports another adapter",
			files: map[string]string{"internal/adapters/oidc/o.go": "package oidc\n\nimport _ \"" + module + "/internal/adapters/postgres\"\n"},
			want:  "adapter imports another adapter; move the shared logic to the core and wire both in cmd/<app>",
		},
		{
			name:  "generated queries imported outside the database adapter",
			files: map[string]string{"internal/orders/orders.go": "package orders\n\nimport _ \"" + module + "/internal/adapters/postgres/internal/dbgen\"\n"},
			want:  "use of internal package",
		},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			code, out := run(t, appRepo(t, layeredFiles(c.files)), realLintRunner{})
			if code == 0 {
				t.Fatalf("exit = 0, want non-zero")
			}
			if !strings.Contains(out, "FAIL golangci-lint") || !strings.Contains(out, c.want) {
				t.Errorf("output missing %q:\n%s", c.want, out)
			}
		})
	}
}

func TestTestFilesMayWireAdapters(t *testing.T) {
	requireGo(t)
	files := layeredFiles(map[string]string{
		"internal/adapters/http/h_test.go": "package http_test\n\nimport (\n\t\"testing\"\n\n\t_ \"" + module + "/internal/adapters/postgres\"\n)\n\nfunc TestWire(t *testing.T) {}\n",
	})
	code, out := run(t, appRepo(t, files), realLintRunner{})
	if code != 0 {
		t.Fatalf("exit = %d, output:\n%s", code, out)
	}
}

func TestNonAPIGoRepoIsNotHeldToArchitectureRules(t *testing.T) {
	requireGo(t)
	root := t.TempDir()
	for name, body := range layeredFiles(map[string]string{
		"internal/orders/orders.go": "package orders\n\nimport \"net/http\"\n\nvar _ = http.StatusOK\n",
	}) {
		writeFile(t, root, name, []byte(body))
	}
	writeConfigs(t, root, false)

	code, out := run(t, root, realLintRunner{})
	if code != 0 {
		t.Fatalf("exit = %d, output:\n%s", code, out)
	}
}
