import { db, getRedis, userApiKeys } from "@kairobot/db";
import { and, eq } from "drizzle-orm";
import { decryptApiKey, encryptApiKey } from "../../lib/crypto.js";
import {
  PROVIDER_DEFAULT_BASE_URLS,
  getProviderFromModel,
  isLocalEndpoint,
  normalizeBaseUrl,
  normalizeProviderSlug,
} from "./api-keys.providers.js";
import { NO_KEY_SENTINEL } from "./api-keys.validation.js";

export * from "./api-keys.providers.js";
export * from "./api-keys.validation.js";

export interface DecryptedProviderConfig {
  provider: string;
  displayName: string | null;
  baseUrl: string | null;
  defaultModel: string | null;
  apiKey: string | null;
}

export interface SaveProviderInput {
  provider: string;
  displayName?: string | null;
  baseUrl?: string | null;
  defaultModel?: string | null;
  apiKey?: string | null;
}

const CACHE_TTL_SECONDS = 300;

const PUBLIC_KEY_COLUMNS = {
  provider: userApiKeys.provider,
  displayName: userApiKeys.displayName,
  baseUrl: userApiKeys.baseUrl,
  defaultModel: userApiKeys.defaultModel,
  keyHint: userApiKeys.keyHint,
  updatedAt: userApiKeys.updatedAt,
};

const ENV_KEY_RESOLVERS: Record<string, () => string | null> = {
  openai: () => process.env.OPENAI_API_KEY || null,
  anthropic: () => process.env.ANTHROPIC_API_KEY || null,
  openrouter: () => process.env.OPENROUTER_API_KEY || null,
  google: () =>
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    null,
  groq: () => process.env.GROQ_API_KEY || null,
  xai: () => process.env.XAI_API_KEY || null,
  deepseek: () => process.env.DEEPSEEK_API_KEY || null,
};

export async function listUserApiKeys(userId: string) {
  const records = await db
    .select({
      ...PUBLIC_KEY_COLUMNS,
      createdAt: userApiKeys.createdAt,
    })
    .from(userApiKeys)
    .where(eq(userApiKeys.userId, userId));

  return {
    keys: records.filter(
      (r) => r.provider !== "daytona" && r.provider !== "composio",
    ),
  };
}

export async function saveUserApiKey(userId: string, input: SaveProviderInput) {
  const provider = normalizeProviderSlug(input.provider);
  if (!provider) {
    throw new Error("Invalid provider identifier");
  }

  const cleanBaseUrl =
    provider === "daytona" || provider === "composio"
      ? input.baseUrl?.trim() || null
      : input.baseUrl
        ? normalizeBaseUrl(input.baseUrl)
        : PROVIDER_DEFAULT_BASE_URLS[provider] || null;
  const cleanDisplayName = input.displayName?.trim() || null;
  const cleanDefaultModel = input.defaultModel?.trim() || null;

  const [existing] = await db
    .select()
    .from(userApiKeys)
    .where(
      and(eq(userApiKeys.userId, userId), eq(userApiKeys.provider, provider)),
    );

  const rawKey = (input.apiKey ?? "").trim();
  let keyToStore = rawKey;
  let reuseExistingKey = false;

  if (!keyToStore) {
    if (existing) {
      reuseExistingKey = true;
    } else if (cleanBaseUrl && isLocalEndpoint(cleanBaseUrl)) {
      keyToStore = NO_KEY_SENTINEL;
    } else {
      throw new Error("API key is required");
    }
  }

  const encryptedFields =
    reuseExistingKey && existing
      ? {
          encryptedKey: existing.encryptedKey,
          iv: existing.iv,
          authTag: existing.authTag,
          keyHint: existing.keyHint,
        }
      : (() => {
          const res = encryptApiKey(keyToStore);
          return {
            ...res,
            keyHint: keyToStore === NO_KEY_SENTINEL ? "local" : res.keyHint,
          };
        })();

  if (existing) {
    const [updated] = await db
      .update(userApiKeys)
      .set({
        displayName: cleanDisplayName ?? existing.displayName,
        baseUrl: cleanBaseUrl ?? existing.baseUrl,
        defaultModel: cleanDefaultModel ?? existing.defaultModel,
        ...encryptedFields,
        updatedAt: new Date(),
      })
      .where(eq(userApiKeys.id, existing.id))
      .returning(PUBLIC_KEY_COLUMNS);

    await invalidateApiKeyCache(userId, provider);
    return updated;
  }

