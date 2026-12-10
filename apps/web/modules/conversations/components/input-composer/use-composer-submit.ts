"use client";

import * as React from "react";
import type { AttachmentItem, ReplyTarget } from "../../types";
import type { SlashCommand, UploadingAttachment } from "./types";

interface UseComposerSubmitOptions {
  text: string;
  setText: React.Dispatch<React.SetStateAction<string>>;
  attachments: UploadingAttachment[];
  clearAttachments: () => void;
  replyTarget?: ReplyTarget | null;
  onClearReply?: () => void;
  onSend: (
    prompt: string,
    images?: string[],
    attachments?: AttachmentItem[],
  ) => void;
  disabled?: boolean;
  isSubmitting?: boolean;
  isActiveRun?: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  isMenuOpen: boolean;
  filteredCommands: SlashCommand[];
  selectedIndex: number;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
  setIsDismissed: (dismissed: boolean) => void;
  handleSelectCommand: (command: SlashCommand) => void;
  onProcessFiles: (files: File[]) => void;
}

export function useComposerSubmit({
  text,
  setText,
  attachments,
  clearAttachments,
  replyTarget,
  onClearReply,
  onSend,
  disabled = false,
  isSubmitting = false,
  isActiveRun = false,
  textareaRef,
  isMenuOpen,
  filteredCommands,
  selectedIndex,
  setSelectedIndex,
  setIsDismissed,
  handleSelectCommand,
  onProcessFiles,
}: UseComposerSubmitOptions) {
  const isUploadingAny = attachments.some((att) => att.status === "uploading");
  const hasValidAttachments = attachments.some((att) => att.status === "done");
  const isDisabled = disabled || isSubmitting;
  const canSubmit =
    (text.trim().length > 0 || hasValidAttachments) &&
    !isDisabled &&
    !isActiveRun &&
    !isUploadingAny;

  const handleSubmit = React.useCallback(() => {
    if (!canSubmit) return;

    const rawText = text.trim();
    let finalPrompt = rawText;

    if (replyTarget && rawText) {
      const quoted = replyTarget.text
        .split("\n")
        .map((l) => `> ${l}`)
        .join("\n");

      finalPrompt = `${quoted}\n\n${rawText}`;
    }

    const uploadedImages = attachments
      .filter((a) => a.status === "done" && a.isImage && !!a.uploadedUrl)
      .map((a) => a.uploadedUrl!);

