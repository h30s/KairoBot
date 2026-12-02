"use client";

import { Button } from "@kairobot/ui/components/button";
import { Spinner } from "@kairobot/ui/components/spinner";
import {
  IconChevronLeft,
  IconChevronRight,
  IconFileTypePdf,
} from "@tabler/icons-react";
import * as React from "react";
import { DocumentViewerToolbar } from "./viewer-toolbar";
import { decodeBase64ToBytes, openPrintDocument } from "./viewer-utils";

interface PdfViewerProps {
  source?: string;
  content?: string;
  title: string;
  onDownload?: () => void;
}

export function PdfViewer({ source, content, title }: PdfViewerProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [numPages, setNumPages] = React.useState(0);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [zoom, setZoom] = React.useState(100);
  const [fitWidth, setFitWidth] = React.useState(false);

  const pdfDocRef = React.useRef<any>(null);
  const canvasRefs = React.useRef<Map<number, HTMLCanvasElement>>(new Map());
  const renderedPagesRef = React.useRef<Set<number>>(new Set());

  React.useEffect(() => {
    let active = true;

    async function loadPdf() {
      setLoading(true);
      setError(null);
      renderedPagesRef.current.clear();

      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

        let dataSrc: { data: Uint8Array } | null = null;
        if (source) {
          const res = await fetch(source);
          if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch PDF`);
          dataSrc = { data: new Uint8Array(await res.arrayBuffer()) };
        } else if (content) {
          const base64 = content.startsWith("data:")
            ? content.split(",")[1] || ""
            : content;
          try {
            dataSrc = { data: decodeBase64ToBytes(base64) };
          } catch {
            throw new Error("Invalid base64 PDF stream data");
          }
        }

        if (!dataSrc) throw new Error("No PDF source or binary stream provided");

        const pdf = await pdfjsLib.getDocument(dataSrc).promise;
        if (!active) return;

        pdfDocRef.current = pdf;
        setNumPages(pdf.numPages);
        setCurrentPage(1);
        setLoading(false);
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || "Failed to load and render PDF");
        setLoading(false);
      }
    }

    void loadPdf();

    return () => {
      active = false;
      pdfDocRef.current = null;
      renderedPagesRef.current.clear();
    };
  }, [source, content]);

  const renderPage = React.useCallback(
    async (pageNum: number) => {
      const pdf = pdfDocRef.current;
      const canvas = canvasRefs.current.get(pageNum);
      if (!pdf || !canvas) return;

      try {
        const page = await pdf.getPage(pageNum);
        const dpr =
          typeof window !== "undefined"
            ? Math.max(window.devicePixelRatio || 1, 2)
            : 2;
        const containerWidth = scrollContainerRef.current?.clientWidth || 800;
        const unscaledViewport = page.getViewport({ scale: 1.0 });
        const aspectRatio = unscaledViewport.height / unscaledViewport.width;

        const baseWidth = fitWidth
          ? Math.min(containerWidth - 48, 960)
          : Math.min(containerWidth - 64, 720) * (zoom / 100);
        const displayWidth = Math.max(300, Math.floor(baseWidth));
        const displayHeight = Math.floor(displayWidth * aspectRatio);

        const scale = displayWidth / unscaledViewport.width;
        const viewport = page.getViewport({ scale: scale * dpr });

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${displayWidth}px`;
        canvas.style.height = `${displayHeight}px`;
        canvas.style.maxWidth = "100%";

        const context = canvas.getContext("2d", { alpha: false });
        if (!context) return;

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: context, viewport }).promise;
        renderedPagesRef.current.add(pageNum);
      } catch (err) {
        console.warn(`Failed rendering PDF page ${pageNum}:`, err);
      }
    },
    [zoom, fitWidth],
  );

  React.useEffect(() => {
    if (!pdfDocRef.current || numPages === 0) return;
    for (let i = 1; i <= numPages; i++) {
      void renderPage(i);
    }
  }, [numPages, renderPage]);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const containerHeight = scrollContainerRef.current.clientHeight;
    const parentRect = scrollContainerRef.current.getBoundingClientRect();

    let activePage = 1;
    canvasRefs.current.forEach((canvas, pageNum) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.top - parentRect.top < containerHeight / 2) {
        activePage = pageNum;
      }
    });
    setCurrentPage(activePage);
  };

