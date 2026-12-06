package check

import (
	"fmt"
	"os"
	"path/filepath"
)

// Repo is the detected shape of the working tree being checked.
type Repo struct {
	Root   string
	HasGo  bool
	HasWeb bool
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
