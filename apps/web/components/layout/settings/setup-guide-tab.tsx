"use client";

import { Button } from "@kairobot/ui/components/button";
import { cn } from "@kairobot/ui/lib/utils";
import * as React from "react";
import { GroupLabel, Panel, SettingRow } from "./settings-shared";
import {
  TOOL_KEYS_UPDATED_EVENT,
  fetchToolKeySummary,
  type ToolKeySummary,
} from "./setup-guide-api";
import {
  ExternalTextLink,
  StatusPill,
  ToolKeySection,
} from "./tool-key-section";

export {
  TOOL_KEYS_UPDATED_EVENT,
  fetchToolKeySummary,
  type ToolKeyStatusItem,
  type ToolKeySummary,
} from "./setup-guide-api";

interface SetupGuideTabProps {
  onOpenApiKeys: () => void;
  onOpenConnections: () => void;
}

export function SetupGuideTab({
  onOpenApiKeys,
  onOpenConnections,
}: SetupGuideTabProps) {
  const [summary, setSummary] = React.useState<ToolKeySummary | null>(null);
  const [loading, setLoading] = React.useState(true);

  const loadSummary = React.useCallback(async () => {
    setLoading(true);
    const data = await fetchToolKeySummary();
    if (data) setSummary(data);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const handleUpdated = React.useCallback((next: ToolKeySummary) => {
    setSummary(next);
    window.dispatchEvent(new CustomEvent(TOOL_KEYS_UPDATED_EVENT));
  }, []);

  const llmDone = Boolean(summary?.llm.configured);
  const daytonaDone = Boolean(summary?.daytona.configured);
  const composioDone = Boolean(summary?.composio.configured);
  const readyCount =
    (llmDone ? 1 : 0) + (daytonaDone ? 1 : 0) + (composioDone ? 1 : 0);

  return (
    <div className="space-y-6">
      <Panel>
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[14px] font-medium text-ink">
              {loading
                ? "Checking keys…"
                : `${readyCount} of 3 services connected`}
            </p>
            <p className="mt-0.5 text-[12px] text-ink-tertiary">
              Keys are encrypted at rest and used only for your agents.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            {[
              { id: "llm", done: llmDone },
              { id: "daytona", done: daytonaDone },
              { id: "composio", done: composioDone },
            ].map(({ id, done }) => (
              <span
                key={id}
                className={cn(
                  "h-1.5 w-6 rounded-full",
                  done ? "bg-success" : "bg-line",
                )}
              />
            ))}
          </div>
        </div>
      </Panel>

