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

