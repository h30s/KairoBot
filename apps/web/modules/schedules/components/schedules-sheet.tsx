"use client"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@kairobot/ui/components/sheet"
import { Spinner } from "@kairobot/ui/components/spinner"
import * as React from "react"
import { cn } from "@/lib/utils"
import { useAgentStream } from "@/modules/agents/hooks/use-agent-stream"
import { useRunsQuery } from "@/modules/runs/queries"
import type { RunRecord } from "@/modules/runs/types"
import {
  useDeleteScheduleMutation,
  useSchedulesQuery,
  useUpdateScheduleMutation,
} from "../queries"
import type { ScheduleItem } from "../types"
import { Calendar2 as Calendar2Newicons } from "reicon-react"
import { ScheduleRow } from "./schedule-row"
import {
  GroupLabel,
  HistoryRow,
  type QueuedInput,
  QueuedRow,
} from "./schedule-history-rows"
import { ScheduleDetailsDialog } from "./schedule-details-dialog"
import { ScheduleRunDialog } from "./schedule-run-dialog"
import { SchedulesEmptyState } from "./schedules-empty-state"

interface SchedulesSheetProps {
  agentId: string | null
  agentName?: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const SCROLL_CLASS =
  "min-h-0 flex-1 overflow-y-auto overscroll-contain " +
  "[scrollbar-gutter:stable] [scrollbar-width:thin] " +
  "[scrollbar-color:color-mix(in_oklab,currentColor_25%,transparent)_transparent]"

export function SchedulesSheet({
  agentId,
  agentName,
  open,
  onOpenChange,
}: SchedulesSheetProps) {
  useAgentStream({
    agentId,
    enabled: open,
  })

  const { data: schedules = [], isLoading: isLoadingSchedules } =
    useSchedulesQuery(agentId, {
      enabled: open,
      refetchInterval: false,
    })

  const { data: allRuns = [], isLoading: isLoadingRuns } = useRunsQuery(
    agentId,
    {
      enabled: open,
      refetchInterval: false,
    }
  )

  const queuedReminders = React.useMemo(
    () =>
      allRuns.filter(
        (r) => r.triggerType === "schedule" && r.status === "queued"
      ),
    [allRuns]
  )

  const pastExecutions = React.useMemo(
    () =>
      allRuns
        .filter(
          (r) =>
            r.triggerType === "schedule" &&
            (r.status === "completed" ||
              r.status === "failed" ||
              r.status === "cancelled")
        )
        .slice(0, 10),
    [allRuns]
  )

  const updateScheduleMutation = useUpdateScheduleMutation(agentId)
  const deleteScheduleMutation = useDeleteScheduleMutation(agentId)

  const handleToggleStatus = React.useCallback(
    (schedule: ScheduleItem) => {
      updateScheduleMutation.mutate({
        id: schedule.id,
        data: { status: schedule.status === "active" ? "paused" : "active" },
      })
    },
    [updateScheduleMutation]
  )

  const handleDelete = React.useCallback(
    (id: string) => deleteScheduleMutation.mutate(id),
    [deleteScheduleMutation]
  )

  const [selectedSchedule, setSelectedSchedule] =
    React.useState<ScheduleItem | null>(null)
  const [selectedRun, setSelectedRun] = React.useState<RunRecord | null>(null)

