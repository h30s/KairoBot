"use client"

import { Spinner } from "@kairobot/ui/components/spinner"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@kairobot/ui/components/input-group"
import * as React from "react"
import { Search } from "reicon-react"
import { useAgentsQuery } from "@/modules/agents/queries"
import {
  useDeleteScheduleMutation,
  useSchedulesQuery,
  useUpdateScheduleMutation,
} from "../queries"
import type { ScheduleItem } from "../types"
import { ScheduleDetailsDialog } from "./schedule-details-dialog"
import { ScheduleRow } from "./schedule-row"
import { SchedulesEmptyState } from "./schedules-empty-state"
import { Blobatar } from "@kairobot/ui/components/ui/blobatar"

export function SchedulesDialogContent({
  onOpenChange,
  onSelectSchedule,
}: {
  onOpenChange?: (open: boolean) => void
  onSelectSchedule?: (schedule: ScheduleItem) => void
}) {
  const { data: schedules = [], isLoading } = useSchedulesQuery()
  const { data: agents = [] } = useAgentsQuery()
  const [selectedSchedule, setSelectedSchedule] =
    React.useState<ScheduleItem | null>(null)
  const [search, setSearch] = React.useState("")

  const toggleMutation = useUpdateScheduleMutation()
  const deleteMutation = useDeleteScheduleMutation()

  const handleToggle = (schedule: ScheduleItem) => {
    toggleMutation.mutate({
      id: schedule.id,
      data: { status: schedule.status === "active" ? "paused" : "active" },
    })
  }

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id)
  }

  const agentMap = React.useMemo(() => {
    const map = new Map<string, string>()
    for (const a of agents) {
      map.set(a.id, a.name)
    }
    return map
  }, [agents])

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return schedules
    return schedules.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.prompt.toLowerCase().includes(q) ||
        s.cronExpression.toLowerCase().includes(q) ||
        (agentMap.get(s.agentId) || "").toLowerCase().includes(q)
    )
  }, [schedules, search, agentMap])

  const groupedByAgent = React.useMemo(() => {
    const groups: Array<{
      agentId: string
      agentName: string
      items: ScheduleItem[]
    }> = []
    const map = new Map<string, ScheduleItem[]>()

    for (const item of filtered) {
      const list = map.get(item.agentId) || []
      list.push(item)
      map.set(item.agentId, list)
    }

    for (const [agentId, items] of map.entries()) {
      const agentName = agentMap.get(agentId) || "Unnamed Agent"
      groups.push({ agentId, agentName, items })
    }

    return groups.sort((a, b) => a.agentName.localeCompare(b.agentName))
  }, [filtered, agentMap])

