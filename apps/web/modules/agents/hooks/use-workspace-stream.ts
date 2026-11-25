"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import * as React from "react";
import { getApiBaseUrl, getAuthHeaders } from "@/lib/api";
import { handleWorkspaceStreamEvent } from "./workspace-stream-events";

export interface WorkspaceStreamEvent {
  type:
    | "run_created"
    | "run_status"
    | "schedule_fired"
    | "schedule_updated"
    | "agent_updated";
  agentId: string;
  runId?: string;
  status?: string;
  error?: string;
  output?: any;
  lastMessage?: string | null;
  conversationId?: string | null;
  run?: any;
}

interface UseWorkspaceStreamOptions {
  enabled?: boolean;
}

export function useWorkspaceStream({
  enabled = true,
}: UseWorkspaceStreamOptions = {}) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const [activeAgentStatuses, setActiveAgentStatuses] = React.useState<
    Record<string, string>
  >({});
  const scheduledRunNamesRef = React.useRef<Map<string, string>>(new Map());

  React.useEffect(() => {
    if (!enabled) return;

    const abortController = new AbortController();
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let retryCount = 0;

    const scheduleReconnect = () => {
      if (abortController.signal.aborted) return;
      const delay = Math.min(2000 * 1.5 ** retryCount, 15000);
      retryCount++;
      reconnectTimer = setTimeout(() => {
        if (!abortController.signal.aborted) void connect();
      }, delay);
    };

    const connect = async () => {
      try {
        setActiveAgentStatuses({});

        const res = await fetch(`${getApiBaseUrl()}/api/agents/stream`, {
          method: "GET",
          headers: { Accept: "text/event-stream", ...getAuthHeaders() },
          credentials: "include",
          signal: abortController.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(
            `Failed to connect to workspace stream: ${res.statusText}`,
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
          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() || "";

          for (const chunk of chunks) {
            if (!chunk.trim()) continue;
            let eventType = "message";
            let rawData = "";

            for (const line of chunk.split("\n")) {
              if (line.startsWith("event: ")) eventType = line.slice(7).trim();
              else if (line.startsWith("data: ")) rawData = line.slice(6).trim();
            }

            if (eventType === "ping" || !rawData) continue;

            try {
              const data = JSON.parse(rawData);
              if (data.seq !== undefined) {
                if (data.seq <= lastSeenSeq) continue;
                lastSeenSeq = data.seq;
              }
              handleWorkspaceStreamEvent({
                eventType,
                data,
                queryClient,
                scheduledRunNames: scheduledRunNamesRef.current,
                setActiveAgentStatuses,
                navigateToAgent: (id) => router.push(`/agent/${id}`),
              });
            } catch {}
          }
        }

        scheduleReconnect();
      } catch {
        scheduleReconnect();
      }
    };

    void connect();

    return () => {
      abortController.abort();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, [enabled, queryClient, router]);

  return { activeAgentStatuses };
}
