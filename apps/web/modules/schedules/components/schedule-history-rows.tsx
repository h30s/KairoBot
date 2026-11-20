"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Clock2 } from "reicon-react"

export interface QueuedInput {
  scheduledTaskName?: string
  prompt?: string
  scheduledFor?: string
}

export function formatWhen(value?: string) {
  if (!value) return "Pending execution"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Pending execution"
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function GroupLabel({
  children,
  count,
}: {
  children: React.ReactNode
  count: number
}) {
  return (
    <h3 className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      {children}
      <span className="rounded-full bg-muted px-1.5 py-px text-[10px] text-foreground">
        {count}
      </span>
    </h3>
  )
}

interface HistoryRowProps {
  name: string
  prompt: string
  status: "completed" | "failed" | "cancelled"
  completedAt?: string | Date | null
  error?: string | null
  onClick: () => void
}

export function HistoryRow({
  name,
  prompt,
  status,
  completedAt,
  error,
  onClick,
}: HistoryRowProps) {
  const isFailed = status === "failed"
  const isCancelled = status === "cancelled"

