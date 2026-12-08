"use client";

import { Spinner } from "@kairobot/ui/components/spinner";
import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import { IconAlertCircle } from "@tabler/icons-react";
import { getAgentColor } from "@/lib/agent-colors";
import { formatToolStepLabel } from "@/modules/runs/tool-label";
import type { RunRecord, StepItem } from "@/modules/runs/types";

interface ConversationLiveStatusProps {
  agentName: string;
  activeRun: RunRecord | null;
  activeRunSteps: StepItem[];
  isActiveRunOngoing: boolean;
}

export function ConversationLiveStatus({
  agentName,
  activeRun,
  activeRunSteps,
  isActiveRunOngoing,
}: ConversationLiveStatusProps) {
  const agentColor = getAgentColor(agentName || "agent");

  if (isActiveRunOngoing) {
    const latestToolStep = [...activeRunSteps]
      .reverse()
      .find((s) => s.type === "tool" || Boolean(s.toolName));

    const latestToolLabel = latestToolStep
      ? formatToolStepLabel(
          latestToolStep.toolName,
          latestToolStep.status,
          latestToolStep.toolInput,
          latestToolStep.toolOutput,
        ).label
      : null;

    const isLatestToolRunning = latestToolStep?.status === "running";

    return (
      <div className="grid w-full grid-cols-[36px_minmax(0,1fr)] gap-x-2.5 gap-y-1">
        <div className="col-start-2 row-start-1 px-3">
          <span
            className="text-[13px] leading-[18px] font-medium"
            style={{ color: agentColor }}
          >
            {agentName}
          </span>
        </div>

        <div className="col-start-1 row-start-2 flex items-end justify-center pb-0.5">
          <Blobatar
            name={agentName}
            className="size-8! rounded-[10px]!"
            blobatar={{ animate: "always" }}
          />
        </div>

        <div className="col-start-2 row-start-2 flex min-w-0 items-center">
          <div className="inline-flex min-h-10 items-center gap-2 rounded-[20px] border border-line bg-bubble-agent px-4 py-2 text-[13px] text-ink-secondary">
            {latestToolLabel && isLatestToolRunning ? (
              <>
                <Spinner className="size-3.5 shrink-0" />
                <span className="truncate">{latestToolLabel}</span>
              </>
            ) : (
              <span className="flex items-center gap-1 py-0.5">
                <span className="animate-bounce-pulse size-1.5 rounded-full bg-ink-tertiary [animation-delay:-0.3s]" />
                <span className="animate-bounce-pulse size-1.5 rounded-full bg-ink-tertiary [animation-delay:-0.15s]" />
                <span className="animate-bounce-pulse size-1.5 rounded-full bg-ink-tertiary" />
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (
    activeRun &&
    (activeRun.status === "failed" || activeRun.status === "cancelled")
  ) {
    return (
      <div className="grid w-full grid-cols-[36px_minmax(0,1fr)] gap-x-2.5 gap-y-1">
        <div className="col-start-2 row-start-1 px-3">
          <span
            className="text-[13px] leading-[18px] font-medium"
            style={{ color: agentColor }}
          >
            {agentName}
          </span>
        </div>

        <div className="col-start-1 row-start-2 flex items-end justify-center pb-0.5">
          <Blobatar name={agentName} className="size-8! rounded-[10px]!" />
        </div>

        <div className="col-start-2 row-start-2 min-w-0">
          <div className="inline-flex max-w-[min(42rem,100%)] items-start gap-2 rounded-[20px] border border-danger/30 bg-danger/10 px-4 py-2.5 text-[13px] leading-[19px] text-danger">
            <IconAlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>
              {activeRun.status === "failed" && activeRun.error
                ? activeRun.error
                : `Run ${activeRun.status}`}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
