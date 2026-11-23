"use client";

import { Field, FieldLabel } from "@kairobot/ui/components/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@kairobot/ui/components/native-select";
import * as React from "react";
import type { AvailableModel } from "../types";

interface CreateAgentModelSelectProps {
  availableModels: AvailableModel[];
  model: string;
  onModelChange: (model: string) => void;
}

export function CreateAgentModelSelect({
  availableModels,
  model,
  onModelChange,
}: CreateAgentModelSelectProps) {
  const [selectedProvider, setSelectedProvider] = React.useState<string>("");

  const modelsByProvider = React.useMemo(() => {
    const groups: Record<
      string,
      { label: string; models: AvailableModel[] }
    > = {};
    for (const m of availableModels) {
      const p = m.provider || m.id.split("/")[0] || "custom";
      if (!groups[p]) {
        groups[p] = { label: m.description || p, models: [] };
      }
      groups[p].models.push(m);
    }
    return groups;
  }, [availableModels]);

  const providerKeys = Object.keys(modelsByProvider);

  React.useEffect(() => {
    if (providerKeys.length > 0 && !modelsByProvider[selectedProvider]) {
      setSelectedProvider(providerKeys[0] || "");
    }
  }, [providerKeys, selectedProvider, modelsByProvider]);

  const currentProviderModels = modelsByProvider[selectedProvider]?.models || [];

  React.useEffect(() => {
    if (currentProviderModels.length > 0) {
      const hasCurrent = currentProviderModels.some((m) => m.id === model);
      if (!hasCurrent && currentProviderModels[0]) {
        onModelChange(currentProviderModels[0].id);
      }
    }
  }, [selectedProvider, currentProviderModels, model, onModelChange]);

  if (providerKeys.length === 0) {
    return (
      <div className="rounded-[12px] bg-warning/10 p-3 text-xs text-warning ring-1 ring-warning/25">
        No API providers configured yet. Open Settings &gt; API Keys to add your
        Endpoint, API Key, and Model.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="provider">Provider</FieldLabel>
        <NativeSelect
          id="provider"
          value={selectedProvider}
          onChange={(e) => {
            const newP = e.target.value;
            setSelectedProvider(newP);
            const firstModel = modelsByProvider[newP]?.models[0]?.id;
            if (firstModel) onModelChange(firstModel);
          }}
          className="w-full text-xs"
        >
          {providerKeys.map((p) => (
            <NativeSelectOption key={p} value={p}>
              {modelsByProvider[p]?.label || p}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>

      <Field>
        <FieldLabel htmlFor="model">Model</FieldLabel>
        <NativeSelect
          id="model"
          value={model}
          onChange={(e) => onModelChange(e.target.value)}
          className="w-full text-xs"
        >
          {currentProviderModels.map((m) => (
            <NativeSelectOption key={m.id} value={m.id}>
              {m.displayName}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>
    </div>
  );
}
