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
import { Avatar, AvatarFallback } from "@kairobot/ui/components/avatar";
import { Button } from "@kairobot/ui/components/button";
import { Field, FieldGroup, FieldLabel } from "@kairobot/ui/components/field";
import { Input } from "@kairobot/ui/components/input";
import { Spinner } from "@kairobot/ui/components/spinner";
import * as React from "react";
import { Logout as IconLogout } from "reicon-react";
import { authClient, signOut, useSession } from "@/lib/auth-client";
import {
  DESTRUCTIVE_ACTION_CLASS,
  type Feedback,
  GroupLabel,
  Panel,
  SettingRow,
  StatusMessage,
  useAutoClear,
} from "./settings-shared";

function getInitials(name?: string | null) {
  return (
    (name || "U")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U"
  );
}

export function AccountTab({ onClose }: { onClose: () => void }) {
  const { data: session, refetch } = useSession();
  const [name, setName] = React.useState(session?.user?.name ?? "");
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<Feedback | null>(null);
  const [confirmText, setConfirmText] = React.useState("");
  const [deleting, setDeleting] = React.useState(false);

  React.useEffect(() => {
    setName(session?.user?.name ?? "");
  }, [session?.user?.name]);

  const clearFeedback = React.useCallback(() => setFeedback(null), []);
  useAutoClear(feedback, clearFeedback, 2500);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await authClient.updateUser({ name: name.trim() });
      if (res?.error) {
        setFeedback({
          type: "error",
          message: res.error.message || "That didn't save. Try again.",
        });
      } else {
        setFeedback({ type: "success", message: "Saved." });
        await refetch();
      }
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: (err as Error)?.message || "That didn't save. Try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    onClose();
    await signOut();
    window.location.href = "/login";
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await authClient.deleteUser();
      onClose();
      await signOut();
      window.location.href = "/login";
    } catch (err) {
      console.error("Failed to delete account:", err);
    } finally {
      setDeleting(false);
    }
  };

