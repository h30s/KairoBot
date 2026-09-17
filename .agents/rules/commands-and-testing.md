---
trigger: model_decision
description: Commands, environment loading, database safety, and verification workflow for building and testing this repo.
---

# Commands, Env & Testing

- **Runtime & package manager:** Use `bun` (`bun run build`, `bun run typecheck`, `bun run lint`).
- **Environment file in `apps/api`:** Always run API scripts or tests with `bun --env-file=../../.env` when executing inside `apps/api`. Without it, `DATABASE_URL` falls back to `localhost:5432` instead of the project's Postgres container on port `5435`.
- **Never leak secrets:** Never print or commit `.env` values, API keys, tokens, or database passwords.
- **Verification after edits:**
  - Run `bun run build` at repo root (bundles `apps/api/dist/index.js` and builds `apps/web` with Next.js Turbopack).
  - Run `bun run typecheck` inside modified packages (`packages/db`, `packages/api-contract`, `packages/ui`, `apps/api`, `apps/web`).
  - Note: `packages/api-client` has a known pre-existing `TS2883` (`declaration: true` with Zod types from `api-contract`). Do not weaken exported types to hide it.
- **Live test hygiene:** When running E2E checks against the local Postgres database, always use temporary records and delete every created user, agent, run, memory, schedule, and step in a `finally` block. Stop any temporary dev/start servers when finished.
