"use client";

import { Spinner } from "@kairobot/ui/components/spinner";
import { IconFileText } from "@tabler/icons-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { DocumentViewerToolbar } from "./viewer-toolbar";
import { decodeBase64ToBytes, openPrintDocument } from "./viewer-utils";

interface DocxViewerProps {
  source?: string;
  content?: string;
  title: string;
  onDownload?: () => void;
}

export function DocxViewer({ source, content, title }: DocxViewerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const docBodyRef = React.useRef<HTMLDivElement>(null);
  const [htmlContent, setHtmlContent] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [zoom, setZoom] = React.useState(100);
  const [fitWidth, setFitWidth] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    async function loadDocx() {
      setLoading(true);
      setError(null);
      setHtmlContent(null);

      try {
        let buffer: ArrayBuffer | null = null;

        if (source) {
          const res = await fetch(source);
          if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch file`);
          buffer = await res.arrayBuffer();
        } else if (
          content &&
          (content.startsWith("UEsDB") || content.length % 4 === 0)
        ) {
          try {
            buffer = decodeBase64ToBytes(content).buffer as ArrayBuffer;
          } catch {}
        }

        if (!buffer) {
          throw new Error("No binary data available to render document preview");
        }

        try {
          const mammoth = await import("mammoth");
          const result = await mammoth.convertToHtml(
            { arrayBuffer: buffer },
            {
              styleMap: [
                "p[style-name='Title'] => h1.doc-title:fresh",
                "p[style-name='Subtitle'] => p.doc-subtitle:fresh",
                "p[style-name='Heading 1'] => h1:fresh",
                "p[style-name='Heading 2'] => h2:fresh",
                "p[style-name='Heading 3'] => h3:fresh",
                "table => table.docx-table:fresh",
              ],
            },
          );

          if (active && result.value && result.value.trim().length > 0) {
            setHtmlContent(result.value);
            setLoading(false);
            return;
          }
        } catch (mammothErr) {
          console.warn("Mammoth HTML conversion fallback:", mammothErr);
        }

        const { renderAsync } = await import("docx-preview");
        if (!active || !containerRef.current) return;
        containerRef.current.innerHTML = "";
        await renderAsync(buffer, containerRef.current, undefined, {
          className: "docx-document",
          inWrapper: false,
          ignoreWidth: true,
          ignoreHeight: true,
          renderHeaders: true,
          renderFooters: true,
        });
        setLoading(false);
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || "Failed to parse DOCX document");
        setLoading(false);
      }
    }

    void loadDocx();

    return () => {
      active = false;
    };
  }, [source, content]);

  const stats = React.useMemo(() => {
    if (!htmlContent) return null;
    const textOnly = htmlContent
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const words = textOnly ? textOnly.split(/\s+/).length : 0;
    return { words, readingTime: Math.max(1, Math.ceil(words / 220)) };
  }, [htmlContent]);

  const handlePrint = () => {
    if (!docBodyRef.current) return;
    openPrintDocument(
      `<!DOCTYPE html><html><head><title>${title || "Document"}</title><style>@page{margin:20mm 18mm;size:A4 portrait}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Georgia,serif;color:#111827;line-height:1.7;font-size:11pt;margin:0;padding:0}h1,h2,h3{color:#000;font-family:-apple-system,BlinkMacSystemFont,sans-serif}h1{font-size:20pt;border-bottom:1.5pt solid #E5E7EB;padding-bottom:6pt;margin-bottom:16pt}h2{font-size:15pt;margin-top:18pt;margin-bottom:8pt}h3{font-size:12.5pt;margin-top:14pt;margin-bottom:6pt}p{margin:0 0 10pt 0}table{width:100%;border-collapse:collapse;margin:14pt 0;font-size:10pt}th,td{border:1pt solid #D1D5DB;padding:6pt 10pt;text-align:left}th{background:#F3F4F6;font-weight:600}img{max-width:100%;height:auto}blockquote{border-left:3pt solid #3B82F6;margin:12pt 0;padding-left:12pt;color:#4B5563;font-style:italic}</style></head><body><div>${docBodyRef.current.innerHTML}</div></body></html>`,
      300,
    );
  };

  return (
    <div className="relative flex size-full flex-col overflow-hidden rounded-b-2xl bg-card">
      <DocumentViewerToolbar
        leftContent={
          stats ? (
            <span className="inline-block text-xs text-muted-foreground/80">
              {stats.words.toLocaleString()} words · {stats.readingTime} min read
            </span>
          ) : null
        }
        zoom={zoom}
        minZoom={80}
        maxZoom={140}
        fitWidth={fitWidth}
        printTitle="Print document"
        onZoomIn={() => setZoom((z) => Math.min(z + 10, 140))}
        onZoomOut={() => setZoom((z) => Math.max(z - 10, 80))}
        onResetZoom={() => {
          setZoom(100);
          setFitWidth(false);
        }}
        onToggleFitWidth={() => setFitWidth((prev) => !prev)}
        onPrint={handlePrint}
      />

      <div className="relative min-h-0 flex-1 overflow-auto p-4 sm:p-8">
        {loading && (
          <div className="flex size-full flex-col items-center justify-center py-24">
            <Spinner className="size-6 text-primary" />
          </div>
        )}

        {error ? (
          <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-border/80 bg-background p-8 text-center shadow-xs">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground">
              <IconFileText className="size-7" />
            </div>
            <h4 className="mt-4 text-base font-semibold text-foreground">
              {title}
            </h4>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {error.includes("PK") ||
              error.includes("zip") ||
              error.includes("binary")
                ? "This document contains custom binary formatting or macros."
                : error}
            </p>
            {content && content.trim().length > 0 && (
              <div className="mt-4 max-h-56 w-full overflow-auto rounded-lg bg-muted/40 p-3 text-left font-mono text-[11px] whitespace-pre-wrap select-text">
                {content}
              </div>
            )}
          </div>
        ) : (
          <div
            className="mx-auto flex justify-center transition-all duration-150"
            style={{ width: "100%", maxWidth: fitWidth ? "900px" : "720px" }}
          >
            <article
              ref={docBodyRef}
              style={{ fontSize: `${zoom}%` }}
              className={cn(
                "w-full rounded-md border border-border/70 bg-white text-zinc-900 transition-shadow select-text",
                "dark:border-border/40 dark:bg-zinc-900 dark:text-zinc-100",
                "p-6 sm:p-12",
                "typeset",
              )}
            >
              {htmlContent ? (
                <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
              ) : (
                <div
                  ref={containerRef}
                  className="[&_.docx-document]:bg-transparent [&_.docx-document]:p-0 [&_.docx-wrapper]:bg-transparent"
                />
              )}
            </article>
          </div>
        )}
      </div>
    </div>
  );
}
