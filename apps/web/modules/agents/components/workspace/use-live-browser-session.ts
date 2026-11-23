"use client"

import * as React from "react"
import { playRunAudioCue } from "@/lib/audio-cues"
import type { MessageItem } from "@/modules/conversations/types"
import type { StepItem } from "@/modules/runs/types"
import { extractLiveBrowserData, type LiveBrowserInfo } from "./live-browser-extractor"

const SCREEN_TOOL_NAMES = [
  "mouse_click",
  "mouse_move",
  "mouse_scroll",
  "keyboard_type",
  "show_screen",
  "take_screenshot",
  "browser_screenshot",
  "browser_navigate",
  "browser_click",
  "browser_type",
  "browser_scroll",
  "browser_extract_content",
  "browser_wait_for_user",
]

interface UseLiveBrowserSessionProps {
  activeConversationId: string | null
  activeRunId?: string | null
  activeRunSteps: StepItem[]
  messages: MessageItem[]
  conversationInfiniteData: any
  isActiveRun: boolean
}

export function useLiveBrowserSession({
  activeConversationId,
  activeRunId,
  activeRunSteps,
  messages,
  conversationInfiniteData,
  isActiveRun,
}: UseLiveBrowserSessionProps) {
  const lastKnownBrowserRef = React.useRef<{
    conversationId: string | null
    data: LiveBrowserInfo
  } | null>(null)

  React.useEffect(() => {
    if (
      lastKnownBrowserRef.current &&
      lastKnownBrowserRef.current.conversationId !== activeConversationId
    ) {
      lastKnownBrowserRef.current = null
    }
  }, [activeConversationId])

  const liveBrowserData = React.useMemo<LiveBrowserInfo | null>(() => {
    const extracted = extractLiveBrowserData(activeRunSteps, messages, conversationInfiniteData)
    if (extracted) {
      lastKnownBrowserRef.current = { conversationId: activeConversationId, data: extracted }
      return extracted
    }

    if (
      lastKnownBrowserRef.current &&
      lastKnownBrowserRef.current.conversationId === activeConversationId
    ) {
      return lastKnownBrowserRef.current.data
    }

    return null
  }, [activeRunSteps, messages, conversationInfiniteData, activeConversationId])

  const [previewManuallyClosed, setPreviewManuallyClosed] = React.useState(false)

  const isAgentUsingScreen = React.useMemo(() => {
    if (activeRunSteps.length > 0) {
      return Boolean(activeRunSteps.find((s) => SCREEN_TOOL_NAMES.includes(s.toolName || "")))
    }
    return false
  }, [activeRunSteps])

  const activeHitlPrompt = React.useMemo(() => {
    if (!activeRunId) return null
    const pendingStep = [...activeRunSteps]
      .reverse()
      .find((s) => s.toolName === "browser_wait_for_user" && s.status === "running")
    if (!pendingStep) return null

    const input = (pendingStep.toolInput || {}) as Record<string, any>
    const instruction =
      (typeof input.instruction === "string" ? input.instruction : null) ||
      (typeof input.message === "string" ? input.message : null) ||
      "Please complete the action in the browser."

    return { runId: activeRunId, instruction }
  }, [activeRunId, activeRunSteps])

