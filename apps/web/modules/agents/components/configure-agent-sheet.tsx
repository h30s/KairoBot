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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@kairobot/ui/components/tabs"
import { IconTrash } from "@tabler/icons-react"
import { useQueryClient } from "@tanstack/react-query"
import * as React from "react"
import {
  useAgentToolsQuery,
  useAvailableModelsQuery,
  useToggleAgentToolMutation,
  useUpdateAgentMutation,
} from "../queries"
import type { Agent } from "../types"
import { ConfigureAgentGeneralTab } from "./configure-agent-general-tab"
import { ConfigureAgentToolsTab } from "./configure-agent-tools-tab"
import { DeleteAgentDialog } from "./delete-agent-dialog"

interface ConfigureAgentSheetProps {
  agent: Agent | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const SCROLL_CLASS =
  "min-h-0 flex-1 overflow-y-auto overscroll-contain " +
  "[scrollbar-gutter:stable] [scrollbar-width:thin] " +
  "[scrollbar-color:color-mix(in_oklab,currentColor_25%,transparent)_transparent]"

export function ConfigureAgentSheet({
  agent,
  open,
  onOpenChange,
}: ConfigureAgentSheetProps) {
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [instructions, setInstructions] = React.useState("")
  const [model, setModel] = React.useState("google/gemini-2.5-flash")
  const [saveSuccess, setSaveSuccess] = React.useState(false)
  const [saveError, setSaveError] = React.useState<string | null>(null)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false)

  const [selectedProvider, setSelectedProvider] =
    React.useState<string>("google")

  const { data: availableModels = [] } = useAvailableModelsQuery(open)

  const modelsByProvider = React.useMemo(() => {
    const groups: Record<string, typeof availableModels> = {}
    for (const m of availableModels) {
      const p = m.provider || m.id.split("/")[0] || "other"
      if (!groups[p]) groups[p] = []
      groups[p].push(m)
    }
    return groups
  }, [availableModels])

  const providerKeys = Object.keys(modelsByProvider)

  const { data: tools = [], isLoading: isLoadingTools } = useAgentToolsQuery(
    agent?.id,
    open
  )

  const queryClient = useQueryClient()
  const updateMutation = useUpdateAgentMutation(agent?.id)
  const toggleToolMutation = useToggleAgentToolMutation(agent?.id)

  React.useEffect(() => {
    if (agent) {
      setName(agent.name)
      setDescription(agent.description || "")
      setInstructions(agent.instructions)
      setModel(agent.model)
      const agentProvider = agent.model.split("/")[0] || "google"
      setSelectedProvider(agentProvider)
      setSaveSuccess(false)
      setSaveError(null)
    }
  }, [agent])

  React.useEffect(() => {
    if (providerKeys.length > 0 && !modelsByProvider[selectedProvider]) {
      setSelectedProvider(providerKeys[0] || "")
    }
  }, [providerKeys, selectedProvider, modelsByProvider])

  const currentProviderModels = modelsByProvider[selectedProvider] || []
  React.useEffect(() => {
    if (currentProviderModels.length > 0) {
      const hasCurrent = currentProviderModels.some((m) => m.id === model)
      if (!hasCurrent && currentProviderModels[0]) {
        setModel(currentProviderModels[0].id)
      }
    }
  }, [selectedProvider, currentProviderModels, model])

