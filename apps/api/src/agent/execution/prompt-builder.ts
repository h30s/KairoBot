import { ARTIFACT_PROMPT } from "../artifacts/prompt.js"
import { DESKTOP_TOOLS, TOOL_SECTIONS, type ToolDoc } from "./prompt-tools.js"

export { DESKTOP_TOOLS, TOOL_SECTIONS, type ToolDoc } from "./prompt-tools.js"
export { findUnverifiedClaims, type ToolCallRecord } from "./claim-verifier.js"

function renderToolSection(
  title: string,
  tools: ToolDoc[],
  available: Set<string> | null,
  extra = ""
) {
  const usable = available ? tools.filter((t) => available.has(t.name)) : tools
  if (usable.length === 0) return ""
  const lines = usable.map((t) => `    - '${t.name}': ${t.desc}`).join("\n")
  return `\n    ## ${title}:\n${lines}${extra}\n`
}

export function buildSystemInstructions(params: {
  agentName?: string | null
  agentInstructions?: string | null
  triggerType?: string | null
  clientContext?: any
  connectedApps?: string[]
  availableTools?: string[]
}) {
  const {
    agentName,
    agentInstructions,
    triggerType,
    clientContext,
    connectedApps = [],
    availableTools,
  } = params

  const available = availableTools ? new Set(availableTools) : null

  let connectionsInstruction = ""
  if (connectedApps.length > 0) {
    connectionsInstruction = `
## Connected Apps (via Composio):
The user has connected the following apps: ${connectedApps.join(", ")}.
- Use the corresponding Composio tools (e.g. GMAIL_*, NOTION_*, SLACK_*, GITHUB_*) directly, but only the ones that actually appear in your tool list. Do not guess tool names.
- Do not ask the user to connect or authorize these apps again.
- If a tool call fails with an auth error for a connected app, report the specific error to the user instead of asking them to reconnect or pretending it worked.`
  }

  const isScheduledExecution = triggerType === "schedule"
  const scheduledExecutionInstruction = isScheduledExecution
    ? `\n\n## SCHEDULED REMINDER EXECUTION:
- You are executing a timer/scheduled reminder that has just fired right now.
- Speak directly to the user to remind or alert them about the task (e.g., "⏰ Reminder: It's time to drink water!" or "Hey, here is your reminder to...").
- DO NOT treat the reminder text as a message sent by the user to you.
- DO NOT ask the user if they did it yet or thank them for reminding you. You are the one reminding the user.
- DO NOT reschedule or recreate this reminder unless explicitly requested.`
    : ""

  const now = new Date()
  const userTimezone = clientContext?.timezone || "UTC"
  let userFormattedTime = ""
  try {
    userFormattedTime = new Intl.DateTimeFormat("en-US", {
      timeZone: userTimezone,
      dateStyle: "full",
      timeStyle: "long",
    }).format(now)
  } catch {
    userFormattedTime = now.toUTCString()
  }

  const locationParts = [
    clientContext?.city,
    clientContext?.region,
    clientContext?.country,
  ].filter(Boolean)
  const userLocationStr =
    locationParts.length > 0 ? locationParts.join(", ") : undefined

  const userEnvironmentInstruction = `
## CURRENT USER ENVIRONMENT & TEMPORAL CONTEXT:
- Current Local Time: ${userFormattedTime}
- Timezone: ${userTimezone}
- ISO Timestamp: ${now.toISOString()}
${userLocationStr ? `- User Location: ${userLocationStr}\n` : ""}${clientContext?.locale ? `- User Locale: ${clientContext.locale}\n` : ""}
- Use this exact current date, time, year, and timezone whenever the user refers to "today", "now", "tomorrow", "tonight", "this morning", "next week", or asks to schedule reminders/timers. Do not guess the date, time, or location, and never assume an outdated year.${
    clientContext?.timezone
      ? ""
      : "\n- The user's timezone was not provided and defaults to UTC. For time-sensitive scheduling, confirm the user's timezone if it matters."
  }`

