import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import {
  PROVIDER_DEFAULT_BASE_URLS,
  detectEndpointKind,
  getApiKeyForModel,
  getDecryptedProviderConfig,
  getProviderFromModel,
} from "@kairobot/api-contract";

export async function resolveModel(userId: string, modelName: string) {
  const normalized = modelName.trim();
  const providerSlug = getProviderFromModel(normalized);

  if (providerSlug) {
    const cfg = await getDecryptedProviderConfig(userId, providerSlug);
    if (cfg) {
      const prefix = `${providerSlug}/`;
      const rawModelId = normalized.startsWith(prefix)
        ? normalized.slice(prefix.length)
        : normalized;
      const modelId = rawModelId || cfg.defaultModel || "";
      const baseUrl = (
        cfg.baseUrl ||
        PROVIDER_DEFAULT_BASE_URLS[providerSlug] ||
        ""
      ).replace(/\/+$/, "");

      if (!modelId) {
        throw new Error(
          `No model selected for provider "${cfg.displayName || providerSlug}". Please pick a model in Settings > API Keys.`,
        );
      }

      const kind = detectEndpointKind(baseUrl, providerSlug);

      if (kind === "google") {
        if (!cfg.apiKey) {
          throw new Error(
            `API key is missing for "${cfg.displayName || providerSlug}". Please update it in Settings > API Keys.`,
          );
        }
        const client = createGoogleGenerativeAI({
          apiKey: cfg.apiKey,
          ...(baseUrl &&
          !baseUrl.includes("generativelanguage.googleapis.com")
            ? { baseURL: baseUrl }
            : {}),
        });
        return client(modelId.replace(/^google\//, ""));
      }

      if (kind === "anthropic") {
        if (!cfg.apiKey) {
          throw new Error(
            `API key is missing for "${cfg.displayName || providerSlug}". Please update it in Settings > API Keys.`,
          );
        }
        const client = createAnthropic({
          apiKey: cfg.apiKey,
          ...(baseUrl && !baseUrl.includes("api.anthropic.com")
            ? { baseURL: baseUrl }
            : {}),
        });
        return client(modelId.replace(/^anthropic\//, ""));
      }

      const client = createOpenAI({
        apiKey: cfg.apiKey || "no-key",
        ...(baseUrl ? { baseURL: baseUrl } : {}),
      });
      return client.chat(modelId);
    }
  }

