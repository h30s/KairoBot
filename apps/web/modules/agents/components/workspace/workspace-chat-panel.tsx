"use client"

import { ResizablePanel } from "@kairobot/ui/components/resizable"
import * as React from "react"
import { AsciiKairoBotMark } from "@/components/shared/ascii-kairobot-mark"
import { AgentHeader } from "@/modules/agents/components/agent-header"
import type { ParsedArtifact } from "@/modules/artifacts/parser"
import { AsciiChatBackground } from "@/modules/conversations/components/ascii-chat-background"
import { ConversationTimeline } from "@/modules/conversations/components/conversation-timeline"
import { InputComposer } from "@/modules/conversations/components/input-composer"
import type { MessageItem, ReplyTarget } from "@/modules/conversations/types"
import type { RunRecord, StepItem } from "@/modules/runs/types"

const MemoHeader = React.memo(AgentHeader)
const MemoTimeline = React.memo(ConversationTimeline)
const MemoComposer = React.memo(InputComposer)

interface WorkspaceChatPanelProps {
  isLivePreviewOpen: boolean
  headerProps?: {
    selectedAgent: any
    onOpenConfigure: () => void
    onOpenHistory: () => void
    onOpenConnections?: () => void
    onOpenSchedules?: () => void
    onOpenMemory?: () => void
  }
  hasLiveBrowser: boolean
  toggleBrowser: () => void
  messages: MessageItem[]
  activeRun: RunRecord | null
  activeRunSteps: StepItem[]
  cancelActiveRun: () => void
  isCancelling: boolean
  agentName: string
  isOptimisticRunning: boolean
  isChatLoading: boolean
  onOpenArtifact: (artifact: ParsedArtifact) => void
  hasOlderMessages: boolean
  isLoadingOlder: boolean
  fetchNextPage: () => void
  executionError: string | null
  clearExecutionError: () => void
  replyTarget: ReplyTarget | null
  setReplyTarget: (target: ReplyTarget | null) => void
  handleToggleReaction: (messageId: string, emoji: string) => void
  streamingText: string | null
  sendPrompt: (prompt: string, images?: string[], attachments?: any[]) => void
  isSubmitting: boolean
  isActiveRun: boolean
  placeholder: string
}

export function WorkspaceChatPanel({
  isLivePreviewOpen,
  headerProps,
  hasLiveBrowser,
  toggleBrowser,
  messages,
  activeRun,
  activeRunSteps,
  cancelActiveRun,
  isCancelling,
  agentName,
  isOptimisticRunning,
  isChatLoading,
  onOpenArtifact,
  hasOlderMessages,
  isLoadingOlder,
  fetchNextPage,
  executionError,
  clearExecutionError,
  replyTarget,
  setReplyTarget,
