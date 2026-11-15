import { getClient } from "@/lib/api";

export interface ToolKeyStatusItem {
  provider: "daytona" | "composio";
  configured: boolean;
  source: "user" | "env" | "none";
  keyHint: string | null;
  region?: string | null;
  image?: string | null;
}

export interface ToolKeySummary {
  llm: {
    configured: boolean;
    count: number;
  };
  daytona: ToolKeyStatusItem;
  composio: ToolKeyStatusItem;
}

export const TOOL_KEYS_UPDATED_EVENT = "kairobot:tool-keys-updated";

export async function fetchToolKeySummary(): Promise<ToolKeySummary | null> {
  try {
    const client = getClient();
    const res = await (client.api as any)["api-keys"].tools.$get();
    if (!res.ok) return null;
    return (await res.json()) as ToolKeySummary;
  } catch {
    return null;
  }
}
