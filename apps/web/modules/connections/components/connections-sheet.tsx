"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@kairobot/ui/components/dialog";
import { Spinner } from "@kairobot/ui/components/spinner";
import { toast } from "@kairobot/ui/components/toast";
import { cn } from "@kairobot/ui/lib/utils";
import { IconSearch } from "@tabler/icons-react";
import * as React from "react";
import { Plug2, X as IconX } from "reicon-react";
import { AVAILABLE_INTEGRATIONS } from "../constants";
import {
  useConnectionsQuery,
  useDeleteConnectionMutation,
  useInitiateConnectionMutation,
} from "../queries";
import { IntegrationCard } from "./integration-card";

interface ConnectionsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type FilterTab = "all" | "connected";

export function ConnectionsSheet({
  open,
  onOpenChange,
}: ConnectionsSheetProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeTab, setActiveTab] = React.useState<FilterTab>("all");
  const [pendingAuthApp, setPendingAuthApp] = React.useState<string | null>(
    null,
  );

  const {
    data: connections = [],
    isLoading,
    refetch: refetchConnections,
  } = useConnectionsQuery({
    enabled: open,
    refetchInterval: false,
  });

  const connectMutation = useInitiateConnectionMutation();
  const deleteMutation = useDeleteConnectionMutation();

  React.useEffect(() => {
    if (!pendingAuthApp) return;
    const isConnected = connections.some(
      (c) =>
        c.provider?.toLowerCase().includes(pendingAuthApp.toLowerCase()) ||
        c.externalAccountId
          ?.toLowerCase()
          .includes(pendingAuthApp.toLowerCase()),
    );
    if (isConnected) setPendingAuthApp(null);
  }, [connections, pendingAuthApp]);

  React.useEffect(() => {
    if (!open || !pendingAuthApp) return;

    const handleFocus = () => refetchConnections();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") refetchConnections();
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [open, pendingAuthApp, refetchConnections]);

  React.useEffect(() => {
    if (!open) {
      setSearchQuery("");
      setActiveTab("all");
      setPendingAuthApp(null);
    }
  }, [open]);

  const handleConnect = (appName: string) => {
    connectMutation.mutate(
      { appName },
      {
        onSuccess: (data) => {
          if (!data.redirectUrl) return;
          setPendingAuthApp(appName);
          window.open(data.redirectUrl, "_blank", "noopener,noreferrer");
        },
        onError: (err) => {
          toast.add({
            title: `Could not connect ${appName}`,
            description:
              err instanceof Error
                ? err.message
                : "Connection failed. Check COMPOSIO_API_KEY in .env.",
            type: "error",
            timeout: 8000,
          });
        },
      },
    );
  };

  const findConnection = React.useCallback(
    (integration: (typeof AVAILABLE_INTEGRATIONS)[number]) =>
      connections.find(
        (connection) =>
          connection.externalAccountId === integration.accountId ||
          connection.provider === integration.id ||
          connection.externalAccountId
            ?.toLowerCase()
            .includes(integration.id),
      ),
    [connections],
  );

  const connectedCount = React.useMemo(
    () =>
      AVAILABLE_INTEGRATIONS.filter((item) => Boolean(findConnection(item)))
        .length,
    [findConnection],
  );

  const filteredIntegrations = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return AVAILABLE_INTEGRATIONS.filter((integration) => {
      if (activeTab === "connected" && !findConnection(integration)) {
        return false;
      }
      if (!query) return true;
      return (
        integration.name.toLowerCase().includes(query) ||
        integration.description.toLowerCase().includes(query) ||
        integration.id.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, activeTab, findConnection]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex! h-[min(640px,calc(100dvh-48px))] w-[min(820px,calc(100vw-32px))] max-w-none! flex-col gap-0 overflow-hidden rounded-[28px]! bg-app p-0 shadow-[var(--shadow-2xl)] ring-1 ring-white/10 sm:max-w-[820px]"
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-7 pt-6 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-raised text-ink ring-1 ring-line">
              <Plug2 className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-ink">
                Connectors &amp; Integrations
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-[13px] leading-[18px] text-ink-tertiary">
                Connect apps so your agents can read data and take actions.
              </DialogDescription>
            </div>
          </div>

          <DialogClose
            render={
              <button
                type="button"
                aria-label="Close connectors"
                className="grid size-8 shrink-0 place-items-center rounded-full text-ink-tertiary transition-colors hover:bg-ink/[0.08] hover:text-ink"
              />
            }
          >
            <IconX className="size-4" />
          </DialogClose>
        </header>

        <div className="flex shrink-0 flex-col gap-3 border-b border-line px-7 pt-4 pb-0">
          <div className="relative">
            <IconSearch
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-tertiary"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search integrations (GitHub, Slack, Gmail, Drive...)"
              className="h-10 w-full rounded-full border border-line bg-control pr-4 pl-10 text-[13.5px] text-ink outline-none placeholder:text-ink-tertiary focus-visible:border-ink-dim"
            />
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={cn(
                "relative inline-flex h-9 items-center gap-1.5 text-[13px] font-medium transition-colors",
                activeTab === "all"
                  ? "text-ink"
                  : "text-ink-tertiary hover:text-ink-secondary",
              )}
            >
              <span>All apps</span>
              <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-menu-active px-1.5 text-[11px] font-medium text-ink-secondary tabular-nums">
                {AVAILABLE_INTEGRATIONS.length}
              </span>
              {activeTab === "all" && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-ink" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("connected")}
              className={cn(
                "relative inline-flex h-9 items-center gap-1.5 text-[13px] font-medium transition-colors",
                activeTab === "connected"
                  ? "text-ink"
                  : "text-ink-tertiary hover:text-ink-secondary",
              )}
            >
              <span>Connected</span>
              <span
                className={cn(
                  "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1.5 text-[11px] font-medium tabular-nums",
                  connectedCount > 0
                    ? "bg-success/15 text-success"
                    : "bg-menu-active text-ink-secondary",
                )}
              >
                {connectedCount}
              </span>
              {activeTab === "connected" && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-ink" />
              )}
            </button>
          </div>
        </div>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-7 py-5">
          {isLoading ? (
            <div className="flex h-48 items-center justify-center">
              <Spinner className="size-5" />
            </div>
          ) : filteredIntegrations.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center gap-1.5 rounded-[16px] bg-control p-8 text-center">
              <p className="text-[14px] font-medium text-ink">
                {activeTab === "connected"
                  ? "No apps connected yet"
                  : `No apps match "${searchQuery}"`}
              </p>
              <p className="text-[12.5px] text-ink-tertiary">
                {activeTab === "connected"
                  ? "Switch to All apps to connect your first integration."
                  : "Try searching by a shorter app name."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredIntegrations.map((integration) => {
                const activeConnection = findConnection(integration);
                const isConnected = Boolean(activeConnection);
                return (
                  <IntegrationCard
                    key={integration.id}
                    integration={integration}
                    isConnected={isConnected}
                    isConnecting={
                      connectMutation.isPending &&
                      connectMutation.variables?.appName === integration.id
                    }
                    isWaitingForAuth={
                      pendingAuthApp === integration.id && !isConnected
                    }
                    isDisconnecting={
                      deleteMutation.isPending &&
                      deleteMutation.variables === activeConnection?.id
                    }
                    onConnect={() => handleConnect(integration.id)}
                    onDisconnect={() =>
                      activeConnection &&
                      deleteMutation.mutate(activeConnection.id)
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
