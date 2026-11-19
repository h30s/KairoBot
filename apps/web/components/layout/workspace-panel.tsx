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

