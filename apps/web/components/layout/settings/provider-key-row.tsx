"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@kairobot/ui/components/alert-dialog";
import { Button } from "@kairobot/ui/components/button";
import { Spinner } from "@kairobot/ui/components/spinner";
import * as React from "react";
import {
  Edit,
  Key as IconKey,
  Trash2 as IconTrash,
  Refresh,
} from "reicon-react";
import { getApiBaseUrl, getAuthHeaders } from "@/lib/api";
import type { ConfiguredKeyInfo } from "./api-keys-constants";
import { type Feedback, StatusMessage, useAutoClear } from "./settings-shared";

export function ProviderKeyRow({
  configured,
  onEdit,
  onChanged,
}: {
  configured: ConfiguredKeyInfo;
  onEdit?: () => void;
  onChanged: () => void;
}) {
  const [testing, setTesting] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [feedback, setFeedback] = React.useState<Feedback | null>(null);

  const clearFeedback = React.useCallback(() => setFeedback(null), []);
  useAutoClear(feedback, clearFeedback, 4000);

  const handleTest = async () => {
    setTesting(true);
    setFeedback(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/api-keys/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        credentials: "include",
        body: JSON.stringify({
          provider: configured.provider,
          baseUrl: configured.baseUrl || undefined,
          model: configured.defaultModel || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        valid?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.valid) {
        setFeedback({
          type: "error",
          message: data.error || "Connection test failed.",
        });
      } else {
        setFeedback({
          type: "success",
          message: data.message || "Verified and working.",
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Test failed.",
      });
    } finally {
      setTesting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(
        `${getApiBaseUrl()}/api/api-keys/${encodeURIComponent(configured.provider)}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
          credentials: "include",
        },
      );
      if (res.ok) {
        onChanged();
      } else {
        setFeedback({
          type: "error",
          message: "Couldn't remove this provider. Try again.",
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Couldn't remove this provider.",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-2.5 px-4 py-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-medium text-ink">
              {configured.displayName || configured.provider}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[10.5px] font-medium text-success">
              <span className="size-1.5 rounded-full bg-success" />
              Verified
            </span>
            {configured.defaultModel && (
              <span className="rounded-[6px] bg-ink/[0.07] px-1.5 py-0.5 font-mono text-[10.5px] text-ink-secondary">
                {configured.defaultModel}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-ink-tertiary">
            {configured.baseUrl && (
              <span className="truncate font-mono">{configured.baseUrl}</span>
            )}
            <span className="inline-flex items-center gap-1 font-mono">
              <IconKey className="size-3 shrink-0" />
              {configured.keyHint === "local"
                ? "no key (local)"
                : configured.keyHint
                  ? `••••${configured.keyHint}`
                  : "encrypted"}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={handleTest}
            disabled={testing}
            title="Test connection"
            aria-label="Test connection"
          >
            {testing ? (
              <Spinner className="size-3.5" />
            ) : (
              <Refresh className="size-3.5" />
            )}
          </Button>

          {onEdit && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={onEdit}
              title="Edit provider"
              aria-label="Edit provider"
            >
              <Edit className="size-3.5" />
            </Button>
          )}

          <AlertDialog>
            <AlertDialogTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={deleting}
                  title="Remove provider"
                  aria-label="Remove provider"
                  className="text-ink-tertiary hover:bg-destructive/15 hover:text-destructive"
                >
                  {deleting ? (
                    <Spinner className="size-3.5" />
                  ) : (
                    <IconTrash className="size-3.5" />
                  )}
                </Button>
              }
            />
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Remove {configured.displayName || configured.provider}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Agents using this endpoint will stop working until you pick
                  another provider.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} variant="destructive">
                  Remove
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {feedback && (
        <StatusMessage type={feedback.type}>{feedback.message}</StatusMessage>
      )}
    </div>
  );
}
