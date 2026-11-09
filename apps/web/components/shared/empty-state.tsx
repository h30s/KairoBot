"use client";

import { Button } from "@kairobot/ui/components/button";
import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import { cn } from "@kairobot/ui/lib/utils";
import type * as React from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  blobatarName?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  actionIcon?: React.ReactNode;
  onAction?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  blobatarName,
  icon,
  actionLabel,
  actionIcon,
  onAction,
  className,
  children,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-1 items-center justify-center px-6 py-12",
        className,
      )}
    >
      <div className="w-full max-w-[26rem] text-center">
        <div className="flex justify-center">
          {blobatarName ? (
            <Blobatar
              className="size-12! rounded-[14px]!"
              name={blobatarName}
              blobatar={{ animate: "always" }}
            />
          ) : (
            icon
          )}
        </div>

        <h2 className="mt-5 text-[20px] leading-[26px] font-semibold tracking-[-0.01em] text-balance text-ink">
          {title}
        </h2>

        {description && (
          <p className="mt-1.5 text-[13px] leading-[19px] text-ink-tertiary">
            {description}
          </p>
        )}

        {(actionLabel || children) && (
          <div className="mt-5 flex items-center justify-center gap-2">
            {actionLabel && onAction && (
              <Button
                onClick={onAction}
                className="h-9 gap-1.5 rounded-full bg-action px-4 text-[13px] font-medium text-action-foreground hover:bg-action/90"
              >
                {actionIcon}
                {actionLabel}
              </Button>
            )}
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
