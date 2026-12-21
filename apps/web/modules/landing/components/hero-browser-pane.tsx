"use client";

import { cn } from "@kairobot/ui/lib/utils";
import Image from "next/image";
import * as React from "react";
import { EXTRACTED_STORIES } from "../data";

export function HeroBrowserPane() {
  const [mode, setMode] = React.useState<"live" | "hitl">("live");
  const [resumed, setResumed] = React.useState(false);

  return (
    <div className="mt-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-[8px] border border-line bg-inset/80 p-0.5">
          <button
            type="button"
            onClick={() => setMode("live")}
            className={cn(
              "rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors",
              mode === "live"
                ? "bg-control text-ink shadow-[var(--shadow-xs)]"
                : "text-ink-tertiary hover:text-ink-secondary",
            )}
          >
            Browser capture
          </button>
          <button
            type="button"
            onClick={() => setMode("hitl")}
            className={cn(
              "rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors",
              mode === "hitl"
                ? "bg-control text-ink shadow-[var(--shadow-xs)]"
                : "text-ink-tertiary hover:text-ink-secondary",
            )}
          >
            2FA takeover
          </button>
        </div>

        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10.5px] font-medium",
            mode === "hitl" && !resumed
              ? "bg-warning/15 text-warning"
              : "bg-success/15 text-success",
          )}
        >
          {mode === "hitl" && !resumed ? "Paused in Redis" : "Session live"}
        </span>
      </div>

      {mode === "live" ? (
        <div className="space-y-2.5">
          <div className="overflow-hidden rounded-[10px] border border-line bg-inset">
            <Image
              src="/showcase/hn-browser-crop.png"
              alt="Daytona cloud Chromium showing Hacker News"
              width={616}
              height={363}
              priority
              className="aspect-[616/363] w-full object-cover"
            />
          </div>
          <div className="space-y-1">
            <p className="text-[11.5px] font-medium text-ink">
              Top 5 stories extracted
            </p>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {EXTRACTED_STORIES.slice(0, 4).map((story) => (
                <div
                  key={story.rank}
                  className="flex items-baseline justify-between gap-2 rounded-[8px] border border-line bg-panel/70 px-2.5 py-1.5"
                >
                  <span className="truncate text-[11px] text-ink-secondary">
                    {story.rank}. {story.title}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-ink-dim">
                    {story.domain}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-[10px] border border-line bg-panel/80 p-4">
          <div className="space-y-1">
            <p className="text-[12px] font-semibold text-ink">
              {resumed
                ? "Verification cleared"
                : "Human takeover requested by browser_wait_for_user"}
            </p>
            <p className="text-[12px] leading-[18px] text-ink-tertiary">
              {resumed
                ? "Redis lock released. The browser session resumed and finished extracting the report."
                : "The Daytona sandbox remains open so you can finish 2FA or SSO login directly before handing control back."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResumed((prev) => !prev)}
            className={cn(
              "h-8 rounded-full px-3.5 text-[12px] font-medium transition-colors",
              resumed
                ? "border border-line bg-control text-ink hover:bg-raised-hover"
                : "bg-action text-action-foreground hover:bg-action/90",
            )}
          >
            {resumed ? "Reset pause demo" : "Resume agent run"}
          </button>
        </div>
      )}
    </div>
  );
}
