# React frontend

Stack: Vite, React 19, TypeScript (strict), Tailwind 4, shadcn/ui (Radix + cva), TanStack Query, pnpm.

## Structure

```
web/
  embed.go           go:embed dist
  src/
    main.tsx, App.tsx
    router.tsx       TanStack Router, when the app has multiple pages
    api/             generated client (never hand-edited)
    pages/           route-level components
    components/      feature components
    components/ui/   shadcn primitives not yet in the UI package (generated, lint-ignored)
    lib/             pure logic, each with a colocated *.test.ts
```

## Rules

- The API contract is `api/openapi.yaml`. `pnpm generate` (`@hey-api/openapi-ts`) produces `src/api`. Change the contract first, then regenerate; never hand-write fetch calls for documented endpoints.
- Server state goes through TanStack Query. Keep client state local; no global store unless a second consumer exists.
- Import alias `@/` maps to `src/`.
- No re-exports or barrel files. Import from the defining module (lint-enforced). The one exception is `packages/ui/src/index.ts`, the UI package public entry.
- No inline comments, no `TODO`/`FIXME`/`XXX`/`HACK` (lint-enforced). Reference an issue instead.
- `web/src/base.css` is synced from devkit (`check --fix`) and sets `cursor: pointer` on buttons, which Tailwind 4 no longer does, and `cursor: not-allowed` on disabled controls. Import it from `index.css` with `@import "./base.css";` after `@import "tailwindcss";`.
- Shared components come from the UI package (`@reidmason/ui`); do not copy or re-create one it provides. Setup and rules: [../ui-package.md](../ui-package.md). Add a shadcn primitive to `components/ui/` only when the package lacks it.
- Put testable logic in `lib/` as pure functions; components stay thin.
- `vite.config.ts` proxies `/api` and `/auth` to `localhost:8080` for dev.

## Scripts

`dev`, `build` (`tsc --noEmit && vite build && touch dist/.gitkeep`), `lint` (`eslint . && knip`), `test` (`vitest run`), `generate`. The CI pipeline runs `build` then `lint`.

## Tooling

`configs/eslint.config.js`, `configs/tsconfig.json` and `configs/base.css`. `knip` flags unused files, exports and dependencies; list generated or shadcn paths in `knip.json` rather than disabling it.
