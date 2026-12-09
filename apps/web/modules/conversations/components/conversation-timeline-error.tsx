"use client";

import { Button } from "@kairobot/ui/components/button";
import { IconAlertCircle, IconX } from "@tabler/icons-react";
import * as React from "react";

interface ConversationTimelineErrorProps {
  error: string;
  onDismiss?: () => void;
}

export function ConversationTimelineError({
  error,
  onDismiss,
}: ConversationTimelineErrorProps) {
  return (
    <div className="rounded-[20px] bg-danger/10 p-4 text-danger ring-1 ring-danger/25">
      <div className="flex items-start gap-2.5">
        <IconAlertCircle className="size-4 shrink-0 translate-y-0.5 text-danger" />
        <div className="flex-1 space-y-1">
          <p className="text-[13px] font-medium">Run failed</p>
          <p className="text-[13px] leading-relaxed opacity-90">{error}</p>
        </div>
        {onDismiss && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onDismiss}
            className="size-5 text-destructive hover:bg-destructive/20"
            title="Dismiss error"
          >
            <IconX className="size-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}
