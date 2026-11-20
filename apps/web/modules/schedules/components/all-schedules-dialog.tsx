"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@kairobot/ui/components/dialog"
import * as React from "react"
import type { ScheduleItem } from "../types"
import { useSchedulesStream } from "../hooks/use-schedules-stream"
import { ScheduleDetailsDialog } from "./schedule-details-dialog"
import { SchedulesDialogContent } from "./schedules-dialog-content"

interface AllSchedulesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AllSchedulesDialog({
  open,
  onOpenChange,
}: AllSchedulesDialogProps) {
  const [selectedSchedule, setSelectedSchedule] =
    React.useState<ScheduleItem | null>(null)

  useSchedulesStream({ enabled: open || Boolean(selectedSchedule) })

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex! max-h-[min(680px,calc(100dvh-48px))] flex-col gap-0 overflow-hidden rounded-[28px]! bg-app p-0! sm:max-w-3xl">
          <DialogHeader className="border-b border-line px-6 pt-6 pb-4">
            <DialogTitle className="text-[18px] font-semibold tracking-[-0.01em] text-ink">
              Schedules
            </DialogTitle>
            <DialogDescription className="text-[13px] text-ink-tertiary">
              All recurring tasks and routines across your workspace.
            </DialogDescription>
          </DialogHeader>

          <SchedulesDialogContent
            onOpenChange={onOpenChange}
            onSelectSchedule={(schedule) => {
              setSelectedSchedule(schedule)
              onOpenChange(false)
            }}
          />
        </DialogContent>
      </Dialog>

      <ScheduleDetailsDialog
        schedule={selectedSchedule}
        onOpenChange={(open) => {
          if (!open) {
            onOpenChange(true)
          }
          setSelectedSchedule(null)
        }}
      />
    </>
  )
}
