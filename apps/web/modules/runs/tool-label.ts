import type { StepItem } from "./types"
import { parseActionTool } from "./labels/action-labels"
import { resolveBuiltinTool } from "./labels/builtin-labels"
import { resolveComposioMetaTool } from "./labels/composio-labels"
import { resolveDaytonaTool } from "./labels/daytona-labels"
import { resolveMemoryAndChatLabels } from "./labels/memory-labels"
import { humanizeIdentifier } from "./labels/label-utils"

export {
  humanizeIdentifier,
  tryExtractHostname,
  truncateText,
} from "./labels/label-utils"

export function formatToolStepLabel(
  toolName?: string | null,
  status?: StepItem["status"],
  input?: unknown,
  output?: unknown
): { label: string; detail?: string } {
  if (!toolName) {
    const defaultVerb =
      status === "running"
        ? "Thinking..."
        : status === "completed"
          ? "Thought completed"
          : "Action failed"
    return { label: defaultVerb }
  }

  const isRunning = status === "running"
  const isFailed = status === "failed"
  const normalized = toolName.toLowerCase()
  const inputObj =
    input && typeof input === "object"
      ? (input as Record<string, unknown>)
      : null
  const outputObj =
    output && typeof output === "object"
      ? (output as Record<string, unknown>)
      : null

  if (
    normalized.startsWith("composio_") ||
    normalized.startsWith("composio:")
  ) {
    const composioResolved = resolveComposioMetaTool(
      toolName,
      status,
      inputObj,
      outputObj
    )
    if (composioResolved) {
      return composioResolved
    }
  }

  const memoryResolved = resolveMemoryAndChatLabels(normalized, status, inputObj)
  if (memoryResolved) {
    return memoryResolved
  }

  const builtinResolved = resolveBuiltinTool(normalized, status, inputObj)
  if (builtinResolved) {
    return builtinResolved
  }

  const daytonaResolved = resolveDaytonaTool(normalized, status, inputObj)
  if (daytonaResolved) {
    return daytonaResolved
  }

  const directAction = parseActionTool(toolName, status, inputObj, outputObj)
  if (directAction) {
    return directAction
  }

  const humanized = humanizeIdentifier(toolName)
  if (isRunning) {
    return { label: `Running ${humanized}...` }
  }
  if (isFailed) {
    return { label: `${humanized} failed` }
  }
  return { label: `Completed ${humanized}` }
}
