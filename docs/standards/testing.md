# Testing

Component tests first: run the real core through its entry point with fake adapters for external systems. See `plex-ani-sync` ADR 0002.

## Backend

- Wire the real core services and HTTP adapter with in-memory fakes of the ports, drive them over HTTP. Most tests run without Docker.
- The database adapter is tested on its own against a real Postgres (testcontainers, `postgres:17-alpine`, one database per test). Testcontainers are used only there.
- The database adapter is verified by a contract suite that the in-memory store fake also passes, so fakes cannot drift from real behaviour.
- Replace every external service (OIDC provider, third-party APIs) with an in-process fake from `internal/adapters/<name>test/`.
- Inject a fake clock for anything time-driven; advance it explicitly instead of sleeping.
- Tests never touch the network beyond loopback.
- Don't read or write tables directly in component tests. Check at-rest secrets by scanning the whole database for the raw value.
- Don't fake database failures; leave those branches untested.

## When to use other kinds

- **Unit tests**: complex self-contained logic (resolvers, crypto, parsers).
- **Contract tests**: one per adapter, against data recorded from the real service. This keeps the fakes honest.
- **Integration tests** (real dependencies): adapters only.

## Frontend

- `vitest` for pure `lib/` logic in apps.
- `packages/ui` has component tests (Testing Library), type tests (`*.test-d.tsx`, `expectTypeOf`) and theme tests that assert the token contract in `theme.css`.
- `packages/playground/e2e` runs the playground (component gallery and Demo site) in Chromium, Firefox and WebKit with Playwright, only for what jsdom can't check (layout, computed style, motion). Wait on state, never fixed delays; no screenshot comparisons. Commands are in [../agents/pipelines.md](../agents/pipelines.md#ui-package-browser-tests).
- App feature components are covered through the backend component tests and manual checks until a UI test need appears.

## Naming

- External-package tests (`package http_test`); shared harness in `harness_test.go` / `main_test.go`.
