"use client";

import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { getApiBaseUrl, getAuthHeaders } from "@/lib/api";
import { runKeys } from "../queries";
import type { RunRecord } from "../types";

export interface RunsStreamEvent {
  type: "run_created" | "run_status" | "ping" | "ready";
  run?: RunRecord;
  runId?: string;
  status?: string;
  error?: string;
  output?: any;
  conversationId?: string | null;
  seq?: number;
}

interface UseRunsStreamOptions {
  agentId?: string | null;
  enabled?: boolean;
  onRunCreated?: (run: RunRecord) => void;
  onRunStatus?: (event: RunsStreamEvent) => void;
}

export function useRunsStream({
  agentId,
  enabled = true,
  onRunCreated,
  onRunStatus,
}: UseRunsStreamOptions) {
  const queryClient = useQueryClient();

  const onRunCreatedRef = React.useRef(onRunCreated);
  onRunCreatedRef.current = onRunCreated;
  const onRunStatusRef = React.useRef(onRunStatus);
  onRunStatusRef.current = onRunStatus;

  React.useEffect(() => {
    if (!enabled) return;

    const abortController = new AbortController();
    let reconnectTimer: any = null;

    const connect = async () => {
      try {
        const queryParam = agentId ? `?agentId=${encodeURIComponent(agentId)}` : "";
        const res = await fetch(`${getApiBaseUrl()}/api/runs/stream${queryParam}`, {
          method: "GET",
          headers: { Accept: "text/event-stream", ...getAuthHeaders() },
          credentials: "include",
          signal: abortController.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`Failed to connect to runs stream: ${res.statusText}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let lastSeenSeq = -1;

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

