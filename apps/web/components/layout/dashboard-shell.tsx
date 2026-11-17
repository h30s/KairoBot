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

  const openSetupGuide = React.useCallback(() => {
    setSettingsInitialTab("setup");
    setSettingsOpen(true);
  }, []);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setLeftPanelOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <AuthGuard>
      <WorkspacePanelControlContext.Provider value={panelControl}>
        <SidebarProvider defaultOpen={defaultOpen}>
          <div className="relative flex h-svh w-full overflow-hidden bg-app">
            <AgentRail
              onOpenConnections={() => setConnectionsOpen(true)}
              onOpenSettings={openSettings}
              onOpenApiKeys={openApiKeys}
              onOpenSearch={() => setSearchOpen(true)}
              runningCount={runningCount}
              userName={session?.user?.name || "User"}
              userEmail={session?.user?.email}
              onSignOut={handleSignOut}
            />
            {leftPanelOpen && (
              <button
                type="button"
                aria-label="Close sidebar overlay"
                onClick={() => setLeftPanelOpen(false)}
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] md:hidden"
              />
            )}
            <WorkspacePanel
              agents={agents}
              agentsPending={agentsPending}
              activeStatuses={activeAgentStatuses}
              onOpenCreate={() => setCreateDialogOpen(true)}
              onOpenSearch={() => setSearchOpen(true)}
              onOpenConnections={() => setConnectionsOpen(true)}
              onOpenSchedules={() => setSchedulesOpen(true)}
              onOpenApiKeys={openApiKeys}
              onOpenSetupGuide={openSetupGuide}
              isOpen={leftPanelOpen}
              onToggleOpen={() => setLeftPanelOpen((prev) => !prev)}
            />
            {children}

            <CreateAgentDialog
              open={createDialogOpen}
              onOpenChange={setCreateDialogOpen}
              onAgentCreated={(newId) => {
                router.push(`/agent/${newId}`);
              }}
            />
          </div>

          <SearchCommandDialog
            open={searchOpen}
            onOpenChange={setSearchOpen}
            agents={agents}
            onOpenCreateAgent={() => setCreateDialogOpen(true)}
            onOpenSettings={openSettings}
            onOpenConnections={() => setConnectionsOpen(true)}
          />

          <ConnectionsSheet
            open={connectionsOpen}
            onOpenChange={setConnectionsOpen}
          />

          <AllSchedulesDialog
            open={schedulesOpen}
            onOpenChange={setSchedulesOpen}
          />

          <SettingsSheet
            open={settingsOpen}
            onOpenChange={setSettingsOpen}
            initialTab={settingsInitialTab}
          />
        </SidebarProvider>
      </WorkspacePanelControlContext.Provider>
    </AuthGuard>
  );
}
