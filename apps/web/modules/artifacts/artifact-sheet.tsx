"use client"

import { Sheet, SheetContent } from "@kairobot/ui/components/sheet"
import * as React from "react"
import { cn } from "@/lib/utils"
import type { ParsedArtifact } from "./parser"
import { SheetCodeEditor } from "./components/sheet-code-editor"
import {
  type View,
  FILE_META,
  highlight,
  slugify,
} from "./components/sheet-common"
import {
  exportMarkdownAsDocx,
  exportMarkdownAsPdf,
} from "./components/sheet-export-utils"
import { downloadSvgAsPng } from "./components/inline-artifact"
import { SheetHeaderToolbar } from "./components/sheet-header-toolbar"
import { SheetPreview } from "./components/sheet-preview"

export interface ArtifactSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  artifact: ParsedArtifact | null
  onPublish?: (artifact: ParsedArtifact) => void
}

export function ArtifactSheet({
  open,
  onOpenChange,
  artifact,
  onPublish,
}: ArtifactSheetProps) {
  const [view, setView] = React.useState<View>("preview")
  const [copied, setCopied] = React.useState(false)
  const [maximized, setMaximized] = React.useState(false)
  const copyTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    setView("preview")
  }, [artifact])

  React.useEffect(() => {
    return () => {
      if (copyTimeout.current) clearTimeout(copyTimeout.current)
    }
  }, [])

  const lines = React.useMemo(
    () =>
      artifact ? highlight(artifact.content, artifact.type !== "mermaid") : [],
    [artifact]
  )

  const handleCopy = React.useCallback(async () => {
    if (!artifact?.content) return
    try {
      await navigator.clipboard.writeText(artifact.content)
      setCopied(true)
      if (copyTimeout.current) clearTimeout(copyTimeout.current)
      copyTimeout.current = setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy code:", err)
    }
  }, [artifact])

  const handleDownload = React.useCallback(async () => {
    if (!artifact) return

    if (artifact.source) {
      try {
        const res = await fetch(artifact.source)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const blob = await res.blob()
        const blobUrl = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = blobUrl
        link.download = artifact.title
        document.body.appendChild(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
        return
      } catch {
        const link = document.createElement("a")
        const sep = artifact.source.includes("?") ? "&" : "?"
        link.href = artifact.source.includes("/api/screenshots/")
          ? `${artifact.source}${sep}download=1`
          : artifact.source
        link.download = artifact.title
        link.target = "_blank"
        link.rel = "noopener noreferrer"
        link.click()
        return
      }
    }

    const effectiveExt = (
      artifact.fileType ||
      artifact.title?.split(".").pop() ||
      artifact.type ||
      "txt"
    ).toLowerCase()

    if (effectiveExt === "pdf" && artifact.content) {
      try {
        await exportMarkdownAsPdf(artifact.content, artifact.title)
        return
      } catch (e) {
        console.warn("Client jsPDF export failed, falling back to text blob", e)
      }
    }

    if (
      (effectiveExt === "docx" || effectiveExt === "doc") &&
      artifact.content
    ) {
      try {
        await exportMarkdownAsDocx(artifact.content, artifact.title)
        return
      } catch (e) {
        console.warn("Client docx export failed, falling back", e)
      }
    }

