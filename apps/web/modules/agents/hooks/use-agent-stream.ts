"use client";

import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { getApiBaseUrl, getAuthHeaders } from "@/lib/api";
import {
  type AgentStreamEvent,
  handleAgentStreamEvent,
} from "./agent-stream-dispatcher";

export type { AgentStreamEvent };

interface UseAgentStreamOptions {
  agentId: string | null;
  enabled?: boolean;
  onScheduleFired?: (event: AgentStreamEvent) => void;
  onRunCreated?: (event: AgentStreamEvent) => void;
  onRunStatus?: (event: AgentStreamEvent) => void;
}

export function useAgentStream({
  agentId,
  enabled = true,
  onScheduleFired,
  onRunCreated,
  onRunStatus,
}: UseAgentStreamOptions) {
  const queryClient = useQueryClient();

  const onScheduleFiredRef = React.useRef(onScheduleFired);
  onScheduleFiredRef.current = onScheduleFired;
  const onRunCreatedRef = React.useRef(onRunCreated);
  onRunCreatedRef.current = onRunCreated;
  const onRunStatusRef = React.useRef(onRunStatus);
  onRunStatusRef.current = onRunStatus;

  React.useEffect(() => {
    if (!agentId || !enabled) return;

    const abortController = new AbortController();
    let reconnectTimer: any = null;
    let retryCount = 0;

    const connect = async () => {
      try {
        const res = await fetch(`${getApiBaseUrl()}/api/agents/${agentId}/stream`, {
          method: "GET",
          headers: { Accept: "text/event-stream", ...getAuthHeaders() },
          credentials: "include",
          signal: abortController.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(
            `Failed to connect to agent stream: ${res.statusText}`,
          );
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let lastSeenSeq = -1;

        retryCount = 0;

        while (!abortController.signal.aborted) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          buffer = buffer.replace(/\r\n/g, "\n");
          const messages = buffer.split("\n\n");
          buffer = messages.pop() ?? "";

          for (const rawMessage of messages) {
            if (!rawMessage.trim()) continue;

            let eventType = "message";
            const dataLines: string[] = [];

