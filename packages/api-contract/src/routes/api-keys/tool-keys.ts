import {
  deleteUserApiKey,
  getDecryptedProviderConfig,
  listUserApiKeys,
  saveUserApiKey,
} from "./api-keys.logic.js";
import {
  TOOL_KEY_PROVIDERS,
  type ToolKeyProvider,
} from "./tool-keys.validation.js";

export * from "./tool-keys.validation.js";

export const TOOL_KEY_SLUGS = new Set<string>(TOOL_KEY_PROVIDERS);

export function isToolKeyProvider(value: string): value is ToolKeyProvider {
  return TOOL_KEY_SLUGS.has(value.trim().toLowerCase());
}

export interface ToolKeyStatusItem {
  provider: ToolKeyProvider;
  configured: boolean;
  source: "user" | "env" | "none";
  keyHint: string | null;
  region?: string | null;
  image?: string | null;
  updatedAt?: string | null;
}

export interface ToolKeySummary {
  llm: {
    configured: boolean;
    count: number;
  };
  daytona: ToolKeyStatusItem;
  composio: ToolKeyStatusItem;
}

export interface EffectiveDaytonaConfig {
  apiKey: string | null;
  source: "user" | "env" | "none";
  region?: string | null;
  image?: string | null;
}

export interface EffectiveComposioConfig {
  apiKey: string | null;
  source: "user" | "env" | "none";
}

function maskKey(k?: string | null): string | null {
  if (!k) return null;
  return k.length > 6 ? `${k.slice(0, 4)}…${k.slice(-4)}` : "••••";
}

export async function getEffectiveDaytonaConfig(
  userId?: string,
): Promise<EffectiveDaytonaConfig> {
  if (userId) {
    try {
      const cfg = await getDecryptedProviderConfig(userId, "daytona");
      if (cfg?.apiKey) {
        return {
          apiKey: cfg.apiKey,
          source: "user",
          region: cfg.baseUrl || null,
          image: cfg.defaultModel || null,
        };
      }
    } catch {}
  }

  const envKey = process.env.DAYTONA_API_KEY?.trim();
  if (envKey) {
    return {
      apiKey: envKey,
      source: "env",
      region: process.env.DAYTONA_TARGET?.trim() || null,
      image: process.env.DAYTONA_IMAGE?.trim() || null,
    };
  }

  return { apiKey: null, source: "none" };
}

