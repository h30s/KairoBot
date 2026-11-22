"use client";

import {
  Calendar2 as Calendar2Newicons,
  Display,
  History2,
  SidebarLeft2,
} from "reicon-react";
import { useWorkspacePanelControl } from "@/components/layout/dashboard-shell";
import { cn } from "@/lib/utils";
import type { Agent } from "../types";
import { AgentHeaderMenu } from "./agent-header-menu";

interface AgentHeaderProps {
  selectedAgent: Agent | null;
  onOpenConfigure: () => void;
  onOpenHistory: () => void;
  onOpenConnections?: () => void;
  onOpenSchedules?: () => void;
  onOpenMemory?: () => void;
  onAgentRenamed?: (updatedAgent: Agent) => void;
  onAgentDeleted?: (deletedId: string) => void;
  isBrowserActive?: boolean;
  isBrowserOpen?: boolean;
  onToggleBrowser?: () => void;
  className?: string;
}

export function AgentHeader({
  selectedAgent,
  onOpenConfigure,
  onOpenHistory,
  onOpenConnections,
  onOpenSchedules,
  onOpenMemory,
  onAgentRenamed,
  onAgentDeleted,
  isBrowserActive,
  isBrowserOpen,
  onToggleBrowser,
  className,
}: AgentHeaderProps) {
  const panelControl = useWorkspacePanelControl();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-[42px] w-full shrink-0 items-center justify-between gap-2 overflow-hidden border-b border-line bg-app px-3",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
        {panelControl && (
          <button
            type="button"
            onClick={panelControl.toggle}
            aria-label="Toggle agents sidebar"
            className="grid size-7 shrink-0 place-items-center rounded-lg text-ink-secondary transition-colors hover:bg-ink/8 hover:text-ink md:hidden"
          >
            <SidebarLeft2 className="size-4" />
          </button>
        )}
        {selectedAgent ? (
          <AgentHeaderMenu
            selectedAgent={selectedAgent}
            onOpenConfigure={onOpenConfigure}
            onOpenConnections={onOpenConnections}
            onOpenMemory={onOpenMemory}
            onAgentRenamed={onAgentRenamed}
            onAgentDeleted={onAgentDeleted}
          />
        ) : (
          <span className="px-2 text-[13px] text-ink-tertiary">
            No agent selected
          </span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        {selectedAgent && (
          <>
            {isBrowserActive && onToggleBrowser && (
              <button
                type="button"
                onClick={onToggleBrowser}
                title={
                  isBrowserOpen
                    ? "Hide live cloud browser"
                    : "Show live cloud browser"
                }
                className={cn(
                  "flex h-7 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium transition-colors duration-150",
                  isBrowserOpen
                    ? "bg-ink text-primary-foreground"
                    : "text-ink-secondary hover:bg-ink/8 hover:text-ink",
                )}
              >
                <Display className="size-4" />
                <span className="hidden sm:inline">Desktop</span>
              </button>
            )}

            {onOpenSchedules && (
              <button
                type="button"
                onClick={onOpenSchedules}
                title="Scheduled autonomous tasks"
                className="flex h-7 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-ink-secondary transition-colors duration-150 hover:bg-ink/8 hover:text-ink"
              >
                <Calendar2Newicons className="size-4" />
                <span className="hidden sm:inline">Schedules</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenHistory}
              title="Execution history"
              className="flex h-7 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-ink-secondary transition-colors duration-150 hover:bg-ink/8 hover:text-ink"
            >
              <History2 className="size-4" />
              <span className="hidden sm:inline">Runs</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
}
