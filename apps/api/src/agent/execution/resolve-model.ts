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

  const apiKey = await getApiKeyForModel(userId, normalized);

  if (
    normalized.startsWith("google/") ||
    normalized.startsWith("gemini-") ||
    normalized === "default"
  ) {
    const key =
      apiKey ||
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!key) {
      throw new Error(
        "No API provider configured. Please add your Endpoint, API Key, and Model in Settings > API Keys.",
      );
    }
    const client = createGoogleGenerativeAI({ apiKey: key });
    const cleanId = normalized.replace("google/", "");
    return client(cleanId || "gemini-2.5-flash");
  }

  if (normalized.startsWith("openai/")) {
    const key = apiKey || process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error(
        "OpenAI API Key is not configured. Please add it in Settings > API Keys.",
      );
    }
    const client = createOpenAI({ apiKey: key });
    return client(normalized.replace("openai/", ""));
  }

  if (normalized.startsWith("anthropic/")) {
    const key = apiKey || process.env.ANTHROPIC_API_KEY;
    if (!key) {
      throw new Error(
        "Anthropic API Key is not configured. Please add it in Settings > API Keys.",
      );
    }
    const client = createAnthropic({ apiKey: key });
    return client(normalized.replace("anthropic/", ""));
  }

  if (normalized.startsWith("deepseek/")) {
    const key = apiKey || process.env.DEEPSEEK_API_KEY;
    if (!key) {
      throw new Error(
        "DeepSeek API Key is not configured. Please add it in Settings > API Keys.",
      );
    }
    return createOpenAI({
      apiKey: key,
      baseURL: "https://api.deepseek.com/v1",
    }).chat(normalized.replace("deepseek/", ""));
  }

  if (normalized.startsWith("groq/")) {
    const key = apiKey || process.env.GROQ_API_KEY;
    if (!key) {
      throw new Error(
        "Groq API Key is not configured. Please add it in Settings > API Keys.",
      );
    }
    return createOpenAI({
      apiKey: key,
      baseURL: "https://api.groq.com/openai/v1",
    }).chat(normalized.replace("groq/", ""));
  }

  if (normalized.startsWith("xai/") || normalized.startsWith("grok/")) {
    const key = apiKey || process.env.XAI_API_KEY;
    if (!key) {
      throw new Error(
        "xAI API Key is not configured. Please add it in Settings > API Keys.",
      );
    }
    return createOpenAI({
      apiKey: key,
      baseURL: "https://api.x.ai/v1",
    }).chat(normalized.replace("xai/", "").replace("grok/", ""));
  }

  if (normalized.startsWith("openrouter/")) {
    const key = apiKey || process.env.OPENROUTER_API_KEY;
    if (!key) {
      throw new Error(
        "OpenRouter API Key is not configured. Please add it in Settings > API Keys.",
      );
    }
    return createOpenAI({
      apiKey: key,
      baseURL: "https://openrouter.ai/api/v1",
    }).chat(normalized.replace("openrouter/", ""));
  }

  throw new Error(
    `No API provider configured for model "${normalized}". Please add your Endpoint, API Key, and Model in Settings > API Keys.`,
  );
}
