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

interface WorkspacePanelHubProps {
  connectedAppsCount: number;
  activeSchedulesCount: number;
  setupReadyCount: number | null;
  onOpenConnections?: () => void;
  onOpenSchedules?: () => void;
  onOpenSetupGuide?: () => void;
}

export function WorkspacePanelHub({
  connectedAppsCount,
  activeSchedulesCount,
  setupReadyCount,
  onOpenConnections,
  onOpenSchedules,
  onOpenSetupGuide,
}: WorkspacePanelHubProps) {
  return (
    <div className="shrink-0 border-t border-line p-2.5">
      <div className="space-y-2 rounded-[14px] bg-control p-2">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onOpenConnections}
            className="flex items-center gap-2 rounded-[10px] bg-panel/70 px-2.5 py-2 text-left transition-colors hover:bg-raised"
          >
            <Plug2 className="size-3.5 shrink-0 text-ink-tertiary" />
            <span className="min-w-0">
              <span className="block text-[11.5px] leading-tight font-medium text-ink tabular-nums">
                {connectedAppsCount}
              </span>
              <span className="block truncate text-[10px] text-ink-tertiary">
                Apps
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSchedules}
            className="flex items-center gap-2 rounded-[10px] bg-panel/70 px-2.5 py-2 text-left transition-colors hover:bg-raised"
          >
            <ClockOutlineIcon />
            <span className="min-w-0">
              <span className="block text-[11.5px] leading-tight font-medium text-ink tabular-nums">
                {activeSchedulesCount}
              </span>
              <span className="block truncate text-[10px] text-ink-tertiary">
                Routines
              </span>
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSetupGuide}
          className="flex w-full items-center justify-between gap-2 rounded-[10px] bg-panel/70 px-2.5 py-1.5 text-left transition-colors hover:bg-raised"
        >
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <Sparkle className="size-3.5 shrink-0 text-ink-tertiary" />
            <span className="truncate text-[11.5px] font-medium text-ink-secondary">
              Setup guide
            </span>
          </span>
          {setupReadyCount !== null ? (
            <span className="shrink-0 text-[11px] font-medium text-ink-tertiary tabular-nums">
              {setupReadyCount}/3
            </span>
          ) : (
            <ArrowRight className="size-3 shrink-0 text-ink-tertiary" />
          )}
        </button>
      </div>
    </div>
  );
}
