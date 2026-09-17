---
trigger: always_on
description: Core coding conventions and safety rules for the KairoBot monorepo.
---

# Code Conventions

- **Zero comments:** Do not leave comments (`//`, `/* */`, `{/* */}`, JSDoc) in source code (`.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.css`). Write clear, self-documenting code with meaningful names instead.
- **No `@ts-ignore` / `@ts-expect-error`:** Fix the underlying type or add a minimal `.d.ts` declaration (e.g., `apps/api/src/types/`).
- **Preserve behavior:** Keep all existing APIs, features, UI, and integrations working identically unless explicitly asked to change behavior.
- **Modular & concise files:** Break large files into small, focused modules with clear single responsibilities. Keep abstractions simple and practical — avoid overengineering.
- **DRY & clean code:** Extract genuinely repeated logic into shared helpers or components. Remove dead code and unused imports when touching a file.
- **Git safety:** Never commit or push changes unless the user explicitly asks.
- **Generated files:** Do not manually edit `apps/web/next-env.d.ts` or auto-generated `apps/web/AGENTS.md` blocks.
