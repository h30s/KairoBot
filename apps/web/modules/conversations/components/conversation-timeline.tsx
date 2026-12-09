"use client";

import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@kairobot/ui/components/message-scroller";
import { Spinner } from "@kairobot/ui/components/spinner";
import * as React from "react";
import { ChevronDown } from "reicon-react";
import { formatDividerTimestamp } from "@/lib/agent-colors";
import type { ParsedArtifact } from "@/modules/artifacts/parser";
import type { RunRecord, StepItem } from "@/modules/runs/types";
import { useConversationScroll } from "../hooks/use-conversation-scroll";
import type { MessageItem, ReplyTarget } from "../types";
import { ConversationLiveStatus } from "./conversation-live-status";
import { ConversationMessageItem } from "./conversation-message-item";
import { ConversationTimelineEmpty } from "./conversation-timeline-empty";
import { ConversationTimelineError } from "./conversation-timeline-error";
import { ConversationTimelineLoadOlder } from "./conversation-timeline-load-older";

interface ConversationTimelineProps {
  messages: MessageItem[];
  activeRun: RunRecord | null;
  activeRunSteps: StepItem[];
  onCancelRun?: () => void;
  isCancelling?: boolean;
  agentName: string;
  isOptimisticRunning?: boolean;
  isLoading?: boolean;
  onOpenArtifact?: (artifact: ParsedArtifact) => void;
  hasOlderMessages?: boolean;
  isLoadingOlder?: boolean;
  onLoadOlderMessages?: () => void;
  executionError?: string | null;
  onDismissError?: () => void;
  onReply?: (target: ReplyTarget) => void;
  onReact?: (messageId: string, emoji: string) => void;
  streamingText?: string | null;
  onStarterPrompt?: (prompt: string) => void;
}

export function ConversationTimeline({
  messages,
  activeRun,
  activeRunSteps,
  agentName,
  isOptimisticRunning = false,
  isLoading = false,
  onOpenArtifact,
  hasOlderMessages = false,
  isLoadingOlder = false,
  onLoadOlderMessages,
  executionError,
  onDismissError,
  onReply,
  onReact,
  streamingText,
  onStarterPrompt,
}: ConversationTimelineProps) {
  const isCurrentRunAlreadyRendered = React.useMemo(() => {
    if (!activeRun || !messages || messages.length === 0) return false;
    const outputText =
      activeRun.output &&
      typeof activeRun.output === "object" &&
      "text" in activeRun.output &&
      typeof (activeRun.output as { text: unknown }).text === "string"
        ? (activeRun.output as { text: string }).text.trim()
        : null;

    return messages.some((m) => {
      if (m.role !== "assistant") return false;
      if (
        activeRun.id &&
        (m.id === `run-asst-${activeRun.id}` ||
          m.id === `opt-assistant-${activeRun.id}` ||
          m.id.includes(activeRun.id))
      ) {
        return true;
      }
      if (outputText) {
        const text =
          typeof m.content === "string"
            ? m.content
            : (m.content as any)?.text || "";
        if (text.trim() === outputText) return true;
      }
      return false;
    });
  }, [messages, activeRun]);

  const isActiveRunOngoing =
    isOptimisticRunning ||
    activeRun?.status === "queued" ||
    activeRun?.status === "running";

  const streamingCreatedAtRef = React.useRef(new Date());
  const prevActiveRunIdRef = React.useRef<string | null>(null);
  if (activeRun?.id && activeRun.id !== prevActiveRunIdRef.current) {
    prevActiveRunIdRef.current = activeRun.id;
    streamingCreatedAtRef.current = new Date();
  }

  const displayMessages = React.useMemo(() => {
    if (
      !isActiveRunOngoing ||
      !activeRun?.id ||
      isCurrentRunAlreadyRendered ||
      !streamingText?.trim()
    ) {
      return messages;
    }

    const streamingMsg: MessageItem = {
      id: `run-asst-${activeRun.id}`,
      conversationId: activeRun.conversationId || "current",
      role: "assistant",
      content: { text: streamingText },
      createdAt: streamingCreatedAtRef.current,
    };

    return [...messages, streamingMsg];
  }, [
    messages,
    isActiveRunOngoing,
    activeRun,
    isCurrentRunAlreadyRendered,
    streamingText,
  ]);

