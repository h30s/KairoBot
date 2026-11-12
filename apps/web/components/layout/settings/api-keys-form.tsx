"use client";

import { Button } from "@kairobot/ui/components/button";
import { Input } from "@kairobot/ui/components/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@kairobot/ui/components/native-select";
import { Spinner } from "@kairobot/ui/components/spinner";
import * as React from "react";
import {
  Check,
  Eye as IconEye,
  EyeOff as IconEyeOff,
  Refresh,
} from "reicon-react";
import type { FetchedModelOption } from "./api-keys-constants";
import { type Feedback, StatusMessage } from "./settings-shared";

interface ApiKeysFormProps {
  displayName: string;
  providerSlug: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  editingSlug: string | null;
  fetchedModels: FetchedModelOption[];
  useCustomModelInput: boolean;
  checking: boolean;
  saving: boolean;
  feedback: Feedback | null;
  onDisplayNameChange: (value: string) => void;
  onBaseUrlChange: (value: string) => void;
  onApiKeyChange: (value: string) => void;
  onModelChange: (value: string) => void;
  onToggleCustomModel: () => void;
  onCheckEndpoint: () => void;
  onCancelEdit: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ApiKeysForm({
  displayName,
  providerSlug,
  baseUrl,
  apiKey,
  model,
  editingSlug,
  fetchedModels,
  useCustomModelInput,
  checking,
  saving,
  feedback,
  onDisplayNameChange,
  onBaseUrlChange,
  onApiKeyChange,
  onModelChange,
  onToggleCustomModel,
  onCheckEndpoint,
  onCancelEdit,
  onSubmit,
}: ApiKeysFormProps) {
  const [revealed, setRevealed] = React.useState(false);

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-[16px] bg-control p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[14px] font-medium text-ink">
          {editingSlug
            ? `Edit "${displayName || editingSlug}"`
            : "Add API provider"}
        </p>
        {editingSlug && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-[12px] text-ink-tertiary transition-colors hover:text-ink"
          >
            Cancel edit
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="provider-name"
            className="block text-[12px] font-medium text-ink-secondary"
          >
            Provider name
          </label>
          <Input
            id="provider-name"
            value={displayName}
            onChange={(e) => onDisplayNameChange(e.target.value)}
            placeholder="e.g. My OpenRouter, Ollama, OpenAI"
            className="bg-panel"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="provider-baseurl"
            className="block text-[12px] font-medium text-ink-secondary"
          >
            API Endpoint (Base URL)
          </label>
          <Input
            id="provider-baseurl"
            type="url"
            value={baseUrl}
            onChange={(e) => onBaseUrlChange(e.target.value)}
            placeholder="https://api.openai.com/v1"
            className="bg-panel font-mono text-[12.5px]"
            required
          />
        </div>
      </div>

