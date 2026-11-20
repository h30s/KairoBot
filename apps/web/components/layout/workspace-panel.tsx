"use client";

import { Skeleton } from "@kairobot/ui/components/skeleton";
import { cn } from "@kairobot/ui/lib/utils";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Folder,
  Plus,
  Search2,
  SidebarLeft2,
} from "reicon-react";
import type { Agent } from "@/modules/agents/types";
import { useConnectionsQuery } from "@/modules/connections/queries";
import { useSchedulesQuery } from "@/modules/schedules/queries";
import {
  TOOL_KEYS_UPDATED_EVENT,
  fetchToolKeySummary,
  type ToolKeySummary,
} from "./settings/setup-guide-tab";
import { WorkspacePanelAgentItem } from "./workspace-panel-agent-item";
import { FilterFunnelIcon, SlidersIcon } from "./workspace-panel-icons";
import {
  WorkspacePanelHub,
  WorkspacePanelRoutines,
} from "./workspace-panel-routines";

interface WorkspacePanelProps {
  agents: Agent[];
  agentsPending: boolean;
  activeStatuses?: Record<string, string>;
  onOpenCreate: () => void;
  onOpenSearch?: () => void;
  onOpenConnections?: () => void;
  onOpenSchedules?: () => void;
  onOpenApiKeys?: () => void;
  onOpenSetupGuide?: () => void;
  isOpen?: boolean;
  onToggleOpen?: () => void;
}

type SidebarTab = "all" | "active";
type SortMode = "recent" | "name";

