# Standards

How Go + React apps are built across my repos. Derived from `plex-ani-sync` and `startpage`; where they differ, the choice is stated here.

- [project-layout.md](project-layout.md): repo structure, packaging, deployment
- [go-backend.md](go-backend.md): Go service rules
- [react-frontend.md](react-frontend.md): web app rules
- [testing.md](testing.md): test strategy

Enforced config lives in `configs/` (see below). Pipelines are in [../agents/pipelines.md](../agents/pipelines.md).

## Configs

`configs/` holds the canonical copies, embedded in `check`. `check` runs the golangci configs from its own embedded copy, so repos carry no `.golangci.yml`; `check --fix` rewrites the other files below to the canonical copies. Repos must not diverge. Change the file here first, then cut a Release.

| Source | Destination | Delivered by |
|---|---|---|
| `configs/golangci.yml` | none | embedded; all Go repos |
| `configs/golangci-api.yml` | none | embedded; API projects only (base plus architecture rules) |
| `configs/editorconfig` | `.editorconfig` | `check --fix` |
| `configs/editorconfig-checker.json` | `.editorconfig-checker.json` | `check --fix` |
| `configs/eslint.config.js` | `web/eslint.config.js` | `check --fix` |
| `configs/tsconfig.json` | `web/tsconfig.json` | `check --fix` |
| `configs/sqlc.yaml` | `sqlc.yaml` | copy by hand |

Per-repo additions (e.g. extra eslint ignores, `knip.json`) are fine; weakening a rule is not.

## Referencing from a repo

Add to the repo's `CLAUDE.md`:

```md
### Standards

Follow ReidMason/devkit `docs/standards/` (pin to the devkit tag in use).
```
