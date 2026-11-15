"use client";

import { Button } from "@kairobot/ui/components/button";
import { Input } from "@kairobot/ui/components/input";
import { Spinner } from "@kairobot/ui/components/spinner";
import { toast } from "@kairobot/ui/components/toast";
import { cn } from "@kairobot/ui/lib/utils";
import {
  IconCheck,
  IconExternalLink,
  IconEye,
  IconEyeOff,
} from "@tabler/icons-react";
import * as React from "react";
import { getClient } from "@/lib/api";
import { GroupLabel, Panel, StatusMessage } from "./settings-shared";
import type { ToolKeyStatusItem, ToolKeySummary } from "./setup-guide-api";

export function StatusPill({
  status,
  label,
}: {
  status: "user" | "env" | "none";
  label: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium whitespace-nowrap",
        status === "user"
          ? "bg-success/12 text-success"
          : status === "env"
            ? "bg-ink/[0.06] text-ink-secondary"
            : "bg-ink/[0.04] text-ink-tertiary",
      )}
    >
      {status === "user" && <IconCheck className="size-3" />}
      {label}
    </span>
  );
}

export function ExternalTextLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-ink-secondary transition-colors hover:text-ink"
    >
      <span>{children}</span>
      <IconExternalLink className="size-3" />
    </a>
  );
}

interface ToolKeySectionProps {
  heading: string;
  provider: "daytona" | "composio";
  title: string;
  item?: ToolKeyStatusItem;
  placeholder: string;
  linkHref: string;
  linkLabel: string;
  steps: string[];
  onUpdated: (summary: ToolKeySummary) => void;
  secondaryAction?: React.ReactNode;
}

export function ToolKeySection({
  heading,
  provider,
  title,
  item,
  placeholder,
  linkHref,
  linkLabel,
  steps,
  onUpdated,
  secondaryAction,
}: ToolKeySectionProps) {
  const [apiKey, setApiKey] = React.useState("");
  const [showKey, setShowKey] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [removing, setRemoving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const inputId = `${provider}-api-key-input`;
  const status: "user" | "env" | "none" = item?.source ?? "none";
  const label =
    status === "user"
      ? item?.keyHint
        ? `Saved · ${item.keyHint}`
        : "Saved"
      : status === "env"
        ? "Server key"
        : "Not set";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) {
      setFeedback({ type: "error", text: "Paste an API key to continue." });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const client = getClient();
      const res = await (client.api as any)["api-keys"].tools.$post({
        json: { provider, apiKey: apiKey.trim() },
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        validation?: { message?: string };
        summary?: ToolKeySummary;
      };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: body.error || "Key validation failed.",
        });
        return;
      }

      setApiKey("");
      const msg = body.validation?.message || "Key verified and saved.";
      setFeedback({ type: "success", text: msg });
      toast.add({
        title: `${provider === "daytona" ? "Daytona" : "Composio"} saved`,
        description: msg,
        type: "success",
      });
      if (body.summary) onUpdated(body.summary);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Network error.",
      });
    } finally {
      setSaving(false);
    }
  };

