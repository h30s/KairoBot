"use client"

import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@kairobot/ui/components/attachment"
import * as React from "react"
import {
  DocumentText as IconDocumentText,
  CodeFile as IconFileCode,
  FilePdf as IconFileTypePdf,
} from "reicon-react"
import type { ParsedArtifact } from "@/modules/artifacts/parser"
import type { MessageAttachment } from "../../utils"
import { formatFileSize } from "../../utils"

interface UserAttachmentsProps {
  images: string[]
  attachments: MessageAttachment[]
  onOpenArtifact?: (artifact: ParsedArtifact) => void
}

export function UserAttachments({
  images,
  attachments,
  onOpenArtifact,
}: UserAttachmentsProps) {
  const handleOpenAttachment = React.useCallback(
    (att: MessageAttachment) => {
      if (!onOpenArtifact) return

      const ext = (
        att.name.includes(".") ? att.name.split(".").pop()! : "txt"
      ).toLowerCase()

      const artifact: ParsedArtifact = {
        id: `att-${att.path || att.name}-${Date.now()}`,
        type: "file",
        title: att.name,
        content: "",
        mode: "card",
        isStreaming: false,
        source: att.url,
        fileType: ext,
        size: att.sizeBytes ? String(att.sizeBytes) : undefined,
      }

      onOpenArtifact(artifact)
    },
    [onOpenArtifact]
  )

  const handleOpenImage = React.useCallback(
    (imgUrl: string, idx: number) => {
      if (!onOpenArtifact) return

      const filename = `Image ${idx + 1}`
      const basePart = imgUrl.split("?")[0] || ""
      const ext = basePart.split(".").pop()?.toLowerCase() || "png"