export function WorkspacePanel({
  agents,
  agentsPending,
  activeStatuses = {},
  onOpenCreate,
  onOpenSearch,
  onOpenConnections,
  onOpenSchedules,
  onOpenApiKeys,
  onOpenSetupGuide,
  isOpen = true,
  onToggleOpen,
}: WorkspacePanelProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [activeTab, setActiveTab] = React.useState<SidebarTab>("all");
  const [sortMode, setSortMode] = React.useState<SortMode>("recent");
  const [setupSummary, setSetupSummary] = React.useState<ToolKeySummary | null>(
    null,
  );

  React.useEffect(() => {
    let active = true;
    const sync = () => {
      void fetchToolKeySummary().then((res) => {
        if (active && res) setSetupSummary(res);
      });
    };
    sync();
    window.addEventListener(TOOL_KEYS_UPDATED_EVENT, sync);
    return () => {
      active = false;
      window.removeEventListener(TOOL_KEYS_UPDATED_EVENT, sync);
    };
  }, []);

  const setupReadyCount = setupSummary
    ? (setupSummary.llm.configured ? 1 : 0) +
      (setupSummary.daytona.configured ? 1 : 0) +
      (setupSummary.composio.configured ? 1 : 0)
    : null;

  const { data: schedules = [] } = useSchedulesQuery();
  const { data: connections = [] } = useConnectionsQuery({
    refetchInterval: false,
  });

  const activeSchedules = React.useMemo(
    () => schedules.filter((s) => s.status === "active"),
    [schedules],
  );

  const connectedAppsCount = React.useMemo(
    () => connections.filter((c) => c.status === "active").length,
    [connections],
  );

  const agentNameMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const a of agents) map.set(a.id, a.name);
    return map;
  }, [agents]);

  const runningAgents = React.useMemo(
    () =>
      agents.filter(
        (agent) =>
          activeStatuses[agent.id] === "running" ||
          activeStatuses[agent.id] === "typing",
      ),
    [agents, activeStatuses],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = activeTab === "active" ? runningAgents : agents;
    if (q) {
      list = list.filter(
        (agent) =>
          agent.name.toLowerCase().includes(q) ||
          agent.description?.toLowerCase().includes(q) ||
          agent.model?.toLowerCase().includes(q),
      );
    }
    if (sortMode === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [agents, runningAgents, activeTab, query, sortMode]);

  if (!isOpen) {
    return (
      <div className="hidden h-svh w-10 shrink-0 flex-col items-center border-r border-line bg-panel py-2 sm:flex">
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label="Expand sidebar"
          className="grid size-7 place-items-center rounded-[6px] text-ink-tertiary transition-colors hover:bg-ink/[0.06] hover:text-ink"
        >
          <SidebarLeft2 className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex h-svh w-[280px] shrink-0 flex-col border-r border-line bg-panel shadow-2xl md:static md:z-auto md:w-[292px] md:shadow-none">
      <div className="flex h-[42px] shrink-0 items-center justify-between px-3">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="grid size-7 place-items-center rounded-[6px] text-ink-tertiary transition-colors hover:bg-ink/[0.06] hover:text-ink"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => router.forward()}
            aria-label="Go forward"
            className="grid size-7 place-items-center rounded-[6px] text-ink-tertiary transition-colors hover:bg-ink/[0.06] hover:text-ink"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>

        {onToggleOpen && (
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label="Collapse sidebar"
            className="grid size-7 place-items-center rounded-[6px] text-ink-tertiary transition-colors hover:bg-ink/[0.06] hover:text-ink"
          >
            <SidebarLeft2 className="size-4" />
          </button>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2 px-3 pt-1 pb-2.5">
        <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-control px-3 transition-colors focus-within:border-ink-dim">
          <Search2 className="size-4 shrink-0 text-ink-tertiary" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-tertiary"
          />
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              title="Command search (⌘K)"
              aria-label="Command search"
              className="grid size-6 shrink-0 place-items-center rounded-full text-ink-tertiary transition-colors hover:bg-ink/[0.08] hover:text-ink"
            >
              <FilterFunnelIcon />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenCreate}
          aria-label="New agent"
          title="New agent"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-action text-action-foreground transition-transform duration-150 hover:brightness-95 active:scale-95"
        >
          <Plus className="size-4.5 stroke-[2]" />
        </button>
      </div>

      <div className="flex shrink-0 items-center justify-between border-b border-line px-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            aria-pressed={activeTab === "all"}
            className={cn(
              "relative inline-flex h-8 items-center gap-1.5 text-[13px] font-medium transition-colors",
              activeTab === "all"
                ? "text-ink"
                : "text-ink-tertiary hover:text-ink-secondary",
            )}
          >
            <span>All</span>
            <span className="text-[11px] font-normal text-ink-tertiary tabular-nums">
              {agents.length}
            </span>
            {activeTab === "all" && (
              <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-ink" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("active")}
            aria-pressed={activeTab === "active"}
            className={cn(
              "relative inline-flex h-8 items-center gap-1.5 text-[13px] font-medium transition-colors",
              activeTab === "active"
                ? "text-ink"
                : "text-ink-tertiary hover:text-ink-secondary",
            )}
          >
            <span>Active</span>
            <span
              className={cn(
                "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[11px] font-medium tabular-nums",
                activeTab === "active" && runningAgents.length > 0
                  ? "bg-brand text-white"
                  : "bg-menu-active text-ink-secondary",
              )}
            >
              {runningAgents.length}
            </span>
            {activeTab === "active" && (
              <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-ink" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            setSortMode((prev) => (prev === "recent" ? "name" : "recent"))
          }
          title={
            sortMode === "recent" ? "Sorted by recent" : "Sorted by name (A–Z)"
          }
          aria-label="Toggle sort order"
          className="grid size-7 place-items-center rounded-full text-ink-tertiary transition-colors hover:bg-ink/[0.06] hover:text-ink"
        >
          <SlidersIcon />
        </button>
      </div>

      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-2.5">
        <div>
          <div className="flex items-center justify-between px-2 pb-1.5">
            <span className="text-[12px] font-medium text-ink-secondary">
              {activeTab === "active" ? "Running" : "Agents"}
            </span>
            <Folder className="size-3.5 text-ink-tertiary" />
          </div>

          {agentsPending && (
            <div className="flex flex-col gap-1 px-1">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-[58px] w-full rounded-[12px]" />
              ))}
            </div>
          )}

          {!agentsPending && filtered.length > 0 && (
            <div className="flex flex-col gap-0.5">
              {filtered.map((agent) => (
                <WorkspacePanelAgentItem
                  key={agent.id}
                  agent={agent}
                  isActive={pathname === `/agent/${agent.id}`}
                  isRunning={
                    activeStatuses[agent.id] === "running" ||
                    activeStatuses[agent.id] === "typing"
                  }
                  onSelect={() => {
                    if (
                      typeof window !== "undefined" &&
                      window.matchMedia("(max-width: 767px)").matches &&
                      onToggleOpen
                    ) {
                      onToggleOpen();
                    }
                  }}
                />
              ))}
            </div>
          )}

          {!agentsPending && filtered.length === 0 && (
            <div className="px-3 py-8 text-center">
              <p className="text-[13px] leading-5 text-ink-tertiary">
                {query
                  ? "No agents match your search"
                  : activeTab === "active"
                    ? "No agents running right now"
                    : "No agents yet"}
              </p>
              {activeTab === "all" && !query && (
                <button
                  type="button"
                  onClick={onOpenCreate}
                  className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-action px-3.5 text-[13px] font-medium text-action-foreground transition hover:brightness-95"
                >
                  <Plus className="size-3.5" />
                  New agent
                </button>
              )}
            </div>
          )}
        </div>

        <WorkspacePanelRoutines
          activeSchedules={activeSchedules}
          agentNameMap={agentNameMap}
          onOpenSchedules={onOpenSchedules}
        />
      </div>

      <WorkspacePanelHub
        connectedAppsCount={connectedAppsCount}
        activeSchedulesCount={activeSchedules.length}
        setupReadyCount={setupReadyCount}
        onOpenConnections={onOpenConnections}
        onOpenSchedules={onOpenSchedules}
        onOpenSetupGuide={onOpenSetupGuide ?? onOpenApiKeys}
      />
    </aside>
  );
}
