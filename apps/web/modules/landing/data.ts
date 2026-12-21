export type HeroAgentId = "browser" | "builder" | "coordinator" | "scheduler";

export interface DemoToolStep {
  title: string;
  toolName: string;
  duration: string;
  input: string;
  output: string;
}

export interface DemoAgent {
  id: HeroAgentId;
  name: string;
  role: string;
  avatarSeed: string;
  accent: string;
  model: string;
  preview: string;
  isRunning: boolean;
  userPrompt: string;
  agentReply: string;
  command: string;
  steps: DemoToolStep[];
}

export const DEMO_AGENTS: readonly DemoAgent[] = [
  {
    id: "browser",
    name: "Web Browser",
    role: "Cloud Chromium — live browsing, extraction, and captures",
    avatarSeed: "kairobot-browser-agent-v2",
    accent: "#4699fe",
    model: "deepseek-chat",
    preview: "Captured live page and top 5 stories",
    isRunning: true,
    userPrompt:
      "Open https://news.ycombinator.com in the browser, extract the top 5 story titles with URLs, take a capture, and close cleanly.",
    agentReply:
      "Done. Here is the live Daytona browser capture and the extracted stories from Hacker News.",
    command: "/browse",
    steps: [
      {
        title: "Opened cloud browser",
        toolName: "daytona_browser_open",
        duration: "1.4 s",
        input: '{ "url": "https://news.ycombinator.com" }',
        output: '{ "sessionId": "sbx_91af", "status": "ready" }',
      },
      {
        title: "Extracted top 5 stories",
        toolName: "browser_extract",
        duration: "820 ms",
        input: '{ "selector": ".athing .titleline a", "limit": 5 }',
        output: '{ "count": 5, "capture": "saved" }',
      },
    ],
  },
  {
    id: "builder",
    name: "UI Builder",
    role: "Interactive artifacts — HTML apps, previews, and diagrams",
    avatarSeed: "kairobot-ui-builder-v2",
    accent: "#f05b93",
    model: "gpt-4o",
    preview: "Built interactive BrewCraft preview",
    isRunning: false,
    userPrompt:
      "Create an interactive BrewCraft menu landing page with working Cold Brew and Espresso filter tabs plus a code view.",
    agentReply:
      "Generated a sandboxed interactive artifact in the split preview pane. Switch tabs or inspect source code on the right.",
    command: "/artifact",
    steps: [
      {
        title: "Rendered HTML artifact",
        toolName: "render_html_artifact",
        duration: "960 ms",
        input: '{ "title": "BrewCraft Mumbai", "sandbox": true }',
        output: '{ "bytes": 8412, "previewMode": "split" }',
      },
    ],
  },
  {
    id: "coordinator",
    name: "Coordinator",
    role: "Multi-agent orchestration — peer discovery and delegation",
    avatarSeed: "kairobot-coord-v2",
    accent: "#07b655",
    model: "claude-3-7-sonnet",
    preview: "Delegated brief and merged summary",
    isRunning: false,
    userPrompt:
      "List the other specialists in my workspace and delegate a concise launch-readiness brief for the Cold Brew campaign.",
    agentReply:
      "Found 3 specialists in your workspace. Delegated the subtasks at depth 1 of 3 and merged their deliverables below.",
    command: "/delegate",
    steps: [
      {
        title: "Listed workspace agents",
        toolName: "list_workspace_agents",
        duration: "38 ms",
        input: "{}",
        output: '{ "roles": ["Web Browser", "UI Builder", "Scheduler"] }',
      },
      {
        title: "Delegated subtask",
        toolName: "delegate_to_agent",
        duration: "2.1 s",
        input: '{ "target": "UI Builder", "depth": 1, "maxDepth": 3 }',
        output: '{ "status": "completed", "deliverables": 3 }',
      },
    ],
  },
  {
    id: "scheduler",
    name: "Scheduler",
    role: "Autonomous routines — recurring cron jobs and digests",
    avatarSeed: "kairobot-sched-v2",
    accent: "#eb7007",
    model: "gemini-2.5-flash",
    preview: "3 recurring routines active",
    isRunning: false,
    userPrompt:
      "/schedule Every weekday at 8:30 AM, run a dependency and security check and queue a weekly content digest.",
    agentReply:
      "Saved your recurring routines in the scheduler. Toggle any rule on or off below.",
    command: "/schedule",
    steps: [
      {
        title: "Created recurring schedule",
        toolName: "create_recurring_schedule",
        duration: "64 ms",
        input: '{ "cron": "30 8 * * 1-5", "tz": "Asia/Calcutta" }',
        output: '{ "status": "active", "runner": "local_poller" }',
      },
    ],
  },
];

