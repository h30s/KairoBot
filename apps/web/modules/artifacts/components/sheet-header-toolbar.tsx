"use client"

import { Button, buttonVariants } from "@kairobot/ui/components/button"
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from "@kairobot/ui/components/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@kairobot/ui/components/dropdown-menu"
import { SheetDescription, SheetTitle } from "@kairobot/ui/components/sheet"
import { Tabs, TabsList, TabsTrigger } from "@kairobot/ui/components/tabs"
import {
  IconArrowsDiagonal,
  IconArrowsDiagonalMinimize2,
  IconCheck,
  IconChevronDown,
  IconCode,
  IconDownload,
  IconEye,
  IconX,
} from "@tabler/icons-react"
import * as React from "react"
import type { ParsedArtifact } from "../parser"
import { type View, slugify } from "./sheet-common"

interface SheetHeaderToolbarProps {
  artifact: ParsedArtifact
  view: View
  onViewChange: (view: View) => void
  copied: boolean
  maximized: boolean
  onToggleMaximize: () => void
  onClose: () => void
  onCopy: () => void
  onDownload: () => void
  onDownloadPng?: () => void
  onExportPdf: () => void
  onExportDocx: () => void
  onPublish?: (artifact: ParsedArtifact) => void
  isMarkdownDoc: boolean
  typeLabel: string
  hasCode: boolean
}

export function SheetHeaderToolbar({
  artifact,
  view,
  onViewChange,
  copied,
  maximized,
  onToggleMaximize,
  onClose,
  onCopy,
  onDownload,
  onDownloadPng,
  onExportPdf,
  onExportDocx,
  onPublish,
  isMarkdownDoc,
  typeLabel,
  hasCode,
}: SheetHeaderToolbarProps) {
  const isFileArtifact = artifact.type === "file"

  return (
    <div className="flex items-center gap-3 rounded-t-[24px] border-b border-line bg-panel px-3 py-2">
      {hasCode ? (
        <Tabs
          value={view}
          onValueChange={(val) => onViewChange(val as View)}
          className="shrink-0"
        >
          <TabsList className="h-fit! px-1!">
            <TabsTrigger
              className="size-6"
              value="preview"
              aria-label="Preview"
              title="Preview"
            >
              <IconEye />
            </TabsTrigger>
            <TabsTrigger
              className="size-6"
              value="code"
              aria-label="Code"
              title="Code"
            >
              <IconCode />
            </TabsTrigger>
          </TabsList>
        </Tabs>
      ) : (
        <div />
      )}

      <div className="flex min-w-0 flex-1 items-baseline gap-1.5">
        <SheetTitle className="truncate text-[13px] font-medium">
          {artifact.title}
        </SheetTitle>
        <SheetDescription className="sr-only">
          {typeLabel} artifact preview and source code
        </SheetDescription>
      </div>

