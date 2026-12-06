package check_test

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/ReidMason/devkit/internal/check"
)

func TestExecRunnerChecksFixtureRepo(t *testing.T) {
	root := t.TempDir()
	write := func(name, body string) {
		if err := os.WriteFile(filepath.Join(root, name), []byte(body), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	writeConfigs(t, root, false)
	write("go.mod", "module fixture\n\ngo 1.21\n")
	write("fixture.go", "package fixture\n\nfunc One() int { return 1 }\n")
	write("fixture_test.go", "package fixture\n\nimport \"testing\"\n\nfunc TestOne(t *testing.T) {\n\tif One() != 1 {\n\t\tt.Fatal(\"bad\")\n\t}\n}\n")

	if code, out := run(t, root, check.ExecRunner{}); code != 0 {
		t.Fatalf("exit = %d, output:\n%s", code, out)
	}

	write("fixture_test.go", "package fixture\n\nimport \"testing\"\n\nfunc TestOne(t *testing.T) { t.Fatal(\"boom\") }\n")
	if code, out := run(t, root, check.ExecRunner{}); code == 0 {
		t.Fatalf("exit = 0 for failing fixture, output:\n%s", out)
	}
}
