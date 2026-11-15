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

      <div className="space-y-1.5">
        <label
          htmlFor="provider-apikey"
          className="block text-[12px] font-medium text-ink-secondary"
        >
          API Key{" "}
          <span className="font-normal text-ink-tertiary">
            {editingSlug
              ? "(leave blank to keep saved key)"
              : "(optional for localhost)"}
          </span>
        </label>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Input
              id="provider-apikey"
              type={revealed ? "text" : "password"}
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder={
                editingSlug
                  ? "Enter new key to replace saved one"
                  : "sk-..."
              }
              autoComplete="off"
              className="bg-panel pr-9 font-mono text-[12.5px]"
            />
            <button
              type="button"
              onClick={() => setRevealed((v) => !v)}
              aria-label={revealed ? "Hide key" : "Show key"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-tertiary transition-colors hover:text-ink"
            >
              {revealed ? (
                <IconEyeOff className="size-4" />
              ) : (
                <IconEye className="size-4" />
              )}
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={onCheckEndpoint}
            disabled={checking || !baseUrl.trim()}
            className="shrink-0 bg-raised hover:bg-raised-hover"
          >
            {checking ? (
              <Spinner className="size-3.5" />
            ) : (
              <Refresh className="size-3.5" />
            )}
            Check &amp; fetch models
          </Button>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="provider-model"
            className="block text-[12px] font-medium text-ink-secondary"
          >
            Default model
          </label>
          {fetchedModels.length > 0 && (
            <button
              type="button"
              onClick={onToggleCustomModel}
              className="text-[11.5px] text-ink-tertiary transition-colors hover:text-ink"
            >
              {useCustomModelInput
                ? `Pick from ${fetchedModels.length} fetched`
                : "Enter custom model ID"}
            </button>
          )}
        </div>

        {fetchedModels.length > 0 && !useCustomModelInput ? (
          <NativeSelect
            id="provider-model"
            value={model}
            onChange={(e) => onModelChange(e.target.value)}
            className="w-full rounded-[12px] bg-panel text-[13px]"
          >
            {fetchedModels.map((m) => (
              <NativeSelectOption key={m.id} value={m.id}>
                {m.displayName === m.id ? m.id : `${m.displayName} (${m.id})`}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        ) : (
          <Input
            id="provider-model"
            value={model}
            onChange={(e) => onModelChange(e.target.value)}
            placeholder="e.g. gpt-4o-mini, llama3.2, deepseek-chat"
            className="bg-panel font-mono text-[12.5px]"
          />
        )}
      </div>

      {feedback && (
        <StatusMessage type={feedback.type}>{feedback.message}</StatusMessage>
      )}

      <div className="flex items-center justify-between gap-3 pt-1">
        <p className="text-[11.5px] text-ink-tertiary">
          Validated live before saving. Encrypted in database.
        </p>
        <Button
          type="submit"
          disabled={
            saving ||
            !baseUrl.trim() ||
            (!displayName.trim() && !providerSlug.trim())
          }
          className="shrink-0"
        >
          {saving ? (
            <Spinner className="size-3.5" />
          ) : (
            <Check className="size-3.5" />
          )}
          Verify &amp; save
        </Button>
      </div>
    </form>
  );
}
