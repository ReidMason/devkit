# Testing

Component tests first: run the real core through its entry point with fake adapters for external systems. See `plex-ani-sync` ADR 0002.

## Backend

- Start the real app via `server.New`, drive it over HTTP, against a real Postgres (testcontainers, `postgres:17-alpine`, one database per test).
- Replace every external service (OIDC provider, third-party APIs) with an in-process fake from `internal/<name>test/`.
- Inject a fake clock for anything time-driven; advance it explicitly instead of sleeping.
- Tests never touch the network beyond loopback.
- Don't read or write tables directly. Check at-rest secrets by scanning the whole database for the raw value.
- Don't fake database failures; leave those branches untested.

## When to use other kinds

- **Unit tests**: complex self-contained logic (resolvers, crypto, parsers).
- **Contract tests**: one per adapter, against data recorded from the real service. This keeps the fakes honest.
- **Integration tests** (real dependencies): adapters only.

## Frontend

- `vitest` for pure `lib/` logic. Components are covered through the backend component tests and manual checks until a UI test need appears.

## Naming

- External-package tests (`package server_test`); shared harness in `harness_test.go` / `main_test.go`.
