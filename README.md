# KairoBot

**KairoBot** is a full-stack autonomous AI agent workspace built with Next.js, Hono, Bun, PostgreSQL, and AI SDK v7.

Instead of just chatting, you create a team of agents that can open a real cloud browser, build interactive UIs, remember how you work, generate downloadable files, run tasks on schedules, and delegate work to each other — all inside one clean workspace where you plug in your own models and keys.

![KairoBot Computer Use & Live Cloud Browser](https://github.com/h30s/KairoBot/blob/assets/01_browser_chat_prompt.png?raw=true)

---

## What It Can Do

- **Cloud desktop & live browser** — Agents run inside Daytona sandboxes to browse websites, extract content, click and type, run shell commands, take screenshots, and close sessions cleanly.
- **Human-in-the-loop takeover** — When a site hits a login or 2FA wall, `browser_wait_for_user` pauses the run via Redis so you can step in and let the agent continue once you're done.
- **Multi-agent delegation** — Specialists in your workspace can discover each other (`list_workspace_agents`) and delegate subtasks (`delegate_to_agent`) with depth limits to prevent infinite loops.
- **Live sandboxed artifacts** — Turn a prompt into interactive HTML pages, mini apps, SVGs, or single-screen Mermaid diagrams rendered inside a split preview pane.
- **Built-in file generation & viewers** — Agents create downloadable CSV, PDF, DOCX, XLSX, Markdown, and HTML files that you can preview directly in the app.
- **Autonomous scheduling** — Type `/schedule` in chat to create recurring cron jobs or one-off reminders, backed by a polling scheduler and Trigger.dev support.
- **Persistent per-agent memory & history recall** — Agents save categorized preferences and pull earlier conversation context when answering follow-ups.
- **Deep web research & 18 built-in tools** — Parallel web search, real page fetching, timezone/currency/weather tools, HTTP & DNS lookups, bash/code execution, JSON/text utilities, and document parsing.
- **Live streaming & run audit logs** — Watch token and tool-step events stream over SSE, cancel runs mid-flight, and inspect full execution history with timings and outputs.
- **BYOK, custom & local models** — Add keys for OpenAI, Anthropic, Gemini, OpenRouter, DeepSeek, Groq, xAI, Ollama, Azure AI Foundry, or any OpenAI-compatible endpoint. Keys are tested live and stored encrypted.
- **41+ tool toggles, MCP & 23+ app integrations** — Toggle tools per agent, connect external MCP servers over Streamable HTTP, and integrate Gmail, GitHub, Slack, Notion, Calendar, Stripe, Jira, Trello, Asana, and more via Composio.
- **Security & UX polish** — Better Auth email/password login, remote sign-out for active devices, encrypted key storage, Web Push alerts, smart audio cues, slash commands (`/`), keyboard shortcuts, Dark/Light themes, and subtle ASCII chat backgrounds.

---

## Inside the App

### Live Cloud Browser & Multi-Agent Delegation

| Extracted stories & clean session close | Delegating a brief to another agent |
|---|---|
| ![Cloud Browser Results](https://github.com/h30s/KairoBot/blob/assets/01_browser_result_screenshot.png?raw=true) | ![Multi-Agent Delegation](https://github.com/h30s/KairoBot/blob/assets/03_multi_agent_delegation.png?raw=true) |

### Interactive Artifacts & Diagrams

Prompts generate real interactive UI inside a sandboxed preview pane, plus compact horizontal Mermaid flowcharts that fit cleanly on one screen.

| Generated landing page preview | Interacting with the Cold Brew filter tab |
|---|---|
| ![BrewCraft Preview](https://github.com/h30s/KairoBot/blob/assets/06_artifact_fullscreen_preview.png?raw=true) | ![BrewCraft Cold Brew Tab](https://github.com/h30s/KairoBot/blob/assets/06_artifact_interacted.png?raw=true) |

![Compact Mermaid Flowchart](https://github.com/h30s/KairoBot/blob/assets/06_artifact_diagram_inline.png?raw=true)

### Scheduling, Memory & Run History

| Global recurring schedules | Per-agent persistent memory |
|---|---|
| ![Schedules Dialog](https://github.com/h30s/KairoBot/blob/assets/04_all_schedules_dialog.png?raw=true) | ![Memory Sheet](https://github.com/h30s/KairoBot/blob/assets/10_memory_sheet.png?raw=true) |

| Execution history & audit drawer | 23+ connected apps (Composio) |
|---|---|
| ![Run History](https://github.com/h30s/KairoBot/blob/assets/08_runs_history_sheet.png?raw=true) | ![Connections Grid](https://github.com/h30s/KairoBot/blob/assets/12_connections_grid.png?raw=true) |

### BYOK Models & Themes

| Encrypted, live-verified API keys | Light mode & ASCII background options |
|---|---|
| ![API Keys](https://github.com/h30s/KairoBot/blob/assets/13_api_keys_saved.png?raw=true) | ![Light Appearance](https://github.com/h30s/KairoBot/blob/assets/19_appearance_light.png?raw=true) |

---

## Architecture

The codebase is a Turborepo monorepo split into a Next.js frontend, a Hono/Bun API, and shared workspace packages.

### 1. System Overview

```mermaid
flowchart LR
  Web["Next.js 16 (apps/web)"] --> API["Hono API on Bun (apps/api)"]
  API --> DB["PostgreSQL + pgvector"]
  API --> Redis["Upstash Redis (HITL)"]
  API --> Storage["Supabase / Local Storage"]
  API --> Jobs["Local Scheduler / Trigger.dev"]
```

### 2. Agent Runtime Flow

```mermaid
flowchart LR
  Prompt["User Prompt / Cron"] --> Loop["AI SDK v7 Tool Loop"]
  Loop --> Internal["18 Built-in Tools"]
  Loop --> External["Composio + MCP Servers"]
  Loop --> Sandbox["Daytona Cloud Desktop"]
  Loop --> Stream["SSE Stream + Run Logs"]
```

### Monorepo Layout

```text
apps/
  web/                # Next.js 16, React 19, Tailwind v4, TanStack Query, artifact & doc viewers
  api/                # Hono server, agent runtime, tool registry, scheduler & Trigger.dev tasks
packages/
  api-contract/       # Shared routes, Zod schemas, auth, Daytona, crypto & Composio helpers
  api-client/         # Typed client consumed by the web app
  db/                 # Drizzle ORM schemas (15 tables), Postgres, Redis & storage clients
  ui/                 # Shared shadcn/ui components and styles
  typescript-config/  # Shared TypeScript configs
```

---

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, TanStack Query, shadcn/ui, Mermaid, PDF.js, DOCX Preview, SheetJS (`xlsx`), Marked + DOMPurify
- **Backend:** Bun, Hono, AI SDK v7, Better Auth, Drizzle ORM, `web-push`
- **Data & Infra:** PostgreSQL + `pgvector`, Upstash Redis, Supabase Storage (with local fallback), Trigger.dev
- **Agent Ecosystem:** Daytona SDK, Composio, Model Context Protocol (`@modelcontextprotocol/client`)
- **Tooling:** Turborepo, Biome
