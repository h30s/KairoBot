"use client";

import { Button } from "@kairobot/ui/components/button";
import { Spinner } from "@kairobot/ui/components/spinner";
import { toast } from "@kairobot/ui/components/toast";
import { cn } from "@kairobot/ui/lib/utils";
import { IconPlus, IconSearch } from "@tabler/icons-react";
import * as React from "react";
import { AVAILABLE_INTEGRATIONS } from "@/modules/connections/constants";
import {
  useConnectionsQuery,
  useDeleteConnectionMutation,
  useInitiateConnectionMutation,
} from "@/modules/connections/queries";

export function ConnectionsTab() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [filter, setFilter] = React.useState<"all" | "connected">("all");
  const [pendingAuthApp, setPendingAuthApp] = React.useState<string | null>(
    null,
  );

  const {
    data: connections = [],
    isLoading,
    refetch: refetchConnections,
  } = useConnectionsQuery({
    refetchInterval: false,
  });

  const connectMutation = useInitiateConnectionMutation();
  const deleteMutation = useDeleteConnectionMutation();

  React.useEffect(() => {
    if (pendingAuthApp) {
      const isConnected = connections.some(
        (c) =>
          c.provider?.toLowerCase().includes(pendingAuthApp.toLowerCase()) ||
          c.externalAccountId
            ?.toLowerCase()
            .includes(pendingAuthApp.toLowerCase()),
      );
      if (isConnected) {
        setPendingAuthApp(null);
      }
    }
  }, [connections, pendingAuthApp]);

  React.useEffect(() => {
    if (!pendingAuthApp) return;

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
  }, [pendingAuthApp, refetchConnections]);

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

  const handleDisconnect = (connectionId: string) => {
    deleteMutation.mutate(connectionId);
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
      if (filter === "connected" && !findConnection(integration)) return false;
      if (!query) return true;
      return (
        integration.name.toLowerCase().includes(query) ||
        integration.description.toLowerCase().includes(query) ||
        integration.id.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, filter, findConnection]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-0 flex-1">
          <IconSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-tertiary"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search apps"
            className="h-9.5 w-full rounded-full border border-line bg-control pr-3.5 pl-10 text-[13px] text-ink outline-none placeholder:text-ink-tertiary focus-visible:border-ink-dim"
          />
        </div>

        <div className="flex items-center gap-1 rounded-full bg-control p-1">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={cn(
              "rounded-full px-3 py-1 text-[12px] font-medium transition-colors",
              filter === "all"
                ? "bg-menu-active text-ink"
                : "text-ink-tertiary hover:text-ink",
            )}
          >
            All ({AVAILABLE_INTEGRATIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("connected")}
            className={cn(
              "rounded-full px-3 py-1 text-[12px] font-medium transition-colors",
              filter === "connected"
                ? "bg-menu-active text-ink"
                : "text-ink-tertiary hover:text-ink",
            )}
          >
            Connected ({connectedCount})
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex min-h-40 items-center justify-center">
          <Spinner className="size-5" />
        </div>
      ) : filteredIntegrations.length === 0 ? (
        <div className="rounded-[14px] bg-control px-4 py-10 text-center text-[13px] text-ink-tertiary">
          {filter === "connected"
            ? "No apps connected yet."
            : `Nothing matches "${searchQuery}". Try a shorter name.`}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {filteredIntegrations.map((integration) => {
            const Icon = integration.icon;
            const activeConnection = findConnection(integration);
            const isConnected = Boolean(activeConnection);
            const isConnecting =
              connectMutation.isPending &&
              connectMutation.variables?.appName === integration.id;
            const isWaitingForAuth =
              pendingAuthApp === integration.id && !isConnected;
            const isDisconnecting =
              deleteMutation.isPending &&
              deleteMutation.variables === activeConnection?.id;
            const isPending =
              isConnecting || isWaitingForAuth || isDisconnecting;

            return (
              <div
                key={integration.id}
                className="flex flex-col justify-between gap-3 rounded-[14px] bg-control p-3.5 transition-colors hover:bg-raised"
              >
                <div className="flex items-start gap-3">
                  <div className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-raised text-ink ring-1 ring-line">
                    <Icon className="size-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[13.5px] font-medium text-ink">
                        {integration.name}
                      </span>
                      {isConnected && (
                        <span className="size-1.5 shrink-0 rounded-full bg-success" />
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[12px] leading-[16px] text-ink-tertiary">
                      {isWaitingForAuth
                        ? "Finish signing in in your browser."
                        : integration.description}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  {isConnected ? (
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={isPending}
                      onClick={() =>
                        activeConnection &&
                        handleDisconnect(activeConnection.id)
                      }
                    >
                      {isDisconnecting && <Spinner className="size-3" />}
                      Disconnect
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="xs"
                      disabled={isPending}
                      onClick={() => handleConnect(integration.id)}
                    >
                      {isConnecting || isWaitingForAuth ? (
                        <Spinner className="size-3!" />
                      ) : (
                        <IconPlus className="size-3" />
                      )}
                      {isWaitingForAuth ? "Waiting" : "Connect"}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
