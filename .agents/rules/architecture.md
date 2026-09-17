---
trigger: always_on
description: Monorepo architecture, folder structure, and shared helpers to reuse across packages.
---

# Architecture & Reuse

## Monorepo Layout

- `apps/api` — Bun + Hono runtime server, agent execution loop, Trigger.dev tasks, local cron scheduler, and tools.
- `apps/web` — Next.js 16 App Router frontend organized by feature under `modules/` and shared layout under `components/layout/`.
- `packages/api-contract` — Shared Hono API routes, Zod schemas, business logic, Daytona sandbox integration, and notifications.
- `packages/api-client` — Typed Hono RPC client (`createClient`).
- `packages/db` — Drizzle ORM schemas, Postgres client, Redis client, and storage abstraction (Supabase + local fallback).
- `packages/ui` — Shared Tailwind v4 + shadcn/ui design system components and styles.

## Reuse These Shared Helpers

- **Web API & auth headers:** Always import `getClient`, `getApiBaseUrl`, and `getAuthHeaders` from `@/lib/api` (`apps/web/lib/api.ts`). Do not duplicate `localStorage.getItem("bearer_token")` or hardcoded `http://localhost:3001` URLs.
- **MIME types:** Reuse `getMimeTypeForExtension()` from `@kairobot/api-contract` (`packages/api-contract/src/lib/mime.ts`).
- **Document viewers:** Reuse `DocumentViewerToolbar` and `viewer-utils.ts` under `apps/web/modules/artifacts/components/viewers/`.
- **Storage:** Use `@kairobot/db` storage exports (`packages/db/src/storage/index.ts`). Keep local filesystem helpers in `local.ts`, Supabase client setup in `supabase.ts`, and shared types in `types.ts`.
- **Route modules:** Follow `packages/api-contract/src/routes/<domain>/` with focused files (`*.route.ts`, `*.logic.ts`, `*.validation.ts`, `*.schema.ts`).
- **Agent runtime modules:** Keep cron matching in `apps/api/src/agent/execution/cron-matcher.ts`, Composio loading in `apps/api/src/agent/tools/composio-loader.ts`, MCP loading in `apps/api/src/agent/tools/mcp-loader.ts`, and search scrapers in `apps/api/src/agent/tools/web-search-providers.ts`.
- **Daytona modules:** Keep session Redis state in `packages/api-contract/src/daytona/session.ts`, screenshot persistence in `tools/screenshot.ts`, and browser launch logic in `tools/browser-launch.ts`.
