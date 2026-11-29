"use client";

import { Button, buttonVariants } from "@kairobot/ui/components/button";
import {
  IconDownload,
  IconFile,
  IconFileSpreadsheet,
  IconFileText,
  IconFileTypePdf,
} from "@tabler/icons-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import type { ParsedArtifact } from "../parser";
import { DocxViewer } from "./viewers/docx-viewer";
import { HtmlDocumentViewer } from "./viewers/html-viewer";
import { MarkdownDocumentViewer } from "./viewers/markdown-viewer";
import { PdfViewer } from "./viewers/pdf-viewer";
import { SpreadsheetViewer } from "./viewers/spreadsheet-viewer";

export function FileViewer({
  artifact,
  onDownload,
}: {
  artifact: ParsedArtifact;
  onDownload: () => void;
}) {
  const ext = (
    artifact.fileType ||
    artifact.source?.split(".").pop() ||
    artifact.title?.split(".").pop() ||
    "file"
  ).toLowerCase();

  const isPdf = ext === "pdf";
  const isImage = ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext);
  const isSpreadsheet = ["xlsx", "xls", "csv"].includes(ext);

  const formattedSize = React.useMemo(() => {
    if (!artifact.size) return null;
    const num = Number(artifact.size);
    if (isNaN(num)) return artifact.size;
    if (num < 1024) return `${num} B`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
    return `${(num / (1024 * 1024)).toFixed(1)} MB`;
  }, [artifact.size]);

  if (isPdf && (artifact.source || artifact.content)) {
    return (
      <PdfViewer
        source={artifact.source}
        content={artifact.content}
        title={artifact.title}
        onDownload={onDownload}
      />
    );
  }

  if (isImage && (artifact.source || artifact.content)) {
    const imgSrc =
      artifact.source ||
      (artifact.content.startsWith("data:")
        ? artifact.content
        : `data:image/${ext};base64,${artifact.content}`);
    return (
      <div className="flex size-full items-center justify-center overflow-auto bg-sidebar p-6">
        <img
          src={imgSrc}
          alt={artifact.title}
          className="max-h-full max-w-full rounded-md border border-border object-contain shadow-sm"
        />
      </div>
    );
  }

  if (
    (ext === "docx" || ext === "doc") &&
    (artifact.source || artifact.content)
  ) {
    return (
      <DocxViewer
        source={artifact.source}
        content={artifact.content}
        title={artifact.title}
        onDownload={onDownload}
      />
    );
  }

  if (isSpreadsheet && (artifact.source || artifact.content)) {
    return (
      <SpreadsheetViewer
        source={artifact.source}
        content={artifact.content}
        ext={ext}
        onDownload={onDownload}
      />
    );
  }

  if (
    (ext === "html" || ext === "htm") &&
    (artifact.source || artifact.content)
  ) {
    return (
      <HtmlDocumentViewer
        source={artifact.source}
        content={artifact.content}
        title={artifact.title}
        ext={ext}
        onDownload={onDownload}
      />
    );
  }

