package check_test

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

const goodCI = `name: ci
on:
  pull_request:
    branches: [main]
jobs:
  ci:
    uses: ReidMason/devkit/.github/workflows/ci.yml@v1
`

const goodPublish = `name: publish
on:
  push:
    branches: [main]
jobs:
  ci:
    uses: ReidMason/devkit/.github/workflows/ci.yml@v1
  publish:
    needs: ci
    permissions:
      contents: read
      packages: write
    uses: ReidMason/devkit/.github/workflows/publish.yml@v1
`

const goodDockerfile = "FROM golang AS build\nARG VERSION\nRUN go build\n"

func appRepo(t *testing.T, overrides map[string]string) string {
	t.Helper()
	files := map[string]string{
		"go.mod":                        "module app\n",
		"web/package.json":              "{}",
		"Dockerfile":                    goodDockerfile,
		"GLOSSARY.md":                   "",
		"web/src/index.css":             "@import \"tailwindcss\";\n@import \"./base.css\";\n",
		"docs/adr/0001-x.md":            "",
		".github/workflows/ci.yml":      goodCI,
		".github/workflows/publish.yml": goodPublish,
	}
	for k, v := range overrides {
		files[k] = v
	}
	root := t.TempDir()
	for name, body := range files {
		if body == "\x00" {
			continue
		}
		p := filepath.Join(root, name)
		if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, []byte(body), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	writeConfigs(t, root, true)
	return root
}

func assertFails(t *testing.T, root string, want ...string) {
	t.Helper()
	code, out := run(t, root, &fakeRunner{}, "--fast")
	if code == 0 {
		t.Fatalf("exit = 0, want non-zero:\n%s", out)
	}
	for _, w := range want {
		if !strings.Contains(out, w) {
			t.Errorf("output missing %q:\n%s", w, out)
		}
	}
}

func TestConformingAppRepoPasses(t *testing.T) {
	code, out := run(t, appRepo(t, nil), &fakeRunner{}, "--fast")
	if code != 0 {
		t.Fatalf("exit = %d:\n%s", code, out)
	}
}

func TestMissingRequiredFileIsNamedWithStandard(t *testing.T) {
	root := appRepo(t, map[string]string{"GLOSSARY.md": "\x00"})
	assertFails(t, root, "GLOSSARY.md", "docs/standards/project-layout.md")
}

func TestDockerfileWithoutArgVersionFails(t *testing.T) {
	root := appRepo(t, map[string]string{"Dockerfile": "FROM golang\nRUN go build\n"})
	assertFails(t, root, "ARG VERSION", "docs/standards/project-layout.md")
}

func TestCallerPinnedToMainFails(t *testing.T) {
	bad := strings.Replace(goodCI, "@v1", "@main", 1)
	root := appRepo(t, map[string]string{".github/workflows/ci.yml": bad})
	assertFails(t, root, "ci.yml", "@main", "docs/agents/pipelines.md")
}

func TestCallerWithoutTagFails(t *testing.T) {
	bad := strings.Replace(goodCI, "@v1", "", 1)
	root := appRepo(t, map[string]string{".github/workflows/ci.yml": bad})
	assertFails(t, root, "ci.yml", "docs/agents/pipelines.md")
}

func TestInlinedWorkflowBodyFails(t *testing.T) {
	inlined := "name: ci\non: [push]\njobs:\n  gate:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n"
	root := appRepo(t, map[string]string{".github/workflows/ci.yml": inlined})
	assertFails(t, root, "ci.yml", "inlined", "docs/agents/pipelines.md")
}

func TestRepoWithoutWebSkipsConformance(t *testing.T) {
	code, out := run(t, repo(t, "go.mod"), &fakeRunner{}, "--fast")
	if code != 0 || strings.Contains(out, "FAIL") {
		t.Fatalf("exit = %d:\n%s", code, out)
	}
}

func TestMissingAdrDirectoryFails(t *testing.T) {
	root := appRepo(t, map[string]string{"docs/adr/0001-x.md": "\x00"})
	assertFails(t, root, "docs/adr", "docs/standards/project-layout.md")
}

func TestIndexCSSWithoutBaseImportFails(t *testing.T) {
	root := appRepo(t, map[string]string{"web/src/index.css": "@import \"tailwindcss\";\n"})
	assertFails(t, root, "base.css", "docs/standards/react-frontend.md")
}

func TestMissingIndexCSSFails(t *testing.T) {
	root := appRepo(t, map[string]string{"web/src/index.css": "\x00"})
	assertFails(t, root, "index.css", "docs/standards/react-frontend.md")
}

func TestEditedBaseCSSFailsConfigSync(t *testing.T) {
	root := appRepo(t, nil)
	writeFile(t, root, "web/src/base.css", []byte("button { cursor: default; }\n"))
	assertFails(t, root, "web/src/base.css", "--fix")
}

func TestCallerPinnedToExactTagFails(t *testing.T) {
	bad := strings.Replace(goodCI, "@v1", "@v1.2.3", 1)
	root := appRepo(t, map[string]string{".github/workflows/ci.yml": bad})
	assertFails(t, root, "ci.yml", "@v1.2.3", "floating major", "docs/agents/pipelines.md")
}
