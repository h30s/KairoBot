"use client"

import * as React from "react"
import {
  ChartSquare,
  Code,
  CodeFile,
  DocumentText,
  FilePdf,
  VectorSquare,
} from "reicon-react"
import type { ParsedArtifact } from "../parser"
import { HtmlSandbox, MermaidSandbox, SvgSandbox } from "../sandboxes"

export interface ArtifactCardProps {
  artifact: ParsedArtifact
  onClick: () => void
}

export const TYPE_LABEL: Record<string, string> = {
  html: "Interactive UI",
  svg: "SVG",
  mermaid: "Diagram",
  file: "File",
}

export const THUMB_SIZE: Record<string, { w: number; h: number }> = {
  html: { w: 1280, h: 800 },
  svg: { w: 640, h: 400 },
  mermaid: { w: 640, h: 400 },
}

export const MEDIA_CENTER =
  "flex items-center justify-center overflow-auto border-0 bg-background p-6 [&_svg]:max-h-full [&_svg]:max-w-full"

export function ArtifactIcon({
  type,
  fileType,
  className,
}: {
  type: ParsedArtifact["type"]
  fileType?: string
  className?: string
}) {
  if (type === "file") {
    const ext = fileType?.toLowerCase()
    if (ext === "pdf") {
      return <FilePdf className={className ?? "size-3"} />
    }
    if (ext === "xlsx" || ext === "xls" || ext === "csv" || ext === "sheet") {
      return <DocumentText className={className ?? "size-3"} />
    }
    if (
      ext === "json" ||
      ext === "js" ||
      ext === "ts" ||
      ext === "py" ||
      ext === "code"
    ) {
      return <CodeFile className={className ?? "size-3.5"} />
    }
    return <DocumentText className={className ?? "size-3.5"} />
  }

  switch (type) {
    case "svg":
      return <VectorSquare className={className ?? "size-3.5"} />

    case "mermaid":
      return <ChartSquare className={className ?? "size-3.5"} />

    default:
      return <Code className={className ?? "size-3.5"} />
  }
}

