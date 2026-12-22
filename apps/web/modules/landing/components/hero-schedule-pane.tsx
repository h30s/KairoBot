"use client";

import { cn } from "@kairobot/ui/lib/utils";
import * as React from "react";
import { DEMO_ROUTINES } from "../data";

export function HeroSchedulePane() {
  const [enabledMap, setEnabledMap] = React.useState<Record<string, boolean>>(
    () =>
      Object.fromEntries(
        DEMO_ROUTINES.map((item) => [item.id, item.defaultEnabled]),
      ),
  );

  const toggle = (id: string) => {
    setEnabledMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mt-3 space-y-1.5">
      {DEMO_ROUTINES.map((routine) => {
        const isOn = Boolean(enabledMap[routine.id]);
        return (
          <div
            key={routine.id}
            className="flex items-center justify-between gap-3 rounded-[10px] border border-line bg-panel/75 px-3 py-2"
          >
            <div className="flex min-w-0 items-start gap-2.5">
              <span
                className={cn(
                  "mt-1.5 size-2 shrink-0 rounded-full",
                  isOn ? "bg-success" : "bg-ink-dim/40",
                )}
              />
              <div className="min-w-0">
                <p className="truncate text-[12px] font-medium text-ink">
                  {routine.name}
                </p>
                <p className="truncate text-[11px] text-ink-tertiary">
                  {routine.readable}, {routine.owner}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isOn}
              aria-label={`Toggle ${routine.name}`}
              onClick={() => toggle(routine.id)}
              className={cn(
                "relative h-5 w-9 shrink-0 rounded-full border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isOn ? "border-success/40 bg-success" : "border-line bg-inset",
              )}
            >
              <span
                className={cn(
                  "block size-3.5 rounded-full bg-control shadow-[var(--shadow-xs)] transition-transform duration-150",
                  isOn ? "translate-x-[18px]" : "translate-x-[2px]",
                )}
              />
            </button>
          </div>
        );
      })}
    </div>
  );
}
