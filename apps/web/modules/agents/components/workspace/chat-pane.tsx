"use client"

import {
  ResizableHandle,
  ResizablePanelGroup,
} from "@kairobot/ui/components/resizable"
import * as React from "react"
import type { ParsedArtifact } from "@/modules/artifacts/parser"
import type { ReplyTarget } from "@/modules/conversations/types"
import { useHitlResponseMutation } from "@/modules/runs/queries"
import { useLiveBrowserSession } from "./use-live-browser-session"
import { useWorkspaceChat } from "./use-workspace-chat"
import { WorkspaceChatPanel } from "./workspace-chat-panel"
import { WorkspaceDesktopPanel } from "./workspace-desktop-panel"

interface ChatPaneProps {
  agentId: string
  agentName: string
  onOpenArtifact: (artifact: ParsedArtifact) => void
  onBrowserStateChange?: (state: {
    isActive: boolean
    isOpen: boolean
    toggle: () => void
  }) => void
  headerProps?: {
    selectedAgent: any
    onOpenConfigure: () => void
    onOpenHistory: () => void
    onOpenConnections?: () => void
    onOpenSchedules?: () => void
    onOpenMemory?: () => void
  }
}

export const ChatPane = React.memo(function ChatPane({
  agentId,
  agentName,
  onOpenArtifact,
  onBrowserStateChange,
  headerProps,
}: ChatPaneProps) {
  const [replyTarget, setReplyTarget] = React.useState<ReplyTarget | null>(null)

  const {
    activeConversationId,
    execution,
    conversationInfiniteData,
    messages,
    isLoadingOlder,
    hasOlderMessages,
    fetchNextPage,
    handleToggleReaction,
    isChatLoading,
  } = useWorkspaceChat({ agentId })

  const {
    liveBrowserData,
    activeHitlPrompt,
    hasLiveBrowser,
    isLivePreviewOpen,
    toggleBrowser,
    handleClosePreview,
  } = useLiveBrowserSession({
    activeConversationId,
    activeRunId: execution.activeRun?.id,
    activeRunSteps: execution.activeRunSteps,
    messages,
    conversationInfiniteData,
    isActiveRun: execution.isActiveRun,
  })

  React.useEffect(() => {
    onBrowserStateChange?.({
      isActive: hasLiveBrowser,
      isOpen: isLivePreviewOpen,
      toggle: toggleBrowser,
    })
  }, [hasLiveBrowser, isLivePreviewOpen, toggleBrowser, onBrowserStateChange])

