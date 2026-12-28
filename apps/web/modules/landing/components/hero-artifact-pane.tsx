"use client";

import { cn } from "@kairobot/ui/lib/utils";
import {
  IconCheck,
  IconCode,
  IconCopy,
  IconEye,
  IconX,
} from "@tabler/icons-react";
import * as React from "react";
import { BREWCRAFT_ITEMS } from "../data";

const FILTER_TABS = ["All", "Cold brew", "Espresso"] as const;
type FilterTab = (typeof FILTER_TABS)[number];

const ARTIFACT_SNIPPET = `<div class="menu-tabs">
  <button data-tab="All">All</button>
  <button data-tab="Cold brew">Cold brew</button>
  <button data-tab="Espresso">Espresso</button>
</div>
<section class="grid gap-2">
  {filtered.map((drink) => (
    <card name={drink.name} price={drink.price} />
  ))}
</section>`;

export function HeroArtifactPane({ onClose }: { onClose?: () => void }) {
  const [viewMode, setViewMode] = React.useState<"preview" | "code">("preview");
  const [filter, setFilter] = React.useState<FilterTab>("Cold brew");
  const [copied, setCopied] = React.useState(false);

  const visibleItems =
    filter === "All"
      ? BREWCRAFT_ITEMS
      : BREWCRAFT_ITEMS.filter((item) => item.category === filter);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="flex h-full min-h-0 flex-col border-line bg-background lg:border-l">
      <div className="flex h-[42px] shrink-0 items-center justify-between gap-2 border-b border-line bg-panel/70 px-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <div className="flex items-center rounded-[7px] border border-line bg-inset p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              aria-label="Preview artifact"
              className={cn(
                "grid size-6 place-items-center rounded-[5px] transition-colors",
                viewMode === "preview"
                  ? "bg-control text-ink shadow-[var(--shadow-xs)]"
                  : "text-ink-tertiary hover:text-ink",
              )}
            >
              <IconEye className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("code")}
              aria-label="View artifact code"
              className={cn(
                "grid size-6 place-items-center rounded-[5px] transition-colors",
                viewMode === "code"
                  ? "bg-control text-ink shadow-[var(--shadow-xs)]"
                  : "text-ink-tertiary hover:text-ink",
              )}
            >
              <IconCode className="size-3.5" />
            </button>
          </div>
          <span className="truncate text-[12px] font-medium text-ink">
            BrewCraft Mumbai
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-6 items-center gap-1 rounded-[6px] border border-line bg-control px-2 text-[11px] font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            {copied ? (
              <IconCheck className="size-3 text-success" />
            ) : (
              <IconCopy className="size-3" />
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close artifact preview"
              className="grid size-6 place-items-center rounded-[6px] text-ink-tertiary transition-colors hover:bg-ink/[0.08] hover:text-ink"
            >
              <IconX className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3.5">
        {viewMode === "code" ? (
          <pre className="flex-1 overflow-x-auto rounded-[10px] border border-line bg-inset p-3 font-mono text-[11px] leading-[18px] text-ink-secondary">
            {ARTIFACT_SNIPPET}
          </pre>
        ) : (
          <div className="flex flex-1 flex-col justify-between rounded-[12px] border border-line bg-[#16110e] p-4 text-[#f5ece4]">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold tracking-[-0.01em]">
                  BrewCraft
                </span>
                <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                  Bandra roastery
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-[18px] leading-[1.15] font-semibold tracking-[-0.02em] text-amber-300">
                  Slow brews.
                  <br />
                  Sharp mornings.
                </p>
              </div>

              <div className="flex flex-wrap gap-1 pt-0.5">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-colors",
                      filter === tab
                        ? "bg-amber-400 text-[#1c130d]"
                        : "bg-white/10 text-white/75 hover:bg-white/15",
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                {visibleItems.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-start justify-between gap-2 rounded-[9px] border border-white/10 bg-white/[0.04] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-medium text-white">
                        {item.name}
                      </p>
                      <p className="truncate text-[10.5px] text-white/60">
                        {item.note}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-amber-300 tabular-nums">
                      {item.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[10.5px] text-white/55">
              <span>Live sandboxed preview</span>
              <span className="font-mono tabular-nums">
                {visibleItems.length} items
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
