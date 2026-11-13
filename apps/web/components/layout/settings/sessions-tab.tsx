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

