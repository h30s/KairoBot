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

export async function getEffectiveComposioConfig(
  userId?: string,
): Promise<EffectiveComposioConfig> {
  if (userId) {
    try {
      const cfg = await getDecryptedProviderConfig(userId, "composio");
      if (cfg?.apiKey) {
        return { apiKey: cfg.apiKey, source: "user" };
      }
    } catch {}
  }

  const envKey = process.env.COMPOSIO_API_KEY?.trim();
  if (envKey) {
    return { apiKey: envKey, source: "env" };
  }

  return { apiKey: null, source: "none" };
}

export async function getToolKeySummary(
  userId: string,
): Promise<ToolKeySummary> {
  const [{ keys: llmKeys }, daytonaRec, composioRec] = await Promise.all([
    listUserApiKeys(userId),
    getDecryptedProviderConfig(userId, "daytona").catch(() => null),
    getDecryptedProviderConfig(userId, "composio").catch(() => null),
  ]);

  const envDaytona = Boolean(process.env.DAYTONA_API_KEY?.trim());
  const envComposio = Boolean(process.env.COMPOSIO_API_KEY?.trim());

  const daytona: ToolKeyStatusItem = daytonaRec?.apiKey
    ? {
        provider: "daytona",
        configured: true,
        source: "user",
        keyHint: maskKey(daytonaRec.apiKey),
        region: daytonaRec.baseUrl || null,
        image: daytonaRec.defaultModel || null,
      }
    : envDaytona
      ? {
          provider: "daytona",
          configured: true,
          source: "env",
          keyHint: null,
          region: process.env.DAYTONA_TARGET?.trim() || null,
          image: process.env.DAYTONA_IMAGE?.trim() || null,
        }
      : { provider: "daytona", configured: false, source: "none", keyHint: null };

  const composio: ToolKeyStatusItem = composioRec?.apiKey
    ? {
        provider: "composio",
        configured: true,
        source: "user",
        keyHint: maskKey(composioRec.apiKey),
      }
    : envComposio
      ? { provider: "composio", configured: true, source: "env", keyHint: null }
      : {
          provider: "composio",
          configured: false,
          source: "none",
          keyHint: null,
        };

  return {
    llm: { configured: llmKeys.length > 0, count: llmKeys.length },
    daytona,
    composio,
  };
}

export async function saveToolKey(
  userId: string,
  provider: ToolKeyProvider,
  apiKey: string,
  options?: { region?: string | null; image?: string | null },
) {
  return saveUserApiKey(userId, {
    provider,
    displayName: provider === "daytona" ? "Daytona" : "Composio",
    baseUrl: options?.region?.trim() || null,
    defaultModel: options?.image?.trim() || null,
    apiKey: apiKey.trim(),
  });
}

export async function removeToolKey(
  userId: string,
  provider: ToolKeyProvider,
) {
  return deleteUserApiKey(userId, provider);
}
