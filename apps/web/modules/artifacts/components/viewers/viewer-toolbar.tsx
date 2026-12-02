"use client";

import { Button } from "@kairobot/ui/components/button";
import {
  IconMaximize,
  IconMinimize,
  IconPrinter,
  IconZoomIn,
  IconZoomOut,
  IconZoomReset,
} from "@tabler/icons-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

interface DocumentViewerToolbarProps {
  leftContent?: React.ReactNode;
  zoom: number;
  minZoom: number;
  maxZoom: number;
  fitWidth: boolean;
  printTitle: string;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onToggleFitWidth: () => void;
  onPrint: () => void;
}

export function DocumentViewerToolbar({
  leftContent,
  zoom,
  minZoom,
  maxZoom,
  fitWidth,
  printTitle,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onToggleFitWidth,
  onPrint,
}: DocumentViewerToolbarProps) {
  return (
    <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/70 bg-background/95 px-3 py-1.5 backdrop-blur-xs sm:px-4">
      <div className="flex min-w-0 items-center gap-2">{leftContent}</div>

      <div className="flex items-center gap-1">
        <div className="flex items-center gap-0.5 rounded-lg border border-border/60 bg-muted/30 p-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onZoomOut}
            disabled={zoom <= minZoom}
            title="Zoom out"
            aria-label="Zoom out"
          >
            <IconZoomOut className="size-3.5" />
          </Button>

          <span className="w-11 text-center font-mono text-[11px] font-medium text-foreground">
            {zoom}%
          </span>

          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onZoomIn}
            disabled={zoom >= maxZoom}
            title="Zoom in"
            aria-label="Zoom in"
          >
            <IconZoomIn className="size-3.5" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onResetZoom}
            title="Reset zoom"
            aria-label="Reset zoom"
          >
            <IconZoomReset className="size-3.5" />
          </Button>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onToggleFitWidth}
          title={fitWidth ? "Standard page view" : "Fit to width"}
          aria-label="Toggle fit width"
          className={cn(fitWidth && "bg-muted text-foreground")}
        >
          {fitWidth ? (
            <IconMinimize className="size-3.5" />
          ) : (
            <IconMaximize className="size-3.5" />
          )}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onPrint}
          title={printTitle}
          aria-label={printTitle}
        >
          <IconPrinter className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