export const SLASH_DEMO_COMMANDS: readonly {
  command: string;
  label: string;
  agentId: HeroAgentId;
}[] = [
  { command: "/browse", label: "Open cloud browser", agentId: "browser" },
  {
    command: "/artifact",
    label: "Build interactive preview",
    agentId: "builder",
  },
  {
    command: "/delegate",
    label: "Delegate to specialist",
    agentId: "coordinator",
  },
  { command: "/schedule", label: "Create recurring job", agentId: "scheduler" },
];

export const EXTRACTED_STORIES: readonly {
  rank: number;
  title: string;
  domain: string;
}[] = [
  {
    rank: 1,
    title: "Claymation with Three.js",
    domain: "github.com",
  },
  {
    rank: 2,
    title: "Building reliable tool loops with AI SDK v7",
    domain: "sdk.vercel.ai",
  },
  {
    rank: 3,
    title: "Why sandboxed browsers need human takeover",
    domain: "daytona.io",
  },
  {
    rank: 4,
    title: "FastAPI now supports MCP streams",
    domain: "fastapi.tiangolo.com",
  },
  {
    rank: 5,
    title: "Writing leads to clearer architecture",
    domain: "notes.dev",
  },
];

export const BREWCRAFT_ITEMS: readonly {
  name: string;
  category: "Cold brew" | "Espresso";
  note: string;
  price: string;
}[] = [
  {
    name: "Kyoto Slow Drip",
    category: "Cold brew",
    note: "Dark cocoa, crisp finish",
    price: "$6.50",
  },
  {
    name: "Citrus Nitro Tap",
    category: "Cold brew",
    note: "Blood orange, velvet crema",
    price: "$6.00",
  },
  {
    name: "House Cortado",
    category: "Espresso",
    note: "Equal parts ristretto and milk",
    price: "$4.75",
  },
  {
    name: "Single Origin Shot",
    category: "Espresso",
    note: "Washed Ethiopian, jasmine",
    price: "$4.25",
  },
];

export const DELEGATION_NODES: readonly {
  id: string;
  name: string;
  role: string;
  model: string;
  depth: string;
  task: string;
  result: string;
}[] = [
  {
    id: "browser",
    name: "Web Browser",
    role: "Cloud browsing & audits",
    model: "DeepSeek-V4.1",
    depth: "Depth 1 / 3",
    task: "Run browser checks, API audits, and dependency reviews.",
    result: "Verified live endpoints and attached capture proof.",
  },
  {
    id: "builder",
    name: "UI Builder",
    role: "HTML apps & diagrams",
    model: "GPT-4o",
    depth: "Depth 1 / 3",
    task: "Build interactive HTML prototypes, charts, and Mermaid diagrams.",
    result: "Shipped BrewCraft split-pane interactive menu preview.",
  },
  {
    id: "scheduler",
    name: "Scheduler",
    role: "Routines & launch briefs",
    model: "Gemini 2.5 Flash",
    depth: "Depth 1 / 3",
    task: "Draft launch positioning and schedule weekly digests.",
    result: "Returned 3-part Cold Brew launch-readiness brief.",
  },
];

export const DEMO_ROUTINES: readonly {
  id: string;
  name: string;
  readable: string;
  owner: string;
  defaultEnabled: boolean;
}[] = [
  {
    id: "linkedin-hooks",
    name: "Weekly LinkedIn Hooks & X Thread",
    readable: "0 10 * * 3",
    owner: "Scheduler",
    defaultEnabled: true,
  },
  {
    id: "growth-digest",
    name: "Friday Growth Metrics Digest",
    readable: "0 16 * * 5",
    owner: "Scheduler",
    defaultEnabled: true,
  },
  {
    id: "dep-check",
    name: "Weekday Dependency & Security Check",
    readable: "Every weekday at 8:30 AM",
    owner: "Web Browser",
    defaultEnabled: true,
  },
];

