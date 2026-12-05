# Project layout

One repo, one deployable: a Go binary that embeds the built SPA.

```
cmd/<app>/main.go          entrypoint, wiring only
internal/
  config/                  env parsing
  server/                  HTTP handlers, business flow
  db/                      pool, migrations/, queries/, dbgen/ (generated)
  <adapter>/               one package per external system
  <adapter>test/           in-process fake of that adapter
api/openapi.yaml           API contract
web/                       Vite + React SPA, embed.go exposes dist/
docs/adr/                  decisions
docs/agents/               agent config (issue tracker, domain, triage)
GLOSSARY.md                domain language
Dockerfile
docker-compose.yml         app + Postgres for local run
```

## Rules

- Everything under `internal/`. No `pkg/`.
- The SPA is embedded with `go:embed`; `web/dist/.gitkeep` is committed so Go builds before the web build.
- Postgres is the only database. The container is stateless.
- Auth is OIDC (Authentik). No local passwords.
- Config is environment variables only, read once in `internal/config`. Missing or invalid variables fail startup with a message naming each one.
- Single-context domain docs: `GLOSSARY.md` and `docs/adr/` at the repo root.
- Conventional Commits; branch from `origin/main`; work in worktrees.

## Dockerfile

Three stages: `node:24-alpine` builds web (`corepack enable`, `pnpm install --frozen-lockfile`), `golang` builds the binary, `gcr.io/distroless/static-debian12:nonroot` runs it.

- Build with `CGO_ENABLED=0 -trimpath`.
- Declare `ARG VERSION` in the build stage and pass `-ldflags "-X main.version=${VERSION}"`. The publish pipeline always sends `VERSION`.
- `EXPOSE 8080`; listen address from `LISTEN_ADDR`, default `:8080`.

## CI and publish

Thin callers of the devkit reusable workflows. Never inline a workflow body. See [pipelines](../agents/pipelines.md).
