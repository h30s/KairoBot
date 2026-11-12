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

