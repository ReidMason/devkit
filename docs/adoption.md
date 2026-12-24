# Adopting devkit in a repo

For agents and humans. Do the steps in order. Use `@v3` everywhere, for workflow callers and `check` alike. It follows every non-breaking Release.

Repo shape is detected, not configured: `go.mod` enables Go Checks, a `web/` directory enables web Checks. A repo with both is an API project and must follow the layered layout in [project-layout.md](standards/project-layout.md#layers); there are no exceptions.

## Steps

1. **Replace workflows with thin callers.** Delete inlined CI and publish steps in `.github/workflows/ci.yml` and `publish.yml`. Use the callers in [pipelines.md](agents/pipelines.md), pinned to the floating major (`@v3`). Keep the repo's own `on:` triggers and `paths-ignore`.
2. **Sync configs.** Run `go run github.com/ReidMason/devkit/v3/cmd/check@v3 --fast --fix`. This rewrites `.editorconfig`, `.editorconfig-checker.json` and, for web repos, `web/eslint.config.js` and `web/tsconfig.json` to the canonical copies. Delete any repo-local `.golangci.yml`; `check` supplies it.
3. **Run the gate.** Run `go run github.com/ReidMason/devkit/v3/cmd/check@v3` with no flags. Docker must be running for the tests. Use `--fast` to skip tests while iterating.
4. **Fix failures.** Each failure names the Check, the location and the Standard (under `docs/standards/` or `docs/agents/`). Typical ones:
   - missing `GLOSSARY.md`, `docs/adr/`, `Dockerfile`, or workflow callers
   - Dockerfile without `ARG VERSION` (see [project-layout.md](standards/project-layout.md))
   - callers pinned to `@main` or containing inlined `runs-on:` / `steps:`
   - lint findings from golangci-lint or editorconfig-checker, including architecture violations ("<what's wrong>; move it to <where>")
5. **Repeat step 3 until it exits 0**, then push. CI runs the same command and never uses `--fix`.

## Rules

- Never copy a workflow body or config out of devkit by hand; `--fix` does the sync.
- No repo-local way to disable a Check. If a Check is wrong, change devkit and cut a Release.
- Newer v3 Releases arrive on their own; if one adds a Check that fails, rerun steps 2-4. Go can take a while to notice a new Release, so CI may pick it up first.
- `check` needs Go and Docker. Web repos also need Node and pnpm.

## Known limits

- Web code must live in `web/`; the `ci` workflow's `web-directory` input is ignored by `check`.
- Conformance Checks (files, `ARG VERSION`, callers) run only on repos with both `go.mod` and `web/`.
- `--fix` only syncs configs; it does not run formatters.
