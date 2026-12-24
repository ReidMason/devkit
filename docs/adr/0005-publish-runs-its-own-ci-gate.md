# Publish pipeline runs its own CI gate

Callers wired `publish` after `ci` with `needs`, so the image build could not start until every Check had passed. A caller's `needs` cannot be changed from here, so we decided `publish.yml` calls `ci.yml` itself, builds the image alongside it and pushes by digest, and applies tags only when both succeed. Callers that keep their own `ci` job would run it twice, so this ships as `v3`.

## Considered Options

- **Opt-in `gate` input on `v2`**: rejected, because every caller would have to set a flag to get what should be the default.
- **Tag the image straight away**: rejected, because a commit that fails its Checks could become `edge` or `latest`.

## Consequences

- Callers move to `@v3` and delete the `ci` job from their publish workflow. The pull request workflow only changes its pin.
- A failed gate can leave an untagged image in GHCR.
- `v2` keeps working unchanged.
