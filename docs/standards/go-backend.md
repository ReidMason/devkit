# Go backend

## Structure

- `main.go` only wires: logger, config, `server.New`, HTTP server, graceful shutdown (`signal.NotifyContext`, 10s). `run() error` returns errors; `main` logs and exits 1.
- `server.New(ctx, server.Config) (http.Handler, cleanup func(), error)` is the single entry point for the real app and for tests. All external URLs, the clock, the logger and assets arrive through `server.Config`, so tests can swap them.
- `http.Server` always sets `ReadHeaderTimeout`.
- Routing uses the stdlib `http.ServeMux`. Static handler: hashed `/assets/*` immutable-cached, everything else `no-cache` with ETag and SPA fallback to `index.html`; `/api` and `/auth` never fall back.
- Handlers split by resource into files in `internal/server/` (`groups.go`, `auth.go`). Each has a `register(mux)`.

## Config

- `config.Load(getenv func(string) string)`: `getenv` is injected, never `os.Getenv` inside.
- Report all missing variables in one error.
- `PUBLIC_BASE_URL` is required and derives redirect URIs.

## Logging

- `log/slog`. `LOG_LEVEL` and `LOG_FORMAT=json` from env. Structured key/value, no formatted messages.
- Never log secrets, tokens or session IDs.

## Database

- `pgx/v5` pool, `goose` migrations embedded and applied on startup, `sqlc` for queries (`configs/sqlc.yaml`).
- Migrations are forward-only, numbered `00001_name.sql`. Queries live in `internal/db/queries/`, one file per area.
- `dbgen/` is generated, committed, and excluded from lint.
- Secrets at rest are hashed (session IDs) or encrypted (tokens, `APP_ENCRYPTION_KEY`, base64 32 bytes).

## External systems

- One package per system under `internal/`, behind a small interface owned by the consumer.
- Each has a fake in `internal/<name>test/` that runs in-process (`httptest`) and is checked against recorded real data (see [testing](testing.md)).
- Base URLs are config, never constants in the adapter.

## Style

Enforced by `configs/golangci.yml` (`dupl`, `dupword`, `godot`) plus `go vet`.

- Comments: none by default. Only a non-obvious why, one short line. Doc comments on exported API only, ending in a period.
- Errors wrapped with `%w` and context; user-facing config errors point at the README.
- No `util`/`common`/`helpers` packages; name by what it does.
- Prefer deep packages with small interfaces over many shallow ones.
