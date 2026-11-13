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

  const unchanged = name.trim() === (session?.user?.name ?? "");

  return (
    <>
      <div className="flex items-center gap-4 rounded-[14px] bg-control p-4">
        <Avatar className="size-11 shrink-0">
          <AvatarFallback className="bg-raised text-sm font-medium text-ink">
            {getInitials(name || session?.user?.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">
            {session?.user?.name || "User"}
          </p>
          <p className="truncate text-xs text-ink-secondary">
            {session?.user?.email || "user@example.com"}
          </p>
        </div>
      </div>

      <form onSubmit={handleUpdateProfile} className="space-y-4">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="account-name">Name</FieldLabel>
            <Input
              id="account-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="account-email">Email address</FieldLabel>
            <Input
              id="account-email"
              type="email"
              value={session?.user?.email || ""}
              disabled
              readOnly
              className="cursor-not-allowed bg-muted/40 opacity-70"
            />
            <p className="text-xs leading-relaxed text-ink-tertiary">
              This email is how you sign in, so it can't be changed here.
            </p>
          </Field>
        </FieldGroup>

        {feedback && (
          <StatusMessage type={feedback.type}>{feedback.message}</StatusMessage>
        )}

        <Button type="submit" size="sm" disabled={saving || unchanged}>
          {saving && <Spinner data-icon="inline-start" />}
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </form>

      <div>
        <GroupLabel>This device</GroupLabel>
        <Panel>
          <SettingRow
            title="Sign out"
            description="You can sign back in any time."
          >
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <IconLogout />
              Sign out
            </Button>
          </SettingRow>
        </Panel>
      </div>

      <div>
        <GroupLabel className="text-danger">Danger zone</GroupLabel>
        <div className="overflow-hidden rounded-[14px] bg-control ring-1 ring-danger/25">
          <SettingRow
            title="Delete account"
            description="Removes your agents, runs, and saved keys. This can't be undone."
          >
            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <Button variant="destructive" size="sm">
                    Delete
                  </Button>
                }
              />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Your agents, conversations, runs, and saved keys go with it.
                    There is no undo.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-ink">
                    Type <span className="font-mono">DELETE</span> to confirm
                  </p>
                  <Input
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    placeholder="DELETE"
                  />
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setConfirmText("")}>
                    Keep my account
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    disabled={confirmText !== "DELETE" || deleting}
                    className={DESTRUCTIVE_ACTION_CLASS}
                  >
                    {deleting ? "Deleting…" : "Delete everything"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </SettingRow>
        </div>
      </div>
    </>
  );
}
