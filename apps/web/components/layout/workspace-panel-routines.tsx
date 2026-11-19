"use client";

import Link from "next/link";
import { ArrowRight, Plug2, Sparkle } from "reicon-react";
import { formatCronReadable } from "@/modules/schedules/components/cron-format";
import type { ScheduleItem } from "@/modules/schedules/types";
import { ClockOutlineIcon } from "./workspace-panel-icons";

interface WorkspacePanelRoutinesProps {
  activeSchedules: ScheduleItem[];
  agentNameMap: Map<string, string>;
  onOpenSchedules?: () => void;
}

export function WorkspacePanelRoutines({
  activeSchedules,
  agentNameMap,
  onOpenSchedules,
}: WorkspacePanelRoutinesProps) {
  return (
    <div>
      <div className="flex items-center justify-between px-2 pb-1.5">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-secondary">
          Routines
          {activeSchedules.length > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-success/15 px-1 text-[10px] font-medium text-success tabular-nums">
              {activeSchedules.length}
            </span>
          )}
        </span>
        {onOpenSchedules && (
          <button
            type="button"
            onClick={onOpenSchedules}
            className="text-[11px] text-ink-tertiary transition-colors hover:text-ink"
          >
            View all
          </button>
        )}
      </div>

      {activeSchedules.length > 0 ? (
        <div className="flex flex-col gap-1 px-0.5">
          {activeSchedules.slice(0, 3).map((sched) => {
            const readable =
              formatCronReadable(sched.cronExpression) || sched.cronExpression;
            const owner = agentNameMap.get(sched.agentId) || "Agent";
            return (
              <Link
                key={sched.id}
                href={`/agent/${sched.agentId}`}
                className="flex items-start gap-2.5 rounded-[12px] bg-control/60 px-2.5 py-2 transition-colors hover:bg-raised"
              >
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-success shadow-[0_0_6px_rgba(49,207,118,0.65)]" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] leading-[17px] font-medium text-ink">
                    {sched.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-ink-tertiary">
                    {readable} · {owner}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpenSchedules}
          className="flex w-full items-center gap-2 rounded-[12px] bg-control/45 px-2.5 py-2 text-left text-[12px] text-ink-tertiary transition-colors hover:bg-control hover:text-ink-secondary"
        >
          <ClockOutlineIcon />
          <span>No active routines</span>
        </button>
      )}
    </div>
  );
}

