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

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setDownloading(true);
    try {
      await downloadImageUrl(srcStr, alt);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <span className="group/img relative my-2 inline-block max-w-full overflow-hidden rounded-[14px] border border-line bg-panel">
        <img
          src={srcStr}
          alt={alt || "Image"}
          onClick={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setOpen(true);
          }}
          className="block max-h-[420px] w-auto max-w-full cursor-zoom-in object-contain"
        />

        <span className="pointer-events-auto absolute top-2 right-2 flex items-center gap-1 rounded-full border border-white/15 bg-black/65 p-1 text-white opacity-100 shadow-lg backdrop-blur-md transition-opacity sm:opacity-0 sm:group-hover/img:opacity-100">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            title="Download image"
            aria-label="Download image"
            className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-medium transition-colors hover:bg-white/15 disabled:opacity-60"
          >
            <IconDownload className="size-3.5" />
            <span>{downloading ? "Saving..." : "Download"}</span>
          </button>
          <a
            href={srcStr}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            title="Open full size"
            aria-label="Open full size"
            className="grid size-7 place-items-center rounded-full transition-colors hover:bg-white/15"
          >
            <IconExternalLink className="size-3.5" />
          </a>
        </span>
      </span>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt || "Image preview"}
          onClick={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          className="fixed inset-0 z-[220] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div className="fixed top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-neutral-900/90 px-4 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800"
            >
              <IconDownload className="size-4" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
              }}
              aria-label="Close preview"
              className="grid size-9 place-items-center rounded-full border border-white/15 bg-neutral-900/90 text-white transition-colors hover:bg-neutral-800"
            >
              <IconX className="size-4" />
            </button>
          </div>
          <img
            src={srcStr}
            alt={alt || "Image preview"}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-[12px] object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
}

const MARKDOWN_COMPONENTS = {
  img: ({ src, alt }: { src?: string | Blob; alt?: string }) => (
    <ChatImage src={src} alt={alt} />
  ),
};

interface MarkdownProps {
  children: string;
}

export const Markdown = React.memo(function Markdown({
  children,
}: MarkdownProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={MARKDOWN_COMPONENTS}
    >
      {children}
    </ReactMarkdown>
  );
});
