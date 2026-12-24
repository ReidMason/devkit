# devkit

Shared engineering standards, configs and pipelines for my Go + React repos.

## Purpose

My apps share architecture and tooling. Without one source of truth the rules drift between repos, agents guess, and fixing a rule means editing every repo. devkit holds the rules once, versions them as a Release, and enforces them with the same command locally and in CI.

## What's here

| Path | Contents |
|---|---|
| `docs/standards/` | Standards: how apps are structured, built and tested |
| `configs/` | Canonical lint, format and tooling configs |
| `.github/workflows/` | Reusable `ci` and `publish` pipelines ([rules](docs/agents/pipelines.md)) |
| `cmd/check/` | The `check` command that enforces the Standards (see [ADR 0001](docs/adr/0001-single-check-command.md)) |
| `packages/ui/` | The UI package, `@reidmason/ui` ([usage guide](docs/ui-package.md)) |
| `GLOSSARY.md` | Standard, Check, Conformance, API project, Release |

## How a repo uses it

1. Follows the Standards of a major version, such as `v3`.
2. Calls the reusable workflows at that major, so non-breaking Releases arrive on their own.
3. Runs `go run github.com/ReidMason/devkit/v3/cmd/check@v3` locally. Agents run it before pushing; CI runs the same command.

Step-by-step for an agent: [docs/adoption.md](docs/adoption.md).

Repo shape is detected: `go.mod` enables Go Checks, `web/` enables web Checks, and both together make an **API project**, which is also held to the layered-layout architecture rules ([ADR 0002](docs/adr/0002-ports-and-adapters-for-api-projects.md)).

`check` is read-only and exits non-zero on failure. `check --fix` writes fixes. `check --fast` skips tests.

## Principles

- **Deterministic first.** A Standard that can be a Check should be one. Judgement rules stay as prose and are advisory.
- **One command, same everywhere.** CI only calls `check`. Local and CI results can't diverge.
- **One version.** A Release versions pipelines, `check`, configs and Standards together.
- **No per-repo escape hatches.** Exceptions change devkit, not a repo-local config.
- **Simple.** Prefer fewer moving parts to flexibility.

## Changing devkit

Change the Standard, config or Check here, cut a Release, then bump the tag in each repo. Workflow input changes are additive only; breaking changes need a new major tag.
