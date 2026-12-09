"use client";

import { Textarea } from "@kairobot/ui/components/textarea";
import * as React from "react";
import { cn } from "@/lib/utils";
import { AttachmentPreview } from "./input-composer/attachment-preview";
import { ComposerToolbar } from "./input-composer/composer-toolbar";
import { DragDropOverlay } from "./input-composer/drag-drop-overlay";
import { ModelPicker } from "./input-composer/model-picker";
import { ReplyingBanner } from "./input-composer/replying-banner";
import { SlashCommandMenu } from "./input-composer/slash-command-menu";
import type { InputComposerProps } from "./input-composer/types";
import { MAX_ATTACHMENTS } from "./input-composer/types";
import { useComposerAttachments } from "./input-composer/use-composer-attachments";
import { useComposerAutoResize } from "./input-composer/use-composer-auto-resize";
import { useComposerDragDrop } from "./input-composer/use-composer-drag-drop";
import { useComposerShortcuts } from "./input-composer/use-composer-shortcuts";
import { useComposerSubmit } from "./input-composer/use-composer-submit";
import { useSlashCommands } from "./input-composer/use-slash-commands";
import { VoiceInput } from "./input-composer/voice-input";

export { SLASH_COMMANDS } from "./input-composer/slash-commands";
export type { InputComposerProps, SlashCommand } from "./input-composer/types";

export function InputComposer({
  onSend,
  isSubmitting = false,
  isActiveRun = false,
  onCancelRun,
  isCancelling = false,
  placeholder = "Message",
  disabled = false,
  replyTarget,
  onClearReply,
}: InputComposerProps) {
  const [text, setText] = React.useState("");
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const {
    attachments,
    fileInputRef,
    handleProcessFiles,
    handleFileChange,
    handleRemoveAttachment,
    clearAttachments,
  } = useComposerAttachments();

  const {
    isMenuOpen,
    filteredCommands,
    selectedIndex,
    setSelectedIndex,
    setIsDismissed,
    commandListRef,
    handleSelectCommand,
  } = useSlashCommands({
    text,
    setText,
    textareaRef,
  });

  const { isDragging } = useComposerDragDrop({
    disabled,
    isSubmitting,
    onProcessFiles: handleProcessFiles,
  });

  const {
    isUploadingAny,
    canSubmit,
    handleSubmit,
    handleKeyDown,
    handlePaste,
  } = useComposerSubmit({
    text,
    setText,
    attachments,
    clearAttachments,
    replyTarget,
    onClearReply,
    onSend,
    disabled,
    isSubmitting,
    isActiveRun,
    textareaRef,
    isMenuOpen,
    filteredCommands,
    selectedIndex,
    setSelectedIndex,
    setIsDismissed,
    handleSelectCommand,
    onProcessFiles: handleProcessFiles,
  });

  const { isExpanded } = useComposerAutoResize({
    text,
    textareaRef,
  });

  useComposerShortcuts({
    textareaRef,
    replyTarget,
  });

  const handleTextChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(event.target.value);
    setIsDismissed(false);
  };

