---
trigger: model_decision
description: Frontend (Next.js 16, React 19, Tailwind v4, TanStack Query) and backend (Hono, Drizzle, Zod, security) guidelines.
---

# Frontend & API Guidelines

## Frontend (`apps/web`, `packages/ui`)

- Check `apps/web/AGENTS.md` and `node_modules/next/dist/docs/` before using new Next.js 16 APIs.
- Use `@kairobot/ui` primitives and existing CSS design tokens from `packages/ui/src/styles/globals.css`.
- Use TanStack Query v5 (`queries.ts` inside each feature module under `apps/web/modules/`) with explicit return types on exported mutations that call `res.json()` to avoid `TS2883`.
- Keep `getClient()` explicitly typed as `Client` in `apps/web/lib/api.ts`.
- Keep React Hook dependency arrays accurate (`useCallback` / `useEffect`).

## Backend (`packages/api-contract`, `apps/api`, `packages/db`)

- Validate request bodies and query parameters with Zod on all Hono routes.
- Enforce auth checks on protected routes and scope queries by `userId`.
- Encrypt stored API keys via `packages/api-contract/src/lib/crypto.ts` and never return raw keys in list responses.
- Keep strict path traversal checks on `/api/storage/:bucket/*` and filename regex checks on `/api/screenshots/:file`.
- For `packages/db`, keep `"types": ["node"]` in `tsconfig.json` for TypeScript 7 compatibility.
