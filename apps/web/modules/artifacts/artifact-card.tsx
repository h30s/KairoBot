"use client"

import { Button } from "@kairobot/ui/components/button"
import { Spinner } from "@kairobot/ui/components/spinner"
import * as React from "react"
import { cn } from "@/lib/utils"
import { useArtifact } from "./artifact-context"
import {
  type ArtifactCardProps,
  ArtifactIcon,
  TYPE_LABEL,
} from "./components/artifact-card-common"
import { InlineArtifact } from "./components/inline-artifact"

export * from "./artifact-context"
export {
  type ArtifactCardProps,
  ArtifactIcon,
  ArtifactPreview,
  useCopy,
  useThumbnailFrame,
} from "./components/artifact-card-common"

export function SharedArtifactCard({
  artifact,
  onClick,
  className,
}: ArtifactCardProps & { className?: string }) {
  const artifactCtx = useArtifact()
  const isStreaming = artifact.isStreaming
  const isOpen = artifactCtx?.isOpen(artifact) ?? false
  const isFile = artifact.type === "file"

  const title =
    artifact.title ||
    (isFile
      ? "Untitled File"
      : `Untitled ${TYPE_LABEL[artifact.type] ?? artifact.type}`)

  const subtitle = React.useMemo(() => {
    if (isFile) {
      return (
        artifact.fileType ||
        artifact.source?.split(".").pop() ||
        artifact.title?.split(".").pop() ||
        "file"
      ).toUpperCase()
    }
    return (TYPE_LABEL[artifact.type] ?? artifact.type).toUpperCase()
  }, [
    isFile,
    artifact.type,
    artifact.fileType,
    artifact.source,
    artifact.title,
  ])

  const handleClick = React.useCallback(() => {
    if (artifactCtx) {
      artifactCtx.toggleArtifact(artifact)
    } else {
      onClick()
    }
  }, [artifactCtx, artifact, onClick])