export interface ShowcaseShot {
  id: string;
  label: string;
  title: string;
  description: string;
  src: string;
  alt: string;
  tag: string;
}

export const SHOWCASE_SHOTS: readonly ShowcaseShot[] = [
  {
    id: "browser",
    label: "Cloud browser",
    title: "Real cloud Chromium inside Daytona sandboxes",
    description:
      "Agents open real pages, extract structured data, capture live views directly into chat, and close sessions cleanly.",
    src: "/showcase/01_browser_chat_prompt.png",
    alt: "KairoBot cloud browser displaying Hacker News inside chat",
    tag: "Daytona + HITL",
  },
  {
    id: "artifacts",
    label: "Interactive artifacts",
    title: "Split-pane live HTML apps with working state",
    description:
      "Turn any prompt into an interactive UI preview rendered right beside your conversation, complete with code toggle and copy.",
    src: "/showcase/06_artifact_fullscreen_preview.png",
    alt: "KairoBot split preview pane rendering BrewCraft landing page",
    tag: "Sandboxed iframe",
  },
  {
    id: "delegation",
    label: "Multi-agent teams",
    title: "Discover workspace peers and delegate subtasks",
    description:
      "Agents inspect specialists in the same workspace, hand off focused briefs with depth limits, and combine deliverables.",
    src: "/showcase/03_multi_agent_delegation.png",
    alt: "KairoBot multi-agent delegation table inside chat",
    tag: "Depth-guarded",
  },
  {
    id: "schedules",
    label: "Schedules",
    title: "Manage every recurring cron job in one view",
    description:
      "Create routines via /schedule in chat, pause or delete them globally, and track timezone-aware runs.",
    src: "/showcase/04_all_schedules_dialog.png",
    alt: "KairoBot global schedules dialog listing active recurring routines",
    tag: "Poller / Trigger.dev",
  },
  {
    id: "memory",
    label: "Memory",
    title: "Persistent long-term memory per agent",
    description:
      "Inspect, search, and add categorized facts like profile, preferences, and tech stack scoped to each agent.",
    src: "/showcase/10_memory_sheet.png",
    alt: "KairoBot persistent memory drawer",
    tag: "Per-agent recall",
  },
  {
    id: "runs",
    label: "Run history",
    title: "Full execution logs and tool timings",
    description:
      "Audit every completed, running, or failed run with step-by-step inputs, outputs, and cancellable SSE streaming.",
    src: "/showcase/08_runs_history_sheet.png",
    alt: "KairoBot run history audit drawer",
    tag: "SSE audit trail",
  },
  {
    id: "connections",
    label: "Connections",
    title: "23 built-in app integrations via Composio",
    description:
      "Authorize Gmail, GitHub, Slack, Notion, Calendar, Stripe, Jira, and more from one searchable workspace panel.",
    src: "/showcase/12_connections_grid.png",
    alt: "KairoBot connections grid with 23 app integrations",
    tag: "Composio + MCP",
  },
];

export const SECONDARY_GALLERY: readonly {
  title: string;
  caption: string;
  src: string;
  alt: string;
}[] = [
  {
    title: "Interactive filter tabs",
    caption:
      "Clicking Cold Brew inside the generated artifact updates state live.",
    src: "/showcase/06_artifact_interacted.png",
    alt: "BrewCraft artifact with Cold Brew filter tab active",
  },
  {
    title: "Inline Mermaid diagrams",
    caption:
      "Compact horizontal flowcharts rendered straight inside the timeline.",
    src: "/showcase/06_artifact_diagram_inline.png",
    alt: "Inline Mermaid flowchart inside KairoBot chat",
  },
  {
    title: "Extracted browser results",
    caption:
      "Structured output captured cleanly right after closing the sandbox.",
    src: "/showcase/01_browser_result_screenshot.png",
    alt: "Extracted Hacker News stories in KairoBot",
  },
  {
    title: "Light mode & ASCII canvas",
    caption:
      "Switch themes and choose ASCII Contour, Waves, Drift, or plain canvas.",
    src: "/showcase/19_appearance_light.png",
    alt: "KairoBot light appearance settings",
  },
];

