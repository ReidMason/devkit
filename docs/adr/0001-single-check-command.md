# One versioned `check` command enforces the standards locally and in CI

Standards were prose and copied configs, so repos drifted and agents could only learn of a failure after pushing. We decided a Go program in devkit (`cmd/check`), run via `go run ...@<release>`, is the single enforcement point: CI calls it and so do agents locally. A Release versions it with the workflows, configs and Standards. Rejected: shared npm/lint packages per tool (golangci-lint can't extend remote config, ESLint would need a registry), a shell script (untestable), a Docker image (heavier for agents), and CI-only enforcement (no local feedback loop).

## Decisions

- `check` auto-detects repo shape (`go.mod` enables Go checks, `web/` enables web checks). No per-repo check config.
- Tools run via `go run <module>@<pinned version>`; the versions are pinned in devkit. Repos need Go, Docker and (for web) pnpm/Node only.
- Configs only `check` uses (`golangci.yml`) are embedded in the binary; repos hold no copy. Configs editors and tools need in the repo (`.editorconfig`, `eslint.config.js`, `tsconfig.json`) are verified against the embedded copy and rewritten by `check --fix`. No npm package.
- Read-only by default and non-zero on failure; `--fix` writes; `--fast` skips tests. CI never uses `--fix`.
- The reusable `ci.yml` keeps its inputs and runs `check` internally.

## Consequences

- First Release is CI parity plus conformance Checks (required files, matching configs, `ARG VERSION` in the Dockerfile, workflow callers pinned to a tag). Architecture lint rules (`depguard`, `forbidigo`, `go-arch-lint`) follow later behind a baseline (superseded: see ADR 0002, no baseline).
- Default `check` needs Docker for the testcontainers-based tests.
- Changing a rule means a devkit Release and a tag bump per repo.
