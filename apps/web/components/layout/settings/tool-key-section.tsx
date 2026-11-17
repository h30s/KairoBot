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

  const handleRemove = async () => {
    setRemoving(true);
    setFeedback(null);
    try {
      const client = getClient();
      const res = await (client.api as any)["api-keys"].tools[
        ":provider"
      ].$delete({
        param: { provider },
      });
      const body = (await res.json().catch(() => ({}))) as {
        summary?: ToolKeySummary;
      };
      if (res.ok && body.summary) {
        onUpdated(body.summary);
        setFeedback({ type: "success", text: "Saved key removed." });
      }
    } finally {
      setRemoving(false);
    }
  };

  return (
    <section>
      <GroupLabel>{heading}</GroupLabel>
      <Panel>
        <div className="space-y-3 px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor={inputId}
              className="text-[14px] font-medium text-ink"
            >
              {title}
            </label>
            <StatusPill status={status} label={label} />
          </div>

          <ol className="list-decimal space-y-1 pl-4 text-[12px] leading-5 text-ink-tertiary">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <form onSubmit={handleSave} className="space-y-2.5 pt-0.5">
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Input
                  id={inputId}
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={
                    status === "user" ? "Replace saved key…" : placeholder
                  }
                  className="h-9 rounded-[8px] border-line! bg-app pr-9 font-mono text-[12px]"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? "Hide key" : "Show key"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-tertiary transition-colors hover:text-ink"
                >
                  {showKey ? (
                    <IconEyeOff className="size-4" />
                  ) : (
                    <IconEye className="size-4" />
                  )}
                </button>
              </div>

              <Button
                type="submit"
                variant="outline"
                disabled={saving}
                className="h-9 shrink-0 rounded-[8px] px-4 text-[13px]"
              >
                {saving && <Spinner className="mr-1.5 size-3.5" />}
                {saving ? "Checking…" : "Save key"}
              </Button>
            </div>

            {feedback && (
              <StatusMessage type={feedback.type}>
                {feedback.text}
              </StatusMessage>
            )}
          </form>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-[12px]">
          <div className="flex items-center gap-4">
            <ExternalTextLink href={linkHref}>{linkLabel}</ExternalTextLink>
            {secondaryAction}
          </div>

          {status === "user" && (
            <button
              type="button"
              disabled={removing}
              onClick={handleRemove}
              className="text-ink-tertiary transition-colors hover:text-danger disabled:opacity-50"
            >
              Remove key
            </button>
          )}
        </div>
      </Panel>
    </section>
  );
}
