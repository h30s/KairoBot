"use client"

import { Button } from "@kairobot/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@kairobot/ui/components/sheet"
import { Spinner } from "@kairobot/ui/components/spinner"
import { IconChevronRight, IconHistory } from "@tabler/icons-react"
import * as React from "react"
import { useRunsStream } from "../hooks/use-runs-stream"
import { runKeys, useRunsQuery } from "../queries"
import { formatDuration, formatTimestamp, getInputText } from "../utils"
import { RunDetailView } from "./run-detail-view"
import { RunStatusBadge } from "./run-status-badge"
import { useQueryClient } from "@tanstack/react-query"

interface RunHistorySheetProps {
  agentId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedRunId?: string | null
  onSelectRunId?: (runId: string | null) => void
}

const SCROLL_CLASS =
  "min-h-0 flex-1 overflow-y-auto overscroll-contain " +
  "[scrollbar-gutter:stable] [scrollbar-width:thin] " +
  "[scrollbar-color:color-mix(in_oklab,currentColor_25%,transparent)_transparent]"

export function RunHistorySheet({
  agentId,
  open,
  onOpenChange,
  selectedRunId: externalSelectedRunId,
  onSelectRunId,
}: RunHistorySheetProps) {
  const [internalRunId, setInternalRunId] = React.useState<string | null>(null)

  const activeRunId =
    externalSelectedRunId !== undefined ? externalSelectedRunId : internalRunId

  const handleSelectRun = React.useCallback(
    (id: string | null) => {
      if (onSelectRunId) {
        onSelectRunId(id)
      } else {
        setInternalRunId(id)
      }
    },
    [onSelectRunId]
  )

  const queryClient = useQueryClient()

  useRunsStream({
    agentId,
    enabled: open,
    onRunCreated: () => {
      if (agentId) {
        queryClient.invalidateQueries({ queryKey: runKeys.byAgent(agentId) })
      }
    },
    onRunStatus: (event) => {
      if (agentId) {
        queryClient.invalidateQueries({ queryKey: runKeys.byAgent(agentId) })
        if (event.runId) {
          queryClient.invalidateQueries({
            queryKey: runKeys.detail(event.runId),
          })
        }
      }
    },
  })

