# Standards

How Go + React apps are built across my repos. Derived from `plex-ani-sync` and `startpage`; where they differ, the choice is stated here.

- [project-layout.md](project-layout.md): repo structure, packaging, deployment
- [go-backend.md](go-backend.md): Go service rules
- [react-frontend.md](react-frontend.md): web app rules
- [testing.md](testing.md): test strategy

Enforced config lives in `configs/` (see below). Pipelines are in [../agents/pipelines.md](../agents/pipelines.md).

## Configs

`configs/` holds the canonical copies. Consumer repos copy them to the destination below and must not diverge. Change the file here first, then re-copy.

| Source | Destination |
|---|---|
| `configs/golangci.yml` | `.golangci.yml` |
| `configs/editorconfig` | `.editorconfig` |
| `configs/editorconfig-checker.json` | `.editorconfig-checker.json` |
| `configs/sqlc.yaml` | `sqlc.yaml` |
| `configs/eslint.config.js` | `web/eslint.config.js` |
| `configs/tsconfig.json` | `web/tsconfig.json` |

Per-repo additions (e.g. extra eslint ignores, `knip.json`) are fine; weakening a rule is not.

## Referencing from a repo

Add to the repo's `CLAUDE.md`:

```md
### Standards

Follow ReidMason/devkit `docs/standards/` (pin to the devkit tag in use).
```
