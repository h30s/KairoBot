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

    const outputText =
      typeof data.output === "string"
        ? data.output
        : data.output?.text || data.output?.message;
    const targetRunId = data.runId || data.run?.id;
    const agentName = getAgentName(queryClient, agentId);
    const scheduledName = targetRunId
      ? scheduledRunNames.get(targetRunId)
      : undefined;

    if (status === "failed") {
      playRunAudioCue(targetRunId, "error");
      const fullError =
        typeof data.error === "string"
          ? data.error
          : "Check run details for more info.";
      toast.add({
        title: `${agentName} · Run failed`,
        description: fullError.slice(0, 72),
        type: "error",
        timeout: 8000,
        data: {
          agentLabel: agentName,
          details: fullError.slice(0, 220),
          onOpen: () => navigateToAgent(agentId),
        },
      });
    } else if (status === "completed") {
      if (textAsksQuestion(outputText)) {
        playRunAudioCue(targetRunId, "attention");
      }
      if (scheduledName) {
        scheduledRunNames.delete(targetRunId);
        const cleanOutput = outputText
          ? outputText.replace(/[#>*_`]/g, "").replace(/\s+/g, " ").trim()
          : "";
        toast.add({
          title: `${scheduledName} · Ready`,
          description: cleanOutput
            ? cleanOutput.slice(0, 68)
            : `New reply from ${agentName}`,
          type: "success",
          timeout: 7000,
          data: {
            agentLabel: `Agent: ${agentName}`,
            details: cleanOutput ? cleanOutput.slice(0, 220) : undefined,
            onOpen: () => navigateToAgent(agentId),
          },
        });
      }
    }

    if (outputText) {
      updateAgentLastMessage(queryClient, agentId, outputText);
    } else {
      queryClient.invalidateQueries({ queryKey: agentKeys.all });
    }
    return;
  }

  if (eventType === "schedule_fired" || data.type === "schedule_fired") {
    setActiveAgentStatuses((prev) => ({ ...prev, [agentId]: "running" }));
    const title = data.name || "Scheduled task";
    const agentName = getAgentName(queryClient, agentId);
    if (data.runId) scheduledRunNames.set(data.runId, title);
    const promptDetail =
      typeof data.prompt === "string"
        ? data.prompt.replace(/\s+/g, " ").trim().slice(0, 200)
        : undefined;
    toast.add({
      title,
      description: "Started · running in background",
      type: "info",
      timeout: 6000,
      data: {
        agentLabel: `Agent: ${agentName}`,
        details: promptDetail,
        onOpen: () => navigateToAgent(agentId),
      },
    });
    queryClient.invalidateQueries({ queryKey: scheduleKeys.all });
    queryClient.invalidateQueries({ queryKey: scheduleKeys.byAgent(agentId) });
    queryClient.invalidateQueries({ queryKey: runKeys.byAgent(agentId) });
  }
}
