"use client";

import { Button } from "@kairobot/ui/components/button";
import { Spinner } from "@kairobot/ui/components/spinner";
import { IconPlus } from "@tabler/icons-react";
import type { AVAILABLE_INTEGRATIONS } from "../constants";

interface IntegrationCardProps {
  integration: (typeof AVAILABLE_INTEGRATIONS)[number];
  isConnected: boolean;
  isConnecting: boolean;
  isWaitingForAuth: boolean;
  isDisconnecting: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function IntegrationCard({
  integration,
  isConnected,
  isConnecting,
  isWaitingForAuth,
  isDisconnecting,
  onConnect,
  onDisconnect,
}: IntegrationCardProps) {
  const Icon = integration.icon;
  const isPending = isConnecting || isWaitingForAuth || isDisconnecting;

  return (
    <div className="flex flex-col justify-between gap-4 rounded-[16px] bg-control p-4 transition-colors duration-150 hover:bg-raised">
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-raised text-ink ring-1 ring-line">
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-[14px] font-medium text-ink">
              {integration.name}
            </span>
            {isConnected && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[10.5px] font-medium text-success">
                <span className="size-1.5 rounded-full bg-success" />
                Connected
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-[12.5px] leading-[17px] text-ink-tertiary">
            {isWaitingForAuth
              ? "Finish signing in on the tab that just opened."
              : integration.description}
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        {isConnected ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={onDisconnect}
          >
            {isDisconnecting && <Spinner className="size-3.5" />}
            Disconnect
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            disabled={isPending}
            onClick={onConnect}
          >
            {isConnecting || isWaitingForAuth ? (
              <Spinner className="size-3.5" />
            ) : (
              <IconPlus className="size-3.5" />
            )}
            {isWaitingForAuth ? "Waiting..." : "Connect"}
          </Button>
        )}
      </div>
    </div>
  );
}
