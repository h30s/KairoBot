"use client";

import { IconDownload, IconExternalLink, IconX } from "@tabler/icons-react";
import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function filenameFromSrc(src: string, alt?: string): string {
  const cleanAlt = (alt || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

  if (src.startsWith("data:image/")) {
    const ext = src.match(/^data:image\/([a-z0-9+]+);/i)?.[1] || "png";
    const normExt = ext === "jpeg" ? "jpg" : ext.replace("+xml", "");
    return `${cleanAlt || "kairobot-image"}.${normExt}`;
  }

  try {
    const url = new URL(src, window.location.origin);
    const last = url.pathname.split("/").pop() || "";
    if (/\.(png|jpe?g|webp|gif|svg)$/i.test(last)) {
      if (cleanAlt) {
        const ext = last.split(".").pop()!.toLowerCase();
        return `${cleanAlt}.${ext}`;
      }
      return last;
    }
  } catch {}

  return `${cleanAlt || "kairobot-image"}.jpg`;
}

async function downloadImageUrl(src: string, alt?: string) {
  const filename = filenameFromSrc(src, alt);

  if (src.startsWith("data:")) {
    const a = document.createElement("a");
    a.href = src;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }

  try {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  } catch {
    const a = document.createElement("a");
    const sep = src.includes("?") ? "&" : "?";
    a.href = src.includes("/api/screenshots/") ? `${src}${sep}download=1` : src;
    a.download = filename;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

function ChatImage({ src, alt }: { src?: string | Blob; alt?: string }) {
  const [open, setOpen] = React.useState(false);
  const [downloading, setDownloading] = React.useState(false);
  const srcStr = typeof src === "string" ? src : "";

  if (!srcStr) return null;

