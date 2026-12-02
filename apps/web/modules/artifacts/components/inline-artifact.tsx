"use client";

import { Spinner } from "@kairobot/ui/components/spinner";
import { IconDownload, IconMaximize } from "@tabler/icons-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import type { ParsedArtifact } from "../parser";
import {
  type ArtifactCardProps,
  ArtifactIcon,
  ArtifactPreview,
} from "./artifact-card-common";
import { slugify } from "./sheet-common";

export async function downloadSvgAsPng(svgCode: string, title: string) {
  const svgBlob = new Blob([svgCode], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = (err) => reject(err);
      img.src = url;
    });

    const scale = 2;
    const width = Math.max(img.naturalWidth || 800, 1) * scale;
    const height = Math.max(img.naturalHeight || 600, 1) * scale;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");
    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!pngBlob) throw new Error("Failed to encode PNG");

    const pngUrl = URL.createObjectURL(pngBlob);
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `${slugify(title)}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadArtifactRaw(artifact: ParsedArtifact) {
  const ext = artifact.type === "svg" ? "svg" : artifact.type === "html" ? "html" : "txt";
  const mime =
    artifact.type === "svg"
      ? "image/svg+xml;charset=utf-8"
      : artifact.type === "html"
        ? "text/html;charset=utf-8"
        : "text/plain;charset=utf-8";
  const blob = new Blob([artifact.content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slugify(artifact.title || "artifact")}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function InlineArtifact({ artifact, onClick }: ArtifactCardProps) {
  const isStreaming = artifact.isStreaming;
  const hasContent = artifact.content.trim().length > 0;
  const isSvg = artifact.type === "svg";
  const [downloading, setDownloading] = React.useState<"png" | "raw" | null>(
    null,
  );

  const handleDownloadPng = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setDownloading("png");
    try {
      await downloadSvgAsPng(artifact.content, artifact.title || "image");
    } catch {
      downloadArtifactRaw(artifact);
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadRaw = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDownloading("raw");
    try {
      downloadArtifactRaw(artifact);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div
      data-artifact-card="true"
      data-artifact-mode="inline"
      className={cn(
        "group/artifact relative inline-block w-full max-w-full align-top transition-all",
        "rounded-lg",
        isStreaming && "min-h-[140px]",
      )}
    >
      {isStreaming && (
        <div className="mb-2 flex items-center justify-between rounded-[12px] bg-control px-3.5 py-2 text-xs text-ink-secondary">
          <div className="flex items-center gap-2">
            <ArtifactIcon
              type={artifact.type}
              className="size-3.5 text-primary"
            />
            <span className="font-medium text-foreground">
              {artifact.title ||
                `Generating ${artifact.type.toUpperCase()} artifact...`}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <Spinner className="size-3 text-primary" />
            <span>Building live...</span>
          </div>
        </div>
      )}

      {hasContent ? (
        <div className="relative w-full overflow-hidden rounded-[14px]">
          <ArtifactPreview
            artifact={artifact}
            fitContent
            htmlClassName="border-0 bg-transparent p-0"
            mediaClassName="block w-full max-w-full border-0 bg-transparent p-0 [&_svg]:block [&_svg]:w-full [&_svg]:max-w-full [&_svg]:h-auto"
          />

          {!isStreaming && (
            <div className="pointer-events-auto absolute top-2 right-2 flex items-center gap-1 rounded-full border border-white/15 bg-black/65 p-1 text-white opacity-100 shadow-lg backdrop-blur-md transition-opacity sm:opacity-0 sm:group-hover/artifact:opacity-100">
              {isSvg ? (
                <>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    disabled={downloading !== null}
                    title="Download as PNG"
                    className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-medium transition-colors hover:bg-white/15 disabled:opacity-60"
                  >
                    <IconDownload className="size-3.5" />
                    <span>{downloading === "png" ? "Saving..." : "PNG"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadRaw}
                    disabled={downloading !== null}
                    title="Download as SVG"
                    className="inline-flex h-7 items-center rounded-full px-2 text-[12px] font-medium text-white/85 transition-colors hover:bg-white/15 hover:text-white"
                  >
                    SVG
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleDownloadRaw}
                  title={`Download ${artifact.type.toUpperCase()}`}
                  className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-medium transition-colors hover:bg-white/15"
                >
                  <IconDownload className="size-3.5" />
                  <span>Download</span>
                </button>
              )}

              {onClick && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClick();
                  }}
                  title="Open artifact"
                  aria-label="Open artifact"
                  className="grid size-7 place-items-center rounded-full transition-colors hover:bg-white/15"
                >
                  <IconMaximize className="size-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="flex h-36 w-full items-center justify-center rounded-[14px] bg-control">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Spinner className="size-4 text-primary" />
            <span>Preparing visual artifact...</span>
          </div>
        </div>
      )}
    </div>
  );
}
