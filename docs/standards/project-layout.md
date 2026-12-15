# Project layout

Applies to **API projects**: a repo with `go.mod` and `web/`. One repo, one deployable: a Go binary that embeds the built SPA. Other Go repos get only the base lint Checks.

```
cmd/<app>/main.go          wiring only
internal/
  config/                  env parsing, imported by main only
  <domain>/                core packages, named by domain purpose
  adapters/
    http/                  HTTP driving adapter
    postgres/              database adapter: migrations/, queries/, internal/dbgen/ (generated, nested internal)
    <system>/              one adapter per external system (identity provider, third-party API)
    <system>test/          in-process fake of that system
api/openapi.yaml           API contract
web/                       Vite + React SPA, embed.go exposes dist/
docs/adr/                  decisions
docs/agents/               agent config (issue tracker, domain, triage)
GLOSSARY.md                domain language
Dockerfile
docker-compose.yml         app + Postgres for local run
```

## Layers

Ports and adapters. Dependencies point inward: `main` -> adapters -> core.

- **Core** is every package under `internal/` except `adapters/` and `config/`. It owns types, rules, services and the port interfaces. It imports no infrastructure: no `net/http`, `database/sql`, `pgx`, OIDC or `oauth2` libraries, and no adapter.
- **Ports** are interfaces defined in the core package that consumes them, shaped around use cases, not generic CRUD. Anything needing a transaction or lock is one port method, so the transaction lives inside the adapter. Read-modify-write operations take a callback.
- **Adapters** live under `internal/adapters/`, one package per system, named for the system. An adapter may import the core but never another adapter. The HTTP adapter reaches the database and identity provider only through the core.
- **Fakes** (`<system>test`) are adapters too and follow the same import rules.
- **Generated sqlc code** sits in the database adapter's own nested `internal/`, so only that adapter can import it.
- **`main`** is the only place that imports more than one adapter: it builds adapters from config and passes them to the core services and the HTTP adapter.
- **Helpers** are classified by their imports. A helper that imports infrastructure (an `httpx` using `net/http`) moves into the matching adapter. A pure helper (`secretbox`, `randname`) stays core.
- Core packages use plain identifiers (a user ID) instead of importing each other where possible.

Where a rule belongs:

| Concern | Layer |
|---|---|
| Business rules, validation of domain invariants | core |
| Request parsing, status codes, cookies | HTTP adapter |
| Transactions, SQL, row mapping | database adapter |
| Token exchange, provider quirks | identity adapter |

`check` enforces the dependency rules on API projects (compiler import cycles, nested `internal/`, and a depguard rule set). There are no exceptions and no baseline; a repo that does not fit fails `check`. Each failure reads "<what's wrong>; move it to <where>".

## Rules

- Everything under `internal/`. No `pkg/`.
- The SPA is embedded with `go:embed`; `web/dist/.gitkeep` is committed so Go builds before the web build.
- Postgres is the only database. The container is stateless.
- Auth is OIDC (Authentik). No local passwords.
- Config is environment variables only, read once in `internal/config` and imported by `main` only. Missing or invalid variables fail startup with a message naming each one.
- Single-context domain docs: `GLOSSARY.md` and `docs/adr/` at the repo root.
- Conventional Commits; branch from `origin/main`; work in worktrees.

## Dockerfile

Three stages: `node:24-alpine` builds web (`corepack enable`, `pnpm install --frozen-lockfile`), `golang` builds the binary, `gcr.io/distroless/static-debian12:nonroot` runs it.

- Build with `CGO_ENABLED=0 -trimpath`.
- Declare `ARG VERSION` in the build stage and pass `-ldflags "-X main.version=${VERSION}"`. The publish pipeline always sends `VERSION`.
- `EXPOSE 8080`; listen address from `LISTEN_ADDR`, default `:8080`.

## CI and publish

Thin callers of the devkit reusable workflows. Never inline a workflow body. See [pipelines](../agents/pipelines.md).
