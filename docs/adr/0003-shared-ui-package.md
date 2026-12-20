# Shared UI components ship as an npm package built from devkit

Startpage and plex-ani-sync each hold their own copy of shadcn `button` and `card`, and the copies have already drifted (`cursor-pointer`, `destructive`, `shadow-sm`, the `cn` import). toolshed has no shared primitives and 57 raw form elements. We decided to build a UI package in `packages/ui` in this repo, wrapping shadcn/Radix with our defaults, and publish it as an npm package that apps consume through Renovate or Dependabot version bumps. Theming goes through CSS variables only: the package ships a base theme and each app overrides tokens (Startpage is light, plex-ani-sync is dark and defines its own `--sidebar` token, which the base theme does not ship). We chose npmjs.com over GitHub Packages: GitHub's npm registry requires a token to install even public packages, so every local install, Docker build and Renovate or Dependabot run would need a `read:packages` PAT, plus a per-package Actions access grant for each app repo. The cost is that the package is public, which is acceptable for UI defaults.

## Considered Options

- **shadcn custom registry**: rejected, because components are copied into each app, so drift returns after the first local edit and updates need a bespoke scheduled job.
- **Extending `check --fix` to sync component files**: rejected, because it blocks legitimate local changes and suits a handful of configs better than a component tree.
- **Monorepo of all apps plus the package**: rejected, because each app is a Go backend with its own Docker image and release cadence, and devkit's pipelines and `check` assume one project per repo. Local iteration uses `pnpm link` or a temporary `pnpm.overrides` instead.
- **Separate `devkit-ui` repo**: not chosen, to keep Standards and the components they describe together. Revisit if mixing Go and JS tooling in devkit proves awkward.

## Consequences

- Apps cannot edit a component in place. Per-app needs go through props, `className` or tokens.
- A component missing from the package is built in the app's `components/` from the package's tokens and primitives, then moved into the package once a second app needs it. A missing variant is a package change.
- devkit gains a pnpm workspace and a publish workflow for a JS package. `check` skips `packages/` since devkit is not an API project.
- `docs/standards/react-frontend.md` changes: `components/ui/` stops being generated shadcn code and imports come from the package. Apps then drop their local `button` and `card`.
- The package is public on npmjs.com, so no component or token value can be private. Publishing runs from version tags in devkit's CI using npm trusted publishing (no stored token); consumers need nothing.
- ADR 0001 rejected npm packages for lint configs. That reasoning does not apply here: this package carries runtime code, not tool configuration.
