package check

import (
	"bytes"
	"context"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/ReidMason/devkit/configs"
)

type syncedConfig struct {
	dest      string
	web       bool
	canonical []byte
}

var syncedConfigs = []syncedConfig{
	{dest: ".editorconfig", web: false, canonical: canonicalConfig("editorconfig")},
	{dest: ".editorconfig-checker.json", web: false, canonical: canonicalConfig("editorconfig-checker.json")},
	{dest: "web/eslint.config.js", web: true, canonical: canonicalConfig("eslint.config.js")},
	{dest: "web/tsconfig.json", web: true, canonical: canonicalConfig("tsconfig.json")},
	{dest: "web/src/base.css", web: true, canonical: canonicalConfig("base.css")},
}

func canonicalConfig(name string) []byte {
	b, err := configs.FS.ReadFile(name)
	if err != nil {
		panic(err)
	}
	return b
}

func applicableConfigs(repo Repo) []syncedConfig {
	var out []syncedConfig
	for _, c := range syncedConfigs {
		if !c.web || repo.HasWeb {
			out = append(out, c)
		}
	}
	return out
}

func drifted(repo Repo) []syncedConfig {
	var out []syncedConfig
	for _, c := range applicableConfigs(repo) {
		got, err := os.ReadFile(filepath.Join(repo.Root, filepath.FromSlash(c.dest)))
		if err != nil || !bytes.Equal(got, c.canonical) {
			out = append(out, c)
		}
	}
	return out
}

func configSyncCheck() Check {
	return Check{
		Name:    "config sync",
		Hint:    "re-run with --fix to rewrite the files from the canonical copies; see " + standardsIndex,
		Applies: func(Repo, Flags) bool { return true },
		Run: func(_ context.Context, repo Repo, _ Runner) (string, error) {
			bad := drifted(repo)
			if len(bad) == 0 {
				return "", nil
			}
			names := make([]string, len(bad))
			for i, c := range bad {
				names[i] = c.dest
			}
			return "differs from canonical or missing: " + strings.Join(names, ", "), fmt.Errorf("%d configs drifted", len(bad))
		},
		Repair: func(repo Repo) error {
			for _, c := range drifted(repo) {
				p := filepath.Join(repo.Root, filepath.FromSlash(c.dest))
				if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
					return err
				}
				if err := os.WriteFile(p, c.canonical, 0o644); err != nil {
					return err
				}
			}
			return nil
		},
	}
}
