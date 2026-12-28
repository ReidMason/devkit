# Pipelines

Shared CI and publish pipelines live in this repo as reusable workflows: `.github/workflows/ci.yml`, `.github/workflows/publish.yml` and `.github/workflows/e2e.yml`.

## Rules

- Consumer repos have thin callers only. Never copy a workflow body from here.
- Pin `uses:` to the floating major tag (`@v3`). Never `@main`. An exact pin (`@v1.2.3`) opts out of new `check` rules until bumped by hand.
- The caller owns `on:` triggers and `paths-ignore`.
- `publish` runs `ci.yml` itself, alongside the image build, and tags the image only if it passes. Don't add a separate `ci` job to its caller. See ADR 0005. The exception is a repo `ci.yml` can't check, such as one with no Go module: set `gate: false` and run its own checks through `needs`.
- Grant `contents: write` and `packages: write` on the calling publish job (`contents: write` lets `publish` create the GitHub release). Reusable workflows can't elevate permissions.
- Prefer defaults. Add an input only when a consumer genuinely differs.
- Changes to inputs are additive only, with defaults that preserve current behaviour. Breaking changes need a new major tag.

## Inputs

`ci.yml`: `node-version` (`24`), `web-directory` (`web`, empty skips web steps), `go-version-file` (`go.mod`).

`e2e.yml`: `node-version` (`24`), `web-directory` (`web`), `go-version-file` (`go.mod`), `script` (`test:e2e`). Installs Playwright chromium and runs the script. Call it as its own job alongside `ci`.

`publish.yml`: `image` (`ghcr.io/<lowercased repository>`), `context` (`.`), `dockerfile`, `platforms` (`linux/amd64`), `build-args` (appended after `VERSION`), `gate` (`true`, `false` skips `ci.yml`), and `ci.yml`'s inputs, which it passes on. The image is pushed by digest, then tagged, so a failed gate can leave an untagged image in GHCR.

On a version tag, `publish.yml` also creates a GitHub release with generated notes after the image push: stable tags are Latest, suffixed tags are pre-releases, and an existing release is left alone. See ADR 0004.

`publish.yml` always passes `VERSION` (the git tag, else `edge-<sha7>`). The Dockerfile must declare `ARG VERSION`.

`ci.yml` sets up Go, Node and pnpm, then runs `go run github.com/ReidMason/devkit/v3/cmd/check@${{ job.workflow_sha }}` with no flags (never `--fix`), so it also runs `pnpm test` in `web/` when `web/package.json` defines a `test` script. `job.workflow_sha` is the commit of the called workflow file, so `check` always matches the workflow's own ref, whatever tag the caller pinned. `github.sha` and `github.workflow_sha` describe the caller and must not be used. `check` detects the web app at `web/`, so a `web-directory` other than `web` or empty is not honoured by `check`.

`ci.yml` restores a Go module and build cache, which only default-branch runs save, even when a Check fails. Test results are never reused. `check` runs independent Checks at the same time, starts tests once the Go tools have compiled, and prints how long each took.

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
    uses: ReidMason/devkit/.github/workflows/ci.yml@v3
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
  publish:
    permissions:
      contents: write
      packages: write
    uses: ReidMason/devkit/.github/workflows/publish.yml@v3
```

For a repo without a Go module, turn the gate off and put the repo's own checks in `needs`. Without `needs`, the image is tagged unchecked.

```yaml
jobs:
  checks:
    uses: ./.github/workflows/checks.yml
  publish:
    needs: checks
    permissions:
      contents: write
      packages: write
    uses: ReidMason/devkit/.github/workflows/publish.yml@v3
    with:
      gate: false
```

## Releasing

Cut an exact tag (`v3.1.0`) and move the floating major tag (`v3`) to it. Workflows follow the floating tag; `go run ...@v3` picks the highest `v3.x.y`, so both tags are needed.

A new major also changes the module path in `go.mod`, the imports and `ci.yml` (`github.com/ReidMason/devkit/v4`), or Go rejects its tags.

## UI package browser tests

`.github/workflows/ui.yml` runs the playground suite (component gallery and Demo site, `packages/playground/e2e/*.e2e.ts`) in Chromium, Firefox and WebKit, one job per browser with WebKit, the slowest, split in two. Changes that only touch Markdown or `.impeccable/` under `packages/` skip the workflow. Locally:

```sh
pnpm --filter @reidmason/ui-playground exec playwright install chromium firefox webkit
pnpm test:e2e
```

The suite builds and serves the playground itself on port 4199; set `E2E_PORT` if that is taken. To run one file or one engine, call `pnpm --filter @reidmason/ui-playground test:e2e checkbox --project=webkit`.

On NixOS the downloaded browsers may not run, so use the ones from nixpkgs instead of `playwright install`. WebKit also needs Mesa's EGL driver:

```sh
PLAYWRIGHT_BROWSERS_PATH=$(nix build --no-link --print-out-paths nixpkgs#playwright-driver.browsers) \
__EGL_VENDOR_LIBRARY_FILENAMES=$(nix build --no-link --print-out-paths nixpkgs#mesa.out)/share/glvnd/egl_vendor.d/50_mesa.json \
pnpm test:e2e
```

`@playwright/test` is pinned exactly because it must match `nix eval --raw nixpkgs#playwright-driver.version`. If they differ, use a nixpkgs revision that has the pinned version.

## UI package release

`.github/workflows/release.yml` publishes `@reidmason/ui` to npmjs.com when a `ui-vX.Y.Z` tag is pushed. It runs typecheck, lint, test and build, sets the `packages/ui` version from the tag, publishes with provenance, then creates a GitHub release with generated notes. The playground is private, so it never publishes.

- Release: pick the semver bump per ADR 0003, then `git tag ui-vX.Y.Z && git push origin ui-vX.Y.Z` from `main`. The `ui-` prefix keeps UI versions independent of devkit's own `v*` tags (Standard and workflow releases), which never trigger this workflow. The version in `packages/ui/package.json` is a placeholder; the tag is the source of truth. The GitHub release is not marked latest.
- Auth is npm trusted publishing (OIDC). There is no `NPM_TOKEN`; the job needs `id-token: write` and npm >= 11.5.1 (the workflow upgrades npm).
- One-time bootstrap: trusted publishing can only be configured for a package that already exists. Run `npm publish --access public` once by hand from `packages/ui` (after `pnpm build`, with a version such as `0.1.0`), then on npmjs.com open the package, Settings, Trusted Publisher, GitHub Actions, and enter owner `ReidMason`, repository `devkit`, workflow `release.yml`. Later releases need no token.
