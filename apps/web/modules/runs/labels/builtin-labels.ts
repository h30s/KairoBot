import type { StepItem } from "../types"
import { tryExtractHostname, truncateText } from "./label-utils"

export function resolveBuiltinTool(
  normalized: string,
  status: StepItem["status"] | undefined,
  inputObj: Record<string, unknown> | null
): { label: string; detail?: string } | null {
  const isRunning = status === "running"
  const isFailed = status === "failed"

  if (normalized === "web_search" || normalized.includes("duckduckgo")) {
    const query = typeof inputObj?.query === "string" ? inputObj.query : null
    if (isRunning) {
      return {
        label: query
          ? `Searching the web for "${truncateText(query, 36)}"...`
          : "Searching the web...",
        detail: query ?? undefined,
      }
    }
    if (isFailed) {
      return { label: "Web search failed", detail: query ?? undefined }
    }
    return {
      label: query
        ? `Searched the web for "${truncateText(query, 36)}"`
        : "Searched the web",
      detail: query ?? undefined,
    }
  }

  if (
    normalized === "fetch_web_page" ||
    normalized === "fetch_page" ||
    normalized.includes("read_url")
  ) {
    const url = typeof inputObj?.url === "string" ? inputObj.url : null
    const host = url ? tryExtractHostname(url) : null
    if (isRunning) {
      return {
        label: host ? `Reading webpage on ${host}...` : "Reading webpage...",
        detail: url ?? undefined,
      }
    }
    if (isFailed) {
      return {
        label: "Failed to read webpage",
        detail: url ?? undefined,
      }
    }
    return {
      label: host ? `Read webpage from ${host}` : "Read webpage",
      detail: url ?? undefined,
    }
  }

  if (normalized === "http_request") {
    const method =
      typeof inputObj?.method === "string"
        ? inputObj.method.toUpperCase()
        : "GET"
    const url = typeof inputObj?.url === "string" ? inputObj.url : null
    const host = url ? tryExtractHostname(url) : null
    if (isRunning) {
      return {
        label: host
          ? `Sending ${method} request to ${host}...`
          : `Sending ${method} request...`,
        detail: url ?? undefined,
      }
    }
    if (isFailed) {
      return {
        label: `Request to ${host || "service"} failed`,
        detail: url ?? undefined,
      }
    }
    return {
      label: host
        ? `Completed ${method} request to ${host}`
        : `Completed ${method} request`,
      detail: url ?? undefined,
    }
  }

  if (normalized === "execute_code" || normalized === "run_code") {
    if (isRunning) return { label: "Running code script..." }
    if (isFailed) return { label: "Code execution failed" }
    return { label: "Executed code script" }
  }

  if (normalized === "create_schedule") {
    const taskName =
      typeof inputObj?.taskName === "string"
        ? inputObj.taskName
        : typeof inputObj?.scheduledTaskName === "string"
          ? inputObj.scheduledTaskName
          : null
    if (isRunning) {
      return {
        label: taskName
          ? `Scheduling task "${truncateText(taskName, 30)}"...`
          : "Scheduling task...",
      }
    }
    if (isFailed) return { label: "Failed to schedule task" }
    return {
      label: taskName
        ? `Scheduled task "${truncateText(taskName, 30)}"`
        : "Scheduled task",
    }
  }

