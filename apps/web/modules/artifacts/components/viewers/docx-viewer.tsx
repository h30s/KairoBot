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

