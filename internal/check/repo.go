package check

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
)

var moduleLine = regexp.MustCompile(`(?m)^module\s+"?([^\s"]+)"?`)

// Repo is the detected shape of the working tree being checked.
type Repo struct {
	Root   string
	HasGo  bool
	HasWeb bool
	Module string
}

// IsAPI reports whether the repo is an API project: a Go module serving an embedded web app.
func (r Repo) IsAPI() bool { return r.HasGo && r.HasWeb }

// HasWebScript reports whether web/package.json defines the named script.
func (r Repo) HasWebScript(name string) bool {
	b, err := os.ReadFile(filepath.Join(r.Root, "web", "package.json"))
	if err != nil {
		return false
	}
	var pkg struct {
		Scripts map[string]string `json:"scripts"`
	}
	if json.Unmarshal(b, &pkg) != nil {
		return false
	}
	_, ok := pkg.Scripts[name]
	return ok
}

// Detect walks up from dir to the nearest directory holding a go.mod or web/.
func Detect(dir string) (Repo, error) {
	abs, err := filepath.Abs(dir)
	if err != nil {
		return Repo{}, fmt.Errorf("resolve %s: %w", dir, err)
	}
	for cur := abs; ; cur = filepath.Dir(cur) {
		r := Repo{Root: cur, HasGo: isFile(cur, "go.mod"), HasWeb: isDir(cur, "web")}
		if r.HasGo || r.HasWeb {
			r.Module = readModule(cur)
			return r, nil
		}
		if filepath.Dir(cur) == cur {
			return Repo{Root: abs}, nil
		}
	}
}

func isFile(dir, name string) bool {
	fi, err := os.Stat(filepath.Join(dir, name))
	return err == nil && fi.Mode().IsRegular()
}

func isDir(dir, name string) bool {
	fi, err := os.Stat(filepath.Join(dir, name))
	return err == nil && fi.IsDir()
}

func readModule(dir string) string {
	b, err := os.ReadFile(filepath.Join(dir, "go.mod"))
	if err != nil {
		return ""
	}
	if m := moduleLine.FindSubmatch(b); m != nil {
		return string(m[1])
	}
	return ""
}
