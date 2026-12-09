"use client";

import { Spinner } from "@kairobot/ui/components/spinner";
import type * as React from "react";
import { ArrowUp, Plus, Stop3 } from "reicon-react";

interface ComposerToolbarProps {
  onAttachClick: (e: React.MouseEvent) => void;
  isAttachDisabled: boolean;
  attachTitle: string;
  isActiveRun?: boolean;
  onCancelRun?: () => void;
  isCancelling?: boolean;
  canSubmit: boolean;
  isSubmitting?: boolean;
  isUploadingAny?: boolean;
}

export function ComposerToolbar({
  onAttachClick,
  isAttachDisabled,
  attachTitle,
  isActiveRun,
  onCancelRun,
  isCancelling,
  canSubmit,
  isSubmitting,
  isUploadingAny,
}: ComposerToolbarProps) {
  return (
    <>
      <button
        type="button"
        onClick={onAttachClick}
        disabled={isAttachDisabled}
        className="kairobot-composer-btn absolute bottom-2 left-2 grid size-8 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-40"
        title={attachTitle}
        aria-label="Attach files"
      >
        <Plus className="size-4" />
      </button>

      {isActiveRun && onCancelRun ? (
        <button
          type="button"
          onClick={onCancelRun}
          disabled={isCancelling}
          className="kairobot-send-btn absolute right-2 bottom-2 grid size-8 shrink-0 place-items-center rounded-full transition-transform active:scale-95 disabled:opacity-40"
          aria-label="Stop run"
        >
          {isCancelling ? (
            <Spinner className="size-3.5" />
          ) : (
            <Stop3 className="size-3.5" />
          )}
        </button>
      ) : (
        <button
          type="submit"
          disabled={!canSubmit}
          className="kairobot-send-btn absolute right-2 bottom-2 grid size-8 shrink-0 place-items-center rounded-full transition-transform active:scale-95 disabled:opacity-35"
          aria-label="Send message"
        >
          {isSubmitting || isUploadingAny ? (
            <Spinner className="size-3.5" />
          ) : (
            <ArrowUp className="size-4 stroke-[2]" />
          )}
        </button>
      )}
    </>
  );
}
