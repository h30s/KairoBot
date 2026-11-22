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

  const hasQuery = search.trim().length > 0
  const activeCount = filtered.filter((s) => s.status === "active").length

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-3.5">
        <InputGroup className="h-9.5 flex-1 rounded-full! border border-line bg-control shadow-none! ring-0">
          <InputGroupAddon>
            <Search className="text-ink-tertiary" />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search by name, instruction, or agent"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-[13px]"
          />
        </InputGroup>

        {!isLoading && schedules.length > 0 && (
          <p className="shrink-0 text-[12px] text-ink-tertiary tabular-nums">
            {filtered.length} {filtered.length === 1 ? "schedule" : "schedules"}
            {" · "}
            {activeCount} active
          </p>
        )}
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Spinner className="size-5" />
          </div>
        ) : schedules.length === 0 ? (
          <div className="p-8">
            <SchedulesEmptyState />
          </div>
        ) : groupedByAgent.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center gap-1 px-8 text-center">
            <p className="text-base font-medium text-foreground">
              No matches for “{search.trim()}”
            </p>
            <p className="text-sm text-muted-foreground">
              Try a different name, agent, or part of the instruction.
            </p>
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-3 rounded-lg px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="space-y-5 p-6">
            {groupedByAgent.map((group) => (
              <section key={group.agentId} aria-label={group.agentName}>
                <header className="mb-2 flex items-center gap-2 px-1">
                  <Blobatar
                    name={group.agentName}
                    className="size-6! rounded-[8px]!"
                  />
                  <h3 className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-ink">
                    {group.agentName}
                  </h3>
                  <span className="rounded-full bg-menu-active px-2 py-0.5 text-[11px] text-ink-secondary tabular-nums">
                    {group.items.length}
                  </span>
                </header>

                <div className="divide-y divide-line overflow-hidden rounded-[14px] bg-control">
                  {group.items.map((schedule) => (
                    <ScheduleRow
                      key={schedule.id}
                      schedule={schedule}
                      toggling={toggleMutation.isPending}
                      deleting={deleteMutation.isPending}
                      onToggle={handleToggle}
                      onDelete={handleDelete}
                      onSelect={onSelectSchedule ?? setSelectedSchedule}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {!onSelectSchedule && (
        <ScheduleDetailsDialog
          schedule={selectedSchedule}
          onOpenChange={(open) => {
            if (!open) {
              onOpenChange?.(true)
            }
            setSelectedSchedule(null)
          }}
        />
      )}
    </div>
  )
}
