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

