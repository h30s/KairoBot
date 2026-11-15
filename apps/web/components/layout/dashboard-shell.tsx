"use client";

import { SidebarProvider } from "@kairobot/ui/components/sidebar";
import { useRouter } from "next/navigation";
import * as React from "react";
import { AuthGuard } from "@/components/shared/auth-guard";
import { usePushNotifications } from "@/hooks/use-push-notifications";
import { signOut, useSession } from "@/lib/auth-client";
import { CreateAgentDialog } from "@/modules/agents/components/create-agent-dialog";
import { useWorkspaceStream } from "@/modules/agents/hooks/use-workspace-stream";
import { useAgentsQuery } from "@/modules/agents/queries";
import { ConnectionsSheet } from "@/modules/connections/components/connections-sheet";
import { AllSchedulesDialog } from "@/modules/schedules/components/all-schedules-dialog";
import { AgentRail } from "./agent-rail";
import { SearchCommandDialog } from "./search-command-dialog";
import { SettingsSheet } from "./settings-sheet";
import { WorkspacePanel } from "./workspace-panel";

interface DashboardShellProps {
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const WorkspacePanelControlContext = React.createContext<{
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
} | null>(null);

export function useWorkspacePanelControl() {
  return React.useContext(WorkspacePanelControlContext);
}

export function DashboardShell({
  children,
  defaultOpen = true,
}: DashboardShellProps) {
  const router = useRouter();
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [connectionsOpen, setConnectionsOpen] = React.useState(false);
  const [schedulesOpen, setSchedulesOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = React.useState<
    "general" | "keys" | "setup"
  >("general");
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [leftPanelOpen, setLeftPanelOpen] = React.useState(defaultOpen);

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => {
      if (mq.matches) setLeftPanelOpen(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const panelControl = React.useMemo(
    () => ({
      isOpen: leftPanelOpen,
      toggle: () => setLeftPanelOpen((prev) => !prev),
      close: () => setLeftPanelOpen(false),
    }),
    [leftPanelOpen],
  );

  const { data: agents = [], isPending: agentsPending } = useAgentsQuery();
  const { activeAgentStatuses } = useWorkspaceStream();
  usePushNotifications();
  const { data: session } = useSession();

  const runningCount = React.useMemo(
    () =>
      Object.values(activeAgentStatuses).filter(
        (status) => status === "running" || status === "typing",
      ).length,
    [activeAgentStatuses],
  );

  const handleSignOut = React.useCallback(async () => {
    await signOut();
    router.replace("/login");
  }, [router]);

  const openSettings = React.useCallback(() => {
    setSettingsInitialTab("general");
    setSettingsOpen(true);
  }, []);

  const openApiKeys = React.useCallback(() => {
    setSettingsInitialTab("keys");
    setSettingsOpen(true);
  }, []);

