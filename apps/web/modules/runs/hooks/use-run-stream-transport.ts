import { getApiBaseUrl, getAuthHeaders } from "@/lib/api"
import type { RunRecord, StepItem } from "../types"

export function getStreamAuthHeaders(): Record<string, string> {
  return {
    Accept: "text/event-stream",
    ...getAuthHeaders(),
  }
}

export function parseSseBlock(rawMessage: string): {
  eventType: string
  dataStr: string
} | null {
  if (!rawMessage.trim()) return null

  let eventType = "message"
  const dataLines: string[] = []

  const lines = rawMessage.split("\n")
  for (const line of lines) {
    if (line.startsWith(":")) {
      continue
    }
    if (line.startsWith("event:")) {
      eventType = line.slice(6).trim()
    } else if (line.startsWith("data:")) {
      const content = line.startsWith("data: ") ? line.slice(6) : line.slice(5)
      dataLines.push(content)
    }
  }

  if (dataLines.length === 0) return null
  return {
    eventType,
    dataStr: dataLines.join("\n"),
  }
}

export async function fetchRunTerminalFallback(
  runId: string,
  signal: AbortSignal
): Promise<{ run: RunRecord; steps?: StepItem[] } | null> {
  try {
    const fallbackRes = await fetch(`${getApiBaseUrl()}/api/runs/${runId}`, {
      headers: getAuthHeaders(),
      credentials: "include",
      signal,
    })

    if (!fallbackRes.ok) return null

    const fallbackData = await fallbackRes.json()
    const run = fallbackData?.run
    if (
      run &&
      (run.status === "completed" ||
        run.status === "failed" ||
        run.status === "cancelled")
    ) {
      return { run, steps: fallbackData.steps }
    }
    return null
  } catch {
    return null
  }
}
