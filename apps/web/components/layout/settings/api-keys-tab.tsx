"use client";

import { Spinner } from "@kairobot/ui/components/spinner";
import { cn } from "@kairobot/ui/lib/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { Plus } from "reicon-react";
import { getApiBaseUrl, getAuthHeaders } from "@/lib/api";
import {
  type ConfiguredKeyInfo,
  type FetchedModelOption,
  PROVIDER_PRESETS,
  type ProviderPreset,
} from "./api-keys-constants";
import { ApiKeysForm } from "./api-keys-form";
import { ProviderKeyRow } from "./provider-key-row";
import { type Feedback, GroupLabel, Panel } from "./settings-shared";

export type {
  ConfiguredKeyInfo,
  ProviderKeyMeta,
  SupportedLlmProvider,
} from "./api-keys-constants";
export { LLM_PROVIDERS } from "./api-keys-constants";

export function ApiKeysTab() {
  const queryClient = useQueryClient();

  const [displayName, setDisplayName] = React.useState("");
  const [providerSlug, setProviderSlug] = React.useState("");
  const [baseUrl, setBaseUrl] = React.useState("");
  const [apiKey, setApiKey] = React.useState("");
  const [model, setModel] = React.useState("");
  const [useCustomModelInput, setUseCustomModelInput] = React.useState(false);
  const [editingSlug, setEditingSlug] = React.useState<string | null>(null);

  const [fetchedModels, setFetchedModels] = React.useState<
    FetchedModelOption[]
  >([]);
  const [checking, setChecking] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<Feedback | null>(null);

  const { data: savedProviders = [], isLoading } = useQuery({
    queryKey: ["api-keys"],
    queryFn: async () => {
      const res = await fetch(`${getApiBaseUrl()}/api/api-keys`, {
        headers: getAuthHeaders(),
        credentials: "include",
      });
      if (!res.ok) return [] as ConfiguredKeyInfo[];
      const json = (await res.json()) as { keys?: ConfiguredKeyInfo[] };
      return json.keys ?? [];
    },
  });

  const refreshAll = React.useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["api-keys"] });
    queryClient.invalidateQueries({ queryKey: ["available-models"] });
  }, [queryClient]);

  const applyPreset = (preset: ProviderPreset) => {
    setEditingSlug(null);
    setProviderSlug(preset.provider);
    setDisplayName(preset.name);
    setBaseUrl(preset.baseUrl);
    setModel(preset.modelHint);
    setApiKey("");
    setFetchedModels([]);
    setUseCustomModelInput(false);
    setFeedback(null);
  };

  const resetForm = () => {
    setEditingSlug(null);
    setProviderSlug("");
    setDisplayName("");
    setBaseUrl("");
    setApiKey("");
    setModel("");
    setFetchedModels([]);
    setUseCustomModelInput(false);
    setFeedback(null);
  };

  const handleEditProvider = (cfg: ConfiguredKeyInfo) => {
    setEditingSlug(cfg.provider);
    setProviderSlug(cfg.provider);
    setDisplayName(cfg.displayName || cfg.provider);
    setBaseUrl(cfg.baseUrl || "");
    setModel(cfg.defaultModel || "");
    setApiKey("");
    setFetchedModels([]);
    setUseCustomModelInput(false);
    setFeedback(null);
  };

  const handleCheckEndpoint = async () => {
    if (!baseUrl.trim()) {
      setFeedback({
        type: "error",
        message: "Please enter an API endpoint (Base URL) first.",
      });
      return;
    }

    setChecking(true);
    setFeedback(null);

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/api-keys/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        credentials: "include",
        body: JSON.stringify({
          provider: providerSlug || displayName || undefined,
          baseUrl: baseUrl.trim(),
          apiKey: apiKey.trim() || undefined,
          model: undefined,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        valid?: boolean;
        baseUrl?: string;
        models?: FetchedModelOption[];
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.valid) {
        setFeedback({
          type: "error",
          message:
            data.error ||
            "Could not verify this endpoint and API key. Check your URL and key.",
        });
        return;
      }

      if (data.baseUrl) setBaseUrl(data.baseUrl);
      const list = data.models ?? [];
      setFetchedModels(list);

      if (list.length > 0) {
        setUseCustomModelInput(false);
        setModel((prev) =>
          prev && list.some((m) => m.id === prev) ? prev : (list[0]?.id ?? ""),
        );
      }

      setFeedback({
        type: "success",
        message:
          data.message ||
          `Endpoint verified (${list.length} model${list.length === 1 ? "" : "s"} found).`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Network error while checking endpoint.",
      });
    } finally {
      setChecking(false);
    }
  };

  const handleVerifyAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim() || providerSlug.trim();
    if (!cleanName) {
      setFeedback({
        type: "error",
        message: "Provider name is required (e.g. OpenAI, My Ollama, Proxy).",
      });
      return;
    }
    if (!baseUrl.trim()) {
      setFeedback({
        type: "error",
        message: "API Endpoint (Base URL) is required.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/api-keys`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        credentials: "include",
        body: JSON.stringify({
          provider: editingSlug || providerSlug || cleanName,
          displayName: cleanName,
          baseUrl: baseUrl.trim(),
          apiKey: apiKey.trim() || undefined,
          defaultModel: model.trim() || undefined,
          validate: true,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
        key?: ConfiguredKeyInfo;
      };

      if (!res.ok || !data.success) {
        setFeedback({
          type: "error",
          message:
            data.error ||
            "Validation failed — configuration was NOT saved. Please check your endpoint, key, and model.",
        });
        return;
      }

      refreshAll();
      setFeedback({
        type: "success",
        message: `Verified and saved "${cleanName}". This endpoint will now be used for its models.`,
      });
      setApiKey("");
      setEditingSlug(null);
      setFetchedModels([]);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to save provider.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <GroupLabel>Quick fill preset (or enter any custom endpoint)</GroupLabel>
        <div className="flex flex-wrap gap-1.5">
          {PROVIDER_PRESETS.map((preset) => {
            const active =
              providerSlug === preset.provider &&
              baseUrl.startsWith(preset.baseUrl);
            return (
              <button
                key={preset.provider}
                type="button"
                onClick={() => applyPreset(preset)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors",
                  active
                    ? "bg-action text-action-foreground"
                    : "bg-control text-ink-secondary hover:bg-raised-hover hover:text-ink",
                )}
              >
                {preset.name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center gap-1 rounded-full bg-control px-3 py-1.5 text-[12px] font-medium text-ink-secondary transition-colors hover:bg-raised-hover hover:text-ink"
          >
            <Plus className="size-3.5" />
            Custom
          </button>
        </div>
      </div>

      <ApiKeysForm
        displayName={displayName}
        providerSlug={providerSlug}
        baseUrl={baseUrl}
        apiKey={apiKey}
        model={model}
        editingSlug={editingSlug}
        fetchedModels={fetchedModels}
        useCustomModelInput={useCustomModelInput}
        checking={checking}
        saving={saving}
        feedback={feedback}
        onDisplayNameChange={(value) => {
          setDisplayName(value);
          if (!editingSlug) {
            setProviderSlug(
              value
                .toLowerCase()
                .replace(/[^a-z0-9-_]+/g, "-")
                .replace(/^-+|-+$/g, ""),
            );
          }
        }}
        onBaseUrlChange={setBaseUrl}
        onApiKeyChange={setApiKey}
        onModelChange={setModel}
        onToggleCustomModel={() => setUseCustomModelInput((prev) => !prev)}
        onCheckEndpoint={handleCheckEndpoint}
        onCancelEdit={resetForm}
        onSubmit={handleVerifyAndSave}
      />

      <div>
        <GroupLabel>Saved providers ({savedProviders.length})</GroupLabel>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner className="size-5" />
          </div>
        ) : savedProviders.length === 0 ? (
          <div className="rounded-[14px] bg-control px-4 py-8 text-center text-[13px] text-ink-tertiary">
            No API providers saved yet. Pick a preset or enter any custom
            endpoint above.
          </div>
        ) : (
          <Panel>
            {savedProviders.map((cfg) => (
              <ProviderKeyRow
                key={cfg.provider}
                configured={cfg}
                onEdit={() => handleEditProvider(cfg)}
                onChanged={refreshAll}
              />
            ))}
          </Panel>
        )}
      </div>
    </div>
  );
}
