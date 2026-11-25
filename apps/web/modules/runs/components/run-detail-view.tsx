"use client"

import { Button } from "@kairobot/ui/components/button"
import { Spinner } from "@kairobot/ui/components/spinner"
import { IconArrowLeft, IconPlayerStop } from "@tabler/icons-react"
import { Markdown } from "@/components/shared/markdown"
import { useQueryClient } from "@tanstack/react-query"
import { useRunStream } from "../hooks/use-run-stream"
import { runKeys, useCancelRunMutation, useRunDetailQuery } from "../queries"
import {
  formatDuration,
  formatTimestamp,
  getInputText,
  getOutputText,
} from "../utils"
import { ExecutionStepsCard } from "./execution-steps-card"
import { RunStatusBadge } from "./run-status-badge"

interface RunDetailViewProps {
  runId: string
  agentId: string | null
  onBack: () => void
}

export function RunDetailView({ runId, agentId, onBack }: RunDetailViewProps) {
  const queryClient = useQueryClient()
  const { data, isLoading } = useRunDetailQuery(runId, {
    refetchInterval: false,
  })

  const isRunning =
    data?.run?.status === "queued" || data?.run?.status === "running"

  const {
    streamingText,
    streamingSteps,
    status: streamStatus,
  } = useRunStream({
    runId: isRunning ? runId : null,
    onDone: () => {
      queryClient.invalidateQueries({ queryKey: runKeys.detail(runId) })
      if (agentId) {
        queryClient.invalidateQueries({ queryKey: runKeys.byAgent(agentId) })
      }
    },
    onStatus: (st) => {
      if (
        st.status === "completed" ||
        st.status === "failed" ||
        st.status === "cancelled"
      ) {
        queryClient.invalidateQueries({ queryKey: runKeys.detail(runId) })
        if (agentId) {
          queryClient.invalidateQueries({ queryKey: runKeys.byAgent(agentId) })
        }
      }
    },
  })

  const cancelMutation = useCancelRunMutation(agentId)

  if (isLoading || !data) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner className="size-5" />
      </div>
    )
  }

