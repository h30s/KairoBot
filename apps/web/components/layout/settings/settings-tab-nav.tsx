"use client";

import { cn } from "@kairobot/ui/lib/utils";
import * as React from "react";
import { KairoBotLogo } from "@/components/shared/kairobot-logo";
import type { SettingsTab } from "./settings-tab-items";
import { NAV_GROUPS } from "./settings-tab-items";

interface SettingsTabNavProps {
  activeTab: SettingsTab;
  onSelectTab: (tab: SettingsTab) => void;
  isOpen: boolean;
}

const rowClass =
  "group flex min-h-8 w-full items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-left text-[13.5px] transition-colors duration-100 outline-none focus-visible:ring-1 focus-visible:ring-ink-dim";

export function SettingsTabNav({
  activeTab,
  onSelectTab,
  isOpen,
}: SettingsTabNavProps) {
  const stripRef = React.useRef<HTMLDivElement>(null);
  const itemRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  React.useEffect(() => {
    if (!isOpen) return;
    itemRefs.current[activeTab]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "nearest",
    });
  }, [activeTab, isOpen]);

  return (
    <>
      <nav
        aria-label="Settings sections"
        className="hidden w-[220px] shrink-0 flex-col gap-5 overflow-y-auto border-r border-line bg-panel px-3 py-5 sm:flex"
      >
        <div className="flex items-center gap-2.5 px-2 pb-1">
          <KairoBotLogo className="size-6" />
          <span className="text-[14px] font-semibold tracking-[-0.01em] text-ink">
            Settings
          </span>
        </div>

        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-2.5 text-[12px] font-medium text-ink-tertiary">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectTab(id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      rowClass,
                      isActive
                        ? "bg-raised font-medium text-ink"
                        : "text-ink-secondary hover:bg-ink/[0.06] hover:text-ink",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        isActive ? "text-ink" : "text-ink-tertiary group-hover:text-ink",
                      )}
                    />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div
        ref={stripRef}
        className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line px-3 py-2.5 sm:hidden"
      >
        {NAV_GROUPS.flatMap((group) => group.items).map(
          ({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                ref={(node) => {
                  itemRefs.current[id] = node;
                }}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs whitespace-nowrap transition-colors duration-100",
                  isActive
                    ? "bg-raised font-medium text-ink"
                    : "text-ink-secondary hover:bg-ink/[0.06]",
                )}
              >
                <Icon className="size-3.5 shrink-0" />
                {label}
              </button>
            );
          },
        )}
      </div>
    </>
  );
}
