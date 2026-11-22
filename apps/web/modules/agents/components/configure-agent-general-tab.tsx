"use client"

import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@kairobot/ui/components/field"
import { Input } from "@kairobot/ui/components/input"
import {
  NativeSelect,
  NativeSelectOption,
} from "@kairobot/ui/components/native-select"
import { Textarea } from "@kairobot/ui/components/textarea"
import { IconCheck } from "@tabler/icons-react"
import * as React from "react"

export const PROVIDER_LABELS: Record<string, string> = {
  google: "Google Gemini",
  openai: "OpenAI",
  anthropic: "Anthropic Claude",
  deepseek: "DeepSeek",
  groq: "Groq",
  xai: "xAI Grok",
  openrouter: "OpenRouter",
}

interface ConfigureAgentGeneralTabProps {
  name: string
  setName: (name: string) => void
  description: string
  setDescription: (description: string) => void
  instructions: string
  setInstructions: (instructions: string) => void
  model: string
  setModel: (model: string) => void
  selectedProvider: string
  setSelectedProvider: (provider: string) => void
  providerKeys: string[]
  modelsByProvider: Record<
    string,
    Array<{ id: string; displayName?: string; description?: string }>
  >
  currentProviderModels: Array<{
    id: string
    displayName?: string
    description?: string
  }>
  saveSuccess: boolean
  saveError: string | null
  onSubmit: (e: React.FormEvent) => void
}

export function ConfigureAgentGeneralTab({
  name,
  setName,
  description,
  setDescription,
  instructions,
  setInstructions,
  model,
  setModel,
  selectedProvider,
  setSelectedProvider,
  providerKeys,
  modelsByProvider,
  currentProviderModels,
  saveSuccess,
  saveError,
  onSubmit,
}: ConfigureAgentGeneralTabProps) {
  return (
    <form
      id="configure-agent-form"
      onSubmit={onSubmit}
      className="space-y-4 pb-4"
    >
      {saveSuccess && (
        <div className="flex items-center gap-2 rounded-[12px] bg-success/10 px-3.5 py-2.5 text-xs text-success ring-1 ring-success/20">
          <IconCheck className="size-3.5" />
          Configuration saved.
        </div>
      )}

