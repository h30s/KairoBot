import { toast } from "@kairobot/ui/components/toast";
import type { QueryClient } from "@tanstack/react-query";
import type * as React from "react";
import { playRunAudioCue, textAsksQuestion } from "@/lib/audio-cues";
import { runKeys } from "@/modules/runs/queries";
import { scheduleKeys } from "@/modules/schedules/queries";
import { agentKeys } from "../queries";
import type { Agent } from "../types";

export interface WorkspaceEventContext {
  eventType: string;
  data: any;
  queryClient: QueryClient;
  scheduledRunNames: Map<string, string>;
  setActiveAgentStatuses: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  navigateToAgent: (agentId: string) => void;
}

function getAgentName(queryClient: QueryClient, agentId: string): string {
  const agentsList = queryClient.getQueryData<Agent[]>(agentKeys.all) ?? [];
  return agentsList.find((ag) => ag.id === agentId)?.name || "Agent";
}

function updateAgentLastMessage(
  queryClient: QueryClient,
  agentId: string,
  lastMessage: string,
) {
  queryClient.setQueryData<Agent[]>(agentKeys.all, (old) => {
    if (!old) return old;
    return old.map((ag) => (ag.id === agentId ? { ...ag, lastMessage } : ag));
  });
}

export function handleWorkspaceStreamEvent(ctx: WorkspaceEventContext) {
  const {
    eventType,
    data,
    queryClient,
    scheduledRunNames,
    setActiveAgentStatuses,
    navigateToAgent,
  } = ctx;

  const agentId = data.agentId || data.run?.agentId;
  if (!agentId) return;

  const status = data.status || data.run?.status;

  if (eventType === "run_created" || data.type === "run_created") {
    setActiveAgentStatuses((prev) => ({ ...prev, [agentId]: "running" }));
    const runInput = data.run?.input;
    const prompt =
      typeof runInput === "string"
        ? runInput
        : runInput?.text || runInput?.prompt;
    if (prompt) updateAgentLastMessage(queryClient, agentId, prompt);
    return;
  }

  if (eventType === "run_status" || data.type === "run_status") {
    if (status === "running") {
      setActiveAgentStatuses((prev) => ({ ...prev, [agentId]: "running" }));
      return;
    }

    if (
      status !== "completed" &&
      status !== "failed" &&
      status !== "cancelled"
    ) {
      return;
    }

    setActiveAgentStatuses((prev) => {
      const next = { ...prev };
      delete next[agentId];
      return next;
    });

