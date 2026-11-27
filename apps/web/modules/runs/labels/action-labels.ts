import type { StepItem } from "../types"
import {
  extractNestedActionName,
  extractNestedArguments,
  extractStringDeep,
  humanizeIdentifier,
  truncateText,
} from "./label-utils"

export function extractTargetEntity(actionName: string): string | null {
  const parts = actionName.split(/[_-]/)
  const verbs = new Set([
    "get",
    "list",
    "fetch",
    "search",
    "read",
    "create",
    "draft",
    "send",
    "post",
    "publish",
    "update",
    "delete",
    "remove",
    "add",
  ])
  const relevantParts = parts.filter((p) => !verbs.has(p))
  if (relevantParts.length > 0) {
    return relevantParts.join(" ")
  }
  return null
}

export const APP_NAMES: Record<string, string> = {
  gmail: "Gmail",
  mail: "Email",
  slack: "Slack",
  github: "GitHub",
  notion: "Notion",
  twitter: "Twitter / X",
  x: "X",
  discord: "Discord",
  linear: "Linear",
  jira: "Jira",
  hubspot: "HubSpot",
  airtable: "Airtable",
  calendar: "Google Calendar",
  googlecalendar: "Google Calendar",
  sheets: "Google Sheets",
  googlesheets: "Google Sheets",
  docs: "Google Docs",
  drive: "Google Drive",
  trello: "Trello",
  medium: "Medium",
  hashnode: "Hashnode",
  devto: "Dev.to",
  reddit: "Reddit",
  linkedin: "LinkedIn",
  salesforce: "Salesforce",
  shopify: "Shopify",
  stripe: "Stripe",
  clickup: "ClickUp",
  asana: "Asana",
  zendesk: "Zendesk",
}

export function parseActionTool(
  toolName: string,
  status?: StepItem["status"],
  inputObj?: Record<string, unknown> | null,
  outputObj?: Record<string, unknown> | null
): { label: string; detail?: string } | null {
  const isRunning = status === "running"
  const isFailed = status === "failed"

  const cleanName = toolName.replace(/^composio[_:]/i, "")
  const match = cleanName.match(/^([a-zA-Z0-9]+)[_:](.+)$/)
  if (!match) return null

  const appRaw = match[1]?.toLowerCase()
  const actionRaw = match[2]?.toLowerCase()
  if (!appRaw || !actionRaw) return null

  const appName = APP_NAMES[appRaw] || humanizeIdentifier(appRaw)

  if (
    actionRaw.includes("list") ||
    actionRaw.includes("fetch") ||
    actionRaw.includes("get") ||
    actionRaw.includes("read") ||
    actionRaw.includes("search")
  ) {
    const item = extractTargetEntity(actionRaw) || "items"
    if (appRaw === "gmail" || actionRaw.includes("mail")) {
      if (isRunning) return { label: "Checking emails..." }
      if (isFailed) return { label: "Failed checking emails" }
      return { label: "Checked emails" }
    }

    if (isRunning) return { label: `Checking ${appName} for ${item}...` }
    if (isFailed) return { label: `Failed checking ${appName}` }
    return { label: `Checked ${appName} ${item}` }
  }

  if (actionRaw.includes("draft")) {
    const item =
      extractTargetEntity(actionRaw) || (appRaw === "gmail" ? "email" : "draft")
    if (appRaw === "gmail" || actionRaw.includes("mail") || item === "email") {
      if (isRunning) return { label: "Drafting email..." }
      if (isFailed) return { label: "Failed drafting email" }
      return { label: "Drafted email" }
    }

    if (isRunning) return { label: `Drafting ${item} on ${appName}...` }
    if (isFailed) return { label: `Failed drafting ${item} on ${appName}` }
    return { label: `Drafted ${item} on ${appName}` }
  }

