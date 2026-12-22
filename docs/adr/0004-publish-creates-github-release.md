# Publish pipeline creates a GitHub release on version tags

Apps such as startpage want a GitHub release for each version tag next to the image. We decided to add a `release` job to `publish.yml` that runs after `build-and-push` on tag pushes only. It runs `gh release create --generate-notes --verify-tag`, marks stable tags Latest and tags with a suffix as pre-releases, and skips if the release already exists. Creating a release needs `contents: write`, and a reusable workflow cannot exceed its caller's permissions, so every existing `@v1` caller would fail at startup. That breaks the additive-only rule, so this ships as `v2`.

## Considered Options

- **Separate opt-in `release.yml`**: not chosen, because callers would wire two jobs and the release could run when the image push failed.
- **Change `v1` in place**: rejected, because it breaks every caller until it grants `contents: write`.

## Consequences

- Callers move to `@v2` and grant `contents: write` and `packages: write` on the publish job.
- `v1` keeps working unchanged and gets no releases.
