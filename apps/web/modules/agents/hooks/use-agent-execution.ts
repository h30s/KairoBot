"use client";

import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import {
  useCancelRunMutation,
  useRunsQuery,
  useTriggerAgentRunMutation,
} from "@/modules/runs/queries";
import type { RunRecord } from "@/modules/runs/types";
import {
  type UseAgentExecutionOptions,
  createOptimisticMessage,
} from "./use-agent-execution-helpers";
import { useAgentExecutionState } from "./use-agent-execution-state";
import { useAgentExecutionStream } from "./use-agent-execution-stream";
import { useAgentExecutionSync } from "./use-agent-execution-sync";

export type { UseAgentExecutionOptions };

export function useAgentExecution({
  agentId,
  activeConversationId,
  onConversationCreated,
}: UseAgentExecutionOptions) {
  const queryClient = useQueryClient();

  const {
    activeRunId,
    setActiveRunId,
    lastTerminalRun,
    setLastTerminalRun,
    isOptimisticRunning,
    setIsOptimisticRunning,
    optimisticMessages,
    setOptimisticMessages,
    executionError,
    setExecutionError,
    dismissedRunIds,
  } = useAgentExecutionState(agentId, activeConversationId);

  const { data: runs = [] } = useRunsQuery(agentId, {
    enabled: Boolean(agentId) && !activeRunId && !isOptimisticRunning,
    refetchInterval: false,
  });

  const {
    streamingText,
    streamingSteps,
    isStreaming,
    status: streamStatus,
    resetStream,
  } = useAgentExecutionStream({
    activeRunId,
    agentId,
    activeConversationId,
    queryClient,
    dismissedRunIds,
    setActiveRunId,
    setLastTerminalRun,
    setIsOptimisticRunning,
    setExecutionError,
  });

  useAgentExecutionSync({
    agentId,
    activeConversationId,
    activeRunId,
    lastTerminalRun,
    streamingText: streamingText || "",
    dismissedRunIds,
    runs,
    queryClient,
    onConversationCreated,
    setActiveRunId,
    setLastTerminalRun,
    setIsOptimisticRunning,
  });

  const activeRunStatus = streamStatus;

  const triggerRunMutation = useTriggerAgentRunMutation(
    agentId,
    activeConversationId,
  );
  const cancelRunMutation = useCancelRunMutation(agentId);

  const clearExecutionError = React.useCallback(() => {
    setExecutionError(null);
  }, [setExecutionError]);

  const sendPrompt = React.useCallback(
    (
      prompt: string,
      images?: string[],
      attachments?: Array<{
        url: string;
        path: string;
        name: string;
        mimeType: string;
        sizeBytes?: number;
      }>,
    ) => {
      if (!agentId) return;

      resetStream();
      setIsOptimisticRunning(true);
      setLastTerminalRun(null);
      setExecutionError(null);

