"use client";

import { Button } from "@kairobot/ui/components/button";
import { Spinner } from "@kairobot/ui/components/spinner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Devices as IconDeviceLaptop,
  Mobile as IconDeviceMobile,
  Devices as IconDevices,
  Logout as IconLogout,
} from "reicon-react";
import { authClient, useSession } from "@/lib/auth-client";
import { Panel } from "./settings-shared";

interface ActiveSessionItem {
  id: string;
  token?: string;
  createdAt: string | Date;
  expiresAt: string | Date;
  userAgent?: string | null;
  ipAddress?: string | null;
}

const NO_SESSIONS: ActiveSessionItem[] = [];

function describeDevice(ua?: string | null) {
  if (!ua) return { label: "Web session", mobile: false };
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Firefox\//.test(ua)
      ? "Firefox"
      : /Chrome\//.test(ua)
        ? "Chrome"
        : /Safari\//.test(ua)
          ? "Safari"
          : "Browser";
  const os = /iPhone|iPad|iOS/.test(ua)
    ? "iOS"
    : /Android/.test(ua)
      ? "Android"
      : /Mac OS X/.test(ua)
        ? "macOS"
        : /Windows/.test(ua)
          ? "Windows"
          : /Linux/.test(ua)
            ? "Linux"
            : null;
  return {
    label: os ? `${browser} on ${os}` : browser,
    mobile: /iPhone|Android|Mobile/.test(ua),
  };
}

export function SessionsTab() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  const { data, isLoading } = useQuery({
    queryKey: ["auth-sessions"],
    queryFn: async () => {
      const res = await authClient.listSessions();
      return Array.isArray(res?.data)
        ? (res.data as ActiveSessionItem[])
        : NO_SESSIONS;
    },
  });

  const sessions = data ?? NO_SESSIONS;
  const currentId = (session as { session?: { id?: string } } | null)?.session
    ?.id;

  const revokeMutation = useMutation({
    mutationFn: async (token: string) => {
      await authClient.revokeSession({ token });
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["auth-sessions"] }),
  });

  const revokeOthersMutation = useMutation({
    mutationFn: async () => {
      await authClient.revokeOtherSessions();
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["auth-sessions"] }),
  });

  const count = sessions.length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <p className="text-[11px] font-medium text-ink-tertiary ">
          {isLoading
            ? "Checking"
            : count === 1
              ? "1 signed-in device"
              : `${count} signed-in devices`}
        </p>
        <Button
          variant="outline"
          size="xs"
          onClick={() => revokeOthersMutation.mutate()}
          disabled={revokeOthersMutation.isPending || count <= 1}
          className="shrink-0"
        >
          {revokeOthersMutation.isPending ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <IconLogout />
          )}
          Sign out other devices
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner className="size-5" />
        </div>
      ) : count === 0 ? (
        <div className="rounded-[14px] bg-control px-4 py-10 text-center text-[13px] text-ink-tertiary">
          <IconDevices className="mx-auto mb-2 size-6 text-ink-tertiary" />
          No other devices are signed in.
        </div>
      ) : (
        <Panel>
          {sessions.map((s, idx) => {
            const isCurrent = currentId ? currentId === s.id : idx === 0;
            const device = describeDevice(s.userAgent);
            const DeviceIcon = device.mobile
              ? IconDeviceMobile
              : IconDeviceLaptop;
            const revokeKey = s.token ?? s.id;
            const revoking =
              revokeMutation.isPending &&
              revokeMutation.variables === revokeKey;

            return (
              <div key={s.id} className="flex items-center gap-3 px-4 py-3.5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-raised text-ink">
                  <DeviceIcon className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium text-ink">
                      {device.label}
                    </span>
                    {isCurrent && (
                      <span className="shrink-0 rounded-lg bg-ink/8 px-1.5 py-0.5 font-mono text-2xs text-ink-secondary">
                        this device
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-ink-tertiary">
                    {s.ipAddress ? `${s.ipAddress} · ` : ""}
                    Signed in {new Date(s.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {!isCurrent && (
                  <Button
                    variant="ghost"
                    size="xs"
                    disabled={revoking}
                    onClick={() => revokeMutation.mutate(revokeKey)}
                    className="shrink-0 text-danger hover:bg-danger/10 hover:text-danger"
                  >
                    {revoking && <Spinner className="size-3" />}
                    Sign out
                  </Button>
                )}
              </div>
            );
          })}
        </Panel>
      )}
    </div>
  );
}
