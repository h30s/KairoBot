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

  const [inserted] = await db
    .insert(userApiKeys)
    .values({
      userId,
      provider,
      displayName: cleanDisplayName,
      baseUrl: cleanBaseUrl,
      defaultModel: cleanDefaultModel,
      ...encryptedFields,
    })
    .returning(PUBLIC_KEY_COLUMNS);

  await invalidateApiKeyCache(userId, provider);
  return inserted;
}

export async function invalidateApiKeyCache(userId: string, provider?: string) {
  try {
    const redis = getRedis();
    if (redis && provider) {
      await redis.del(`apikey:${userId}:${provider}`);
      await redis.del(`apiconfig:${userId}:${provider}`);
    }
  } catch {}
}

export async function deleteUserApiKey(userId: string, provider: string) {
  await invalidateApiKeyCache(userId, provider);
  await db
    .delete(userApiKeys)
    .where(
      and(eq(userApiKeys.userId, userId), eq(userApiKeys.provider, provider)),
    );
  return { success: true };
}

export async function getDecryptedProviderConfig(
  userId: string,
  provider: string,
): Promise<DecryptedProviderConfig | null> {
  const [record] = await db
    .select()
    .from(userApiKeys)
    .where(
      and(eq(userApiKeys.userId, userId), eq(userApiKeys.provider, provider)),
    );

  if (!record) return null;

  try {
    const decrypted = decryptApiKey(
      record.encryptedKey,
      record.iv,
      record.authTag,
    );
    return {
      provider: record.provider,
      displayName: record.displayName,
      baseUrl: record.baseUrl,
      defaultModel: record.defaultModel,
      apiKey: decrypted === NO_KEY_SENTINEL ? null : decrypted,
    };
  } catch (err) {
    console.error(
      `Failed to decrypt API key for user ${userId} and provider ${provider}:`,
      err,
    );
    return null;
  }
}

export async function getDecryptedUserApiKey(
  userId: string,
  provider: string,
): Promise<string | null> {
  const cacheKey = `apikey:${userId}:${provider}`;

  try {
    const redis = getRedis();
    if (redis) {
      const cached = await redis.get<string>(cacheKey);
      if (cached !== null) {
        return cached === "__NONE__" ? null : cached;
      }
    }
  } catch {}

  const cfg = await getDecryptedProviderConfig(userId, provider);
  const decrypted = cfg?.apiKey ?? null;

  try {
    const redis = getRedis();
    if (redis) {
      redis
        .setex(cacheKey, CACHE_TTL_SECONDS, decrypted ?? "__NONE__")
        .catch(() => {});
    }
  } catch {}

  return decrypted;
}

export async function getApiKeyForModel(
  userId: string,
  modelString: string,
): Promise<string | null> {
  const provider = getProviderFromModel(modelString);
  if (provider) {
    const userKey = await getDecryptedUserApiKey(userId, provider);
    if (userKey) return userKey;
    return ENV_KEY_RESOLVERS[provider]?.() ?? null;
  }
  return null;
}
