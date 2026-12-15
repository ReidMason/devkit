# API projects use ports and adapters, enforced with no exceptions

API projects (a repo with `go.mod` and `web/`) must keep core packages free of infrastructure, with all adapters under `internal/adapters/` and wiring only in `cmd/<app>`. `check` enforces it through the compiler (import cycles, nested `internal/`) and a depguard rule set in a second embedded golangci config used only for API projects; other Go repos keep the base config. A repo that does not fit fails `check` at the Release that introduces the rule, and must migrate before its next bump. This supersedes ADR 0001's "behind a baseline" wording for architecture rules.

## Considered Options

- **Baseline or allow-list for existing violations**: rejected, because it lets rules be silently weakened per repo.
- **`go-arch-lint`**: rejected, because depguard is already part of golangci-lint and needs no extra tool.
- **Explicit marker file to opt in**: rejected, because ADR 0001 keeps `check` free of per-repo config; shape detection is enough.
- **Applying the rules to every Go repo**: rejected, because devkit itself and future CLIs are not API projects.

## Consequences

- The Release that adds the rules is breaking for existing API projects (Startpage, plex-ani-sync, toolshed); they adapt or their CI fails.
- depguard matches imports by literal prefix with no variables, so `check` renders the API config per repo from the `go.mod` module path and the directories under `internal/adapters/`. Negated globs in `files` do work, so core is "everything under `internal/` except `adapters/` and `config/`".
- Test files are exempt from the rules so component tests can wire adapters and fakes.
