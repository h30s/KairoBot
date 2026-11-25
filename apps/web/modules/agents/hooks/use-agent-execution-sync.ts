"use client";

import type { QueryClient } from "@tanstack/react-query";
import * as React from "react";
import { playRunAudioCue } from "@/lib/audio-cues";
import type { RunRecord } from "@/modules/runs/types";
import { useAgentStream } from "./use-agent-stream";
import { createTerminalRunRecord } from "./use-agent-execution-helpers";

interface UseAgentExecutionSyncOptions {
  agentId: string | null;
  activeConversationId: string | null;
  activeRunId: string | null;
  lastTerminalRun: RunRecord | null;
  streamingText: string;
  dismissedRunIds: React.MutableRefObject<Set<string>>;
  runs: RunRecord[];
  queryClient: QueryClient;
  onConversationCreated?: (id: string) => void;
  setActiveRunId: (id: string | null) => void;
  setLastTerminalRun: (run: RunRecord | null) => void;
  setIsOptimisticRunning: (running: boolean) => void;
}

export function useAgentExecutionSync({
  agentId,
  activeConversationId,
  activeRunId,
  lastTerminalRun,
  streamingText,
  dismissedRunIds,
  runs,
  queryClient,
  onConversationCreated,
  setActiveRunId,
  setLastTerminalRun,
  setIsOptimisticRunning,
}: UseAgentExecutionSyncOptions) {
  useAgentStream({
    agentId,
    onScheduleFired: (ev) => {
      if (ev.runId) {
        if (ev.conversationId) {
          if (!activeConversationId) {
            onConversationCreated?.(ev.conversationId);
            setActiveRunId(ev.runId);
          } else if (activeConversationId === ev.conversationId) {
            setActiveRunId(ev.runId);
          }
        } else {
          setActiveRunId(ev.runId);
        }
      }
    },
    onRunStatus: (ev) => {
      if (
        ev.runId &&
        ev.status === "running" &&
        !activeRunId &&
        !dismissedRunIds.current.has(ev.runId)
      ) {
        if (
          !ev.conversationId ||
          !activeConversationId ||
          ev.conversationId === activeConversationId
        ) {
          setActiveRunId(ev.runId);
        }
      }
      if (ev.status === "completed" || ev.status === "failed") {
        if (ev.status === "failed") {
          playRunAudioCue(ev.runId, "error");
        }
        if (ev.runId) {
          dismissedRunIds.current.add(ev.runId);
        }
        if (ev.runId && (activeRunId === ev.runId || !lastTerminalRun)) {
