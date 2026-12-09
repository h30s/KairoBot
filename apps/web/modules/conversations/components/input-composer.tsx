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

  const handleContainerClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    textareaRef.current?.focus();
  };

  const isAttachDisabled = disabled || attachments.length >= MAX_ATTACHMENTS;
  const attachTitle =
    attachments.length >= MAX_ATTACHMENTS
      ? `Maximum ${MAX_ATTACHMENTS} files attached`
      : "Add files (max 10, up to 25MB each)";

  const hasExtras = Boolean(replyTarget) || attachments.length > 0;

  return (
    <div className="w-full shrink-0 bg-gradient-to-t from-app via-app/85 to-transparent px-3 pt-2 pb-3">
      <div className="relative mx-auto w-full max-w-[52rem]">
        <SlashCommandMenu
          isOpen={isMenuOpen}
          commands={filteredCommands}
          selectedIndex={selectedIndex}
          onSelectIndex={setSelectedIndex}
          onSelectCommand={handleSelectCommand}
          commandListRef={commandListRef}
        />

        <DragDropOverlay isDragging={isDragging} />

        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
        >
          <div
            onClick={handleContainerClick}
            className={cn(
              "kairobot-composer-pill relative flex cursor-text flex-col overflow-hidden",
              isExpanded || hasExtras ? "rounded-[18px]" : "rounded-[24px]",
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.json,image/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
              disabled={isAttachDisabled}
            />

            <ReplyingBanner
              replyTarget={replyTarget ?? null}
              onClearReply={onClearReply}
            />

            <AttachmentPreview
              attachments={attachments}
              onRemove={handleRemoveAttachment}
            />

            <div
              className={cn(
                "relative flex min-h-[48px] items-center px-2.5 py-2 transition-[padding] duration-200 ease-out motion-reduce:transition-none",
                isExpanded && "items-end pb-11",
              )}
            >
              <ComposerToolbar
                onAttachClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                isAttachDisabled={isAttachDisabled}
                attachTitle={attachTitle}
                isActiveRun={isActiveRun}
                onCancelRun={onCancelRun}
                isCancelling={isCancelling}
                canSubmit={canSubmit}
                isSubmitting={isSubmitting}
                isUploadingAny={isUploadingAny}
              />

              <VoiceInput disabled={disabled} />
              <ModelPicker disabled={disabled} />

              <Textarea
                ref={textareaRef}
                value={text}
                onChange={handleTextChange}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                placeholder={
                  replyTarget
                    ? `Reply to ${replyTarget.sender}...`
                    : attachments.length > 0
                      ? "Add a message or press enter to send..."
                      : placeholder
                }
                disabled={disabled}
                rows={1}
                className={cn(
                  "block field-sizing-fixed max-h-60 min-h-0 w-full resize-none rounded-none border-0 bg-transparent! py-1 text-[15px] leading-[22px] text-ink shadow-none transition-[height] duration-200 ease-out placeholder:text-ink-tertiary focus-visible:ring-0 focus-visible:ring-offset-0 motion-reduce:transition-none",
                  isExpanded ? "px-1.5" : "px-10",
                )}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
