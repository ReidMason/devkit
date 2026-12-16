# Pipelines

Shared CI and publish pipelines live in this repo as reusable workflows: `.github/workflows/ci.yml`, `.github/workflows/publish.yml` and `.github/workflows/e2e.yml`.

## Rules

- Consumer repos have thin callers only. Never copy a workflow body from here.
- Pin `uses:` to the floating major tag (`@v1`). Never `@main`. An exact pin (`@v1.2.3`) opts out of new `check` rules until bumped by hand.
- The caller owns `on:` triggers and `paths-ignore`.
- Wire `publish` after `ci` with `needs`. `publish` has no internal CI gate.
- Grant `contents: read` and `packages: write` on the calling publish job. Reusable workflows can't elevate permissions.
- Prefer defaults. Add an input only when a consumer genuinely differs.
- Changes to inputs are additive only, with defaults that preserve current behaviour. Breaking changes need a new major tag.

## Inputs

`ci.yml`: `node-version` (`24`), `web-directory` (`web`, empty skips web steps), `go-version-file` (`go.mod`).

`e2e.yml`: `node-version` (`24`), `web-directory` (`web`), `go-version-file` (`go.mod`), `script` (`test:e2e`). Installs Playwright chromium and runs the script. Call it as its own job alongside `ci`.

`publish.yml`: `image` (`ghcr.io/<lowercased repository>`), `context` (`.`), `dockerfile`, `platforms` (`linux/amd64`), `build-args` (appended after `VERSION`).

`publish.yml` always passes `VERSION` (the git tag, else `edge-<sha7>`). The Dockerfile must declare `ARG VERSION`.

`ci.yml` sets up Go, Node and pnpm, then runs `go run github.com/ReidMason/devkit/cmd/check@${{ job.workflow_sha }}` with no flags (never `--fix`). `job.workflow_sha` is the commit of the called workflow file, so `check` always matches the workflow's own ref, whatever tag the caller pinned. `github.sha` and `github.workflow_sha` describe the caller and must not be used. `check` detects the web app at `web/`, so a `web-directory` other than `web` or empty is not honoured by `check`.

## Caller example

Pin to the floating major tag.

```yaml
# .github/workflows/ci.yml
name: ci
on:
  pull_request:
    branches: [main]
    paths-ignore: ["docs/**", ".scratch/**", ".claude/**", "**.md"]
jobs:
  ci:
    uses: ReidMason/devkit/.github/workflows/ci.yml@v1
```

```yaml
# .github/workflows/publish.yml
name: publish
on:
  push:
    branches: [main]
    tags: ["v[0-9]+.[0-9]+.[0-9]+*"]
    paths-ignore: ["docs/**", ".scratch/**", ".claude/**", "**.md"]
jobs:
  ci:
    uses: ReidMason/devkit/.github/workflows/ci.yml@v1
  publish:
    needs: ci
    permissions:
      contents: read
      packages: write
    uses: ReidMason/devkit/.github/workflows/publish.yml@v1
```

## Releasing

Cut an exact tag (`v1.2.3`) and move the floating major tag (`v1`) to it.

## UI package release

`.github/workflows/release.yml` publishes `@reidmason/ui` to npmjs.com with Changesets. It runs typecheck, lint, test and build, then opens a "chore: version packages" PR; merging that PR publishes. The playground is private and listed in the Changesets `ignore`, so it never releases.

- Add a change with `pnpm changeset` in any PR that alters `packages/ui`. Follow the semver rules in ADR 0003.
- Credential: the `NPM_TOKEN` repository secret (the workflow maps it to `NODE_AUTH_TOKEN`, which the `.npmrc` from `setup-node` reads), an npm granular access token with read/write on `@reidmason/*`. Never commit it. Provenance needs `id-token: write`, already granted.
- Once the package exists on npm, switch to trusted publishing (package settings, GitHub Actions, repo `ReidMason/devkit`, workflow `release.yml`), then delete `NPM_TOKEN`.
