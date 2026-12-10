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

  const { topSentinelRef, viewportRef, handleScroll } = useConversationScroll({
    messages: displayMessages,
    isLoading,
    hasOlderMessages,
    isLoadingOlder,
    onLoadOlderMessages,
  });

  return (
    <MessageScrollerProvider defaultScrollPosition="end" autoScroll>
      <MessageScroller className="flex-1">
        <MessageScrollerViewport
          ref={viewportRef}
          onScroll={handleScroll}
          className="border-none outline-none"
        >
          <MessageScrollerContent className="w-full space-y-0 py-0">
            <div
              ref={topSentinelRef}
              className="pointer-events-none h-1 w-full"
            />

            <div className="mx-auto w-full max-w-[52rem] px-5">
              <ConversationTimelineLoadOlder
                hasOlderMessages={hasOlderMessages}
                isLoadingOlder={isLoadingOlder}
                onLoadOlderMessages={onLoadOlderMessages}
              />
            </div>

            {isLoading ? (
              <div className="space-y-6 py-30">
                <Spinner className="mx-auto size-6" />
              </div>
            ) : displayMessages.length === 0 &&
              !activeRun &&
              !executionError ? (
              <ConversationTimelineEmpty
                agentName={agentName}
                onPickPrompt={onStarterPrompt}
              />
            ) : null}

            {!isLoading &&
              displayMessages.map((msg, idx) => {
                const prev = idx > 0 ? displayMessages[idx - 1] : null;
                const msgTime = msg.createdAt
                  ? new Date(msg.createdAt).getTime()
                  : null;
                const prevTime = prev?.createdAt
                  ? new Date(prev.createdAt).getTime()
                  : null;
                const showDivider =
                  msgTime !== null &&
                  (prevTime === null || msgTime - prevTime > 20 * 60 * 1000);

                return (
                  <MessageScrollerItem
                    key={msg.id}
                    id={`message-${msg.id}`}
                    data-message-id={msg.id}
                    messageId={msg.id}
                  >
                    {showDivider && msg.createdAt && (
                      <div className="flex justify-center px-5 pt-4 pb-2">
                        <span className="text-[12px] leading-4 text-ink-tertiary tabular-nums">
                          {formatDividerTimestamp(msg.createdAt)}
                        </span>
                      </div>
                    )}
                    <ConversationMessageItem
                      message={msg}
                      agentName={agentName}
                      onOpenArtifact={onOpenArtifact}
                      onReply={onReply}
                      onReact={onReact}
                    />
                  </MessageScrollerItem>
                );
              })}

            {!isLoading &&
            isActiveRunOngoing &&
            !isCurrentRunAlreadyRendered ? (
              <MessageScrollerItem
                key={`live-status-${activeRun?.id || "current"}`}
                id={`live-status-${activeRun?.id || "current"}`}
              >
                <div className="mx-auto w-full max-w-[52rem] px-5 py-2">
                  <ConversationLiveStatus
                    agentName={agentName}
                    activeRun={activeRun}
                    activeRunSteps={activeRunSteps}
                    isActiveRunOngoing={true}
                  />
                </div>
              </MessageScrollerItem>
            ) : null}

            {!isActiveRunOngoing &&
              activeRun &&
              (activeRun.status === "failed" ||
                activeRun.status === "cancelled") && (
                <MessageScrollerItem key={`terminal-${activeRun.id}`}>
                  <div className="mx-auto w-full max-w-[52rem] px-5 py-2">
                    <ConversationLiveStatus
                      agentName={agentName}
                      activeRun={activeRun}
                      activeRunSteps={[]}
                      isActiveRunOngoing={false}
                    />
                  </div>
                </MessageScrollerItem>
              )}

            {executionError && !activeRun?.error && (
              <MessageScrollerItem key="execution-error">
                <div className="mx-auto w-full max-w-[52rem] px-5 py-2">
                  <ConversationTimelineError
                    error={executionError}
                    onDismiss={onDismissError}
                  />
                </div>
              </MessageScrollerItem>
            )}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton className="rounded-full border border-line bg-menu! text-ink">
          {activeRun?.status === "running" ? (
            <div className="flex items-center gap-1 py-0">
              <div className="animate-bounce-pulse size-1 rounded-full bg-foreground delay-75" />
              <div className="animate-bounce-pulse size-1 rounded-full bg-foreground delay-150" />
              <div className="animate-bounce-pulse size-1 rounded-full bg-foreground delay-200" />
            </div>
          ) : (
            <ChevronDown />
          )}
        </MessageScrollerButton>
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