export const MEMORY_ENTRIES: readonly {
  category: "Preferences" | "Workflows" | "Context";
  key: string;
  value: string;
}[] = [
  {
    category: "Preferences",
    key: "Writing tone",
    value: "Direct sentences, no filler, sentence case headings.",
  },
  {
    category: "Preferences",
    key: "Default output",
    value: "Markdown summary with downloadable CSV when tabular.",
  },
  {
    category: "Workflows",
    key: "PR reviews",
    value: "Group findings by risk before suggesting small diffs.",
  },
  {
    category: "Workflows",
    key: "Browser logins",
    value: "Always pause with browser_wait_for_user on 2FA screens.",
  },
  {
    category: "Context",
    key: "Stack",
    value: "Next.js 16, Hono on Bun, PostgreSQL, Drizzle ORM.",
  },
  {
    category: "Context",
    key: "History recall",
    value: "Pulls earlier conversation snippets before follow-ups.",
  },
];

export const FILE_FORMAT_DEMOS: readonly {
  id: string;
  label: string;
  filename: string;
  viewer: string;
  snippet: string;
}[] = [
  {
    id: "html",
    label: "HTML",
    filename: "brewcraft-menu.html",
    viewer: "Sandboxed split iframe",
    snippet: "Interactive pages and mini apps with live state.",
  },
  {
    id: "mermaid",
    label: "Mermaid",
    filename: "runtime-flow.mmd",
    viewer: "Inline diagram renderer",
    snippet: "flowchart LR  Prompt --> Loop --> Sandbox --> Stream",
  },
  {
    id: "pdf",
    label: "PDF",
    filename: "q4-research-brief.pdf",
    viewer: "Built-in PDF.js viewer",
    snippet: "Formatted multi-page reports generated and downloadable.",
  },
  {
    id: "docx",
    label: "DOCX",
    filename: "release-notes.docx",
    viewer: "DOCX Preview pane",
    snippet: "Styled Word documents ready for team review.",
  },
  {
    id: "xlsx",
    label: "XLSX",
    filename: "pricing-matrix.xlsx",
    viewer: "SheetJS table viewer",
    snippet: "Structured multi-sheet spreadsheets exported directly.",
  },
  {
    id: "csv",
    label: "CSV",
    filename: "extracted-stories.csv",
    viewer: "Inline data preview",
    snippet: "Clean tabular exports from browser and web research.",
  },
];

export const TOOL_GROUPS: readonly {
  id: string;
  label: string;
  tools: readonly string[];
}[] = [
  {
    id: "web",
    label: "Web",
    tools: ["web_search", "http_fetch", "dns_lookup", "firecrawl"],
  },
  {
    id: "code",
    label: "Code",
    tools: ["bash_exec", "json_transform", "text_utils", "doc_parser"],
  },
  {
    id: "live",
    label: "Live info",
    tools: ["weather", "timezone", "currency", "conversions"],
  },
  {
    id: "workspace",
    label: "Agents",
    tools: [
      "list_workspace_agents",
      "delegate_to_agent",
      "memory_save",
      "chat_history",
    ],
  },
];

export type IntegrationCategory =
  | "all"
  | "engineering"
  | "productivity"
  | "data";

export const INTEGRATION_CATEGORIES: readonly {
  id: IntegrationCategory;
  label: string;
}[] = [
  { id: "all", label: "All 23" },
  { id: "engineering", label: "Engineering" },
  { id: "productivity", label: "Productivity" },
  { id: "data", label: "Data & growth" },
];

export const INTEGRATION_CATEGORY_MAP: Record<string, IntegrationCategory> = {
  github: "engineering",
  jira: "engineering",
  firecrawl: "engineering",
  posthog: "engineering",
  slack: "productivity",
  discord: "productivity",
  gmail: "productivity",
  outlook: "productivity",
  notion: "productivity",
  googlecalendar: "productivity",
  googledrive: "productivity",
  googledocs: "productivity",
  googlesheets: "productivity",
  trello: "productivity",
  asana: "productivity",
  zoom: "productivity",
  airtable: "data",
  stripe: "data",
  youtube: "data",
  twitter: "data",
  linkedin: "data",
  elevenlabs: "data",
  google_maps: "data",
};
