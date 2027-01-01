# KairoBot

**A workspace where AI agents actually do the work — browse the web, run shell commands, build apps, remember you, and hand tasks to each other.**

[![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)](https://nextjs.org)
[![Bun](https://img.shields.io/badge/Bun-Hono-f472b6)](https://bun.sh)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle-316192?logo=postgresql&logoColor=white)](https://orm.drizzle.team)
[![AI SDK](https://img.shields.io/badge/AI%20SDK-v7-6b46c1)](https://sdk.vercel.ai)

![KairoBot chat with a live cloud browser screenshot and a table of extracted stories](docs/media/screenshots/browser-chat.webp)

## Why I built this

Most "AI agents" stop where the real work starts. They can write a paragraph, but they cannot log into your dashboard, click through a checkout, run a build, or remember that you prefer tables over bullet points. The ones that can are usually locked to one model, one vendor, and their keys — not yours.

KairoBot is the workspace I wanted instead: your own agents, your own model keys, and a runtime that gives them hands. A cloud desktop with a real browser and shell, a tool loop that keeps going until the job is done, a human takeover when a site asks for 2FA, and specialists that delegate to each other instead of one overloaded prompt. Everything streams live, every step is logged, and every agent can be scheduled like a cron job you talk to.

## What it does

- **Cloud desktop and browser** — agents drive a Daytona sandbox: navigate, extract, click, type, run shell commands, take screenshots.
- **Human-in-the-loop** — `browser_wait_for_user` pauses the run on Redis so you can log in or clear a captcha, then it resumes.
- **Multi-agent delegation** — specialists discover each other and hand off subtasks, depth-limited to stop infinite handoffs.
- **Live artifacts** — prompts produce interactive HTML pages, SVGs, and Mermaid diagrams in a sandboxed split pane.
- **Real files** — CSV, PDF, DOCX, XLSX, Markdown and HTML downloads with in-app viewers for each.
- **Schedules** — recurring cron jobs and one-off reminders, created from chat or from the workspace.
- **Memory and recall** — per-agent preferences and earlier conversation context, available as tools.
- **Bring your own keys** — OpenAI, Anthropic, Gemini, Groq, xAI, DeepSeek, OpenRouter, Ollama, Azure, or any OpenAI-compatible endpoint, stored encrypted.

## Architecture

[![KairoBot system architecture — click to open the editable Excalidraw file](docs/diagrams/01-system-architecture.png)](https://excalidraw.com/#url=https://raw.githubusercontent.com/h30s/KairoBot/main/docs/diagrams/01-system-architecture.excalidraw)

*Click the diagram to open the editable Excalidraw file.*

Two apps and five shared packages in one Bun workspace. `apps/web` is the Next.js 16 client: chat, streamed runs, artifact sandbox, document viewers. `apps/api` is the Bun/Hono runtime that executes agents; the routes, auth, and domain logic live in `packages/api-contract` so the client and server share one contract. `packages/db` owns Drizzle schemas, Postgres, Redis, and storage. Twelve tables, ten migrations.

The web app never talks to Postgres or a model directly. It calls the API, subscribes to SSE streams, and renders what comes back.

## A run, end to end

[![Agent run lifecycle — click to open the editable Excalidraw file](docs/diagrams/02-agent-run-lifecycle.png)](https://excalidraw.com/#url=https://raw.githubusercontent.com/h30s/KairoBot/main/docs/diagrams/02-agent-run-lifecycle.excalidraw)

*Click the diagram to open the editable Excalidraw file.*

A run starts as a row, not a request. `POST /agents/:id/runs` inserts the user message and a `queued` run, then dispatches either to an in-process executor or to a Trigger.dev task. Execution begins by claiming the row with one conditional `UPDATE … WHERE status = 'queued' RETURNING` — if two dispatchers race, the loser gets nothing and the run still executes once.

Inside the run, AI SDK v7's `ToolLoopAgent` streams against the conversation. Tool calls can hit 18 built-in utilities, 16 Daytona desktop tools, Composio apps, or MCP servers. When a pass returns tool results without text, the loop feeds them back and continues: up to 100 passes, with a repetition guard that stops when the same tool signature repeats three times, and a hard 10-minute abort. Every model and tool step is written to `run_steps`; the final text becomes an assistant message. The client watches all of it over SSE — deltas, `tool_start`, `tool_finish`, `done` — with sequence-based dedupe and reconnect.

Cancellation is its own path: `POST /runs/:id/cancel` flips `queued|running` to `cancelled`, writes a stop message, aborts the stream, and cancels the Trigger.dev run when one exists.

## When the web fights back

[![Human-in-the-loop browser takeover — click to open the editable Excalidraw file](docs/diagrams/03-hitl-browser-takeover.png)](https://excalidraw.com/#url=https://raw.githubusercontent.com/h30s/KairoBot/main/docs/diagrams/03-hitl-browser-takeover.excalidraw)

*Click the diagram to open the editable Excalidraw file.*

Login walls and 2FA are where automation usually dies. Here the agent calls `browser_wait_for_user`, which writes a pending request to Redis and blocks — polling for a response every 600 ms, with a timeout clamped between 10 and 300 seconds. The UI shows a banner and a noVNC view of the same sandbox, so you are literally using the agent's desktop. When you finish, `POST /runs/:id/hitl` writes the response key; the tool reads it, resumes the session, and continues the task.

## Agents that ask for help

[![Multi-agent delegation — click to open the editable Excalidraw file](docs/diagrams/04-multi-agent-delegation.png)](https://excalidraw.com/#url=https://raw.githubusercontent.com/h30s/KairoBot/main/docs/diagrams/04-multi-agent-delegation.excalidraw)

*Click the diagram to open the editable Excalidraw file.*

`list_workspace_agents` lets a specialist see the other agents in the workspace. `delegate_to_agent` resolves one by id or name, creates a real child run with `triggerType: "event"`, and executes it inline with the parent's abort signal. The child's result comes back as structured text the parent can build on. `delegationDepth` travels in the run input and is refused once it reaches 2, so a chain is at most three agents deep.

## Decisions I'd defend

| Decision | What I chose | The trade-off |
| --- | --- | --- |
| Agent loop | AI SDK `ToolLoopAgent` plus a custom continuation loop | Full control over continuation, repetition and persistence; I own the loop behaviour instead of trusting a framework default. |
| Run dispatch | One conditional `UPDATE` to claim a run | Duplicate dispatch is harmless and retries stay safe; a claim that succeeds then crashes needs the timeout to clean up. |
| Keys | AES-256-GCM per key, decrypted server-side per request and cached 5 minutes | The browser never sees a key; losing `ENCRYPTION_KEY` means users re-enter keys. |
| Streaming | In-process event emitters behind SSE | Zero infrastructure and a simple protocol; it assumes one API instance. |
| Human takeover | Redis pending/response keys with polling | Works across processes without websockets; 600 ms of latency and a timeout to manage. |
| Memory | Keyword search (`ILIKE`) behind memory tools | Cheap, explainable, no embedding pipeline to keep in sync; no semantic recall yet. |
| Artifacts | `iframe sandbox="allow-scripts allow-forms"` without same-origin | Generated pages can run their own JS but cannot touch the app session; a few interactions need `postMessage` bridges. |
| Sandbox | One persistent Daytona sandbox per agent, cached for 7 days | Installed tools and logged-in sessions survive between runs; idle sandboxes cost money. |

## A few screens

<table>
  <tr>
    <td width="50%">
      <img src="docs/media/screenshots/browser-result.webp" alt="Live browser screenshot with extracted stories" />
      <p align="center"><em>Browser result — the screenshot and the extracted rows come from the same run</em></p>
    </td>
    <td width="50%">
      <img src="docs/media/screenshots/delegation.webp" alt="Agent delegating a brief to another agent" />
      <p align="center"><em>Delegation — the parent returns one answer, the child stays in run history</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/media/screenshots/artifact-fullscreen.webp" alt="Generated landing page in the artifact pane" />
      <p align="center"><em>Artifacts — a generated landing page running inside the sandboxed pane</em></p>
    </td>
    <td width="50%">
      <img src="docs/media/screenshots/schedules.webp" alt="Schedules across all agents" />
      <p align="center"><em>Schedules — every routine across the workspace in one place</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/media/screenshots/memory.webp" alt="Per-agent memory sheet" />
      <p align="center"><em>Memory — saved preferences the agent can search and update</em></p>
    </td>
    <td width="50%">
      <img src="docs/media/screenshots/connections.webp" alt="Connected apps grid" />
      <p align="center"><em>Connections — 23 apps through Composio, connected per user</em></p>
    </td>
  </tr>
</table>

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind v4, TanStack Query, shadcn/base-ui |
| Backend | Bun, Hono, AI SDK v7, Better Auth, Drizzle ORM |
| Data | PostgreSQL, Upstash Redis, Supabase Storage (local fallback) |
| Agent runtime | Daytona SDK (desktop + VNC), Composio, MCP Streamable HTTP |
| Jobs | Trigger.dev tasks plus a 15-second local scheduler fallback |
| Documents | pdfjs-dist (PDF), mammoth + docx-preview (DOCX), SheetJS (XLSX/CSV), jsPDF + html2pdf.js, docx export |
| Tooling | Turborepo, Biome, TypeScript |

## Running it

**Prerequisites:** Bun 1.4+, PostgreSQL, and a Redis instance for HITL and caches.

```bash
git clone https://github.com/h30s/KairoBot.git
cd KairoBot
bun install

cp .env.example .env
```

Required:

- `DATABASE_URL` — Postgres connection string
- `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` — session signing
- `NEXT_PUBLIC_API_URL` — where the web app finds the API (`http://localhost:3001` locally)
- `ENCRYPTION_KEY` — the secret that wraps stored model keys

Optional, but the features they power stay dark without them: `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (HITL), `DAYTONA_API_KEY` (cloud desktop), `COMPOSIO_API_KEY` (app connectors), `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` (storage), `VAPID_*` (push), `TRIGGER_SECRET_KEY` (durable runs), and any provider key you want as a server-level fallback.

```bash
bun run db:migrate    # packages/db migrations, then
bun run dev           # web on :3000, API on :3001
```

Open `/workspace`, create an agent, add a model key in **Settings → Keys**, and ask it to do something on the web. Daytona and Composio keys can be added in the same place; the setup guide tracks which of the three services are ready.

## Known limits

The interesting parts of a system are usually the parts that are not finished. These are deliberate and visible in the code:

- **The event bus is in-process.** SSE works on one API instance; running several needs Redis pub/sub between them.
- **Memory is keyword-based.** The `pgvector` extension is enabled in the first migration, but no embeddings or vector index are used yet.
- **MCP is server-side only.** The loader imports tools over Streamable HTTP, but there is no UI or endpoint yet to register an MCP server.
- **Autonomy modes are not live.** The enum allows `approved` and `autonomous`; execution currently accepts `manual` only.
- **`agents.maxSteps` is stored, not enforced.** The effective bounds are the 100-pass cap, the repetition guard, and the 10-minute timeout.
- **No rate limiting** on runs, tool calls, or key validation — a deliberate omission while the product is single-tenant per user.
- **HITL waits ignore the run abort** until the wait times out; cancelling during a takeover takes effect after it.

## License

No license file yet. Treat the code as source-available until one is added.
