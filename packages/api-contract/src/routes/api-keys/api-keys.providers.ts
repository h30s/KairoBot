export const SUPPORTED_PROVIDERS = [
  "openai",
  "anthropic",
  "openrouter",
  "google",
  "groq",
  "xai",
  "deepseek",
] as const;

export type SupportedProvider = (typeof SUPPORTED_PROVIDERS)[number];

export const PROVIDER_DEFAULT_BASE_URLS: Record<string, string> = {
  openai: "https://api.openai.com/v1",
  anthropic: "https://api.anthropic.com/v1",
  openrouter: "https://openrouter.ai/api/v1",
  google: "https://generativelanguage.googleapis.com/v1beta",
  groq: "https://api.groq.com/openai/v1",
  xai: "https://api.x.ai/v1",
  deepseek: "https://api.deepseek.com/v1",
};

export function isSupportedProvider(
  provider: string,
): provider is SupportedProvider {
  return SUPPORTED_PROVIDERS.includes(provider as SupportedProvider);
}

export function normalizeProviderSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function isValidProviderSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9-_]{0,47}$/.test(slug);
}

export function normalizeBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const parsed = new URL(trimmed);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Endpoint URL must start with http:// or https://");
  }
  let clean = parsed.toString().replace(/\/+$/, "");
  clean = clean
    .replace(/\/chat\/completions$/i, "")
    .replace(/\/completions$/i, "")
    .replace(/\/responses$/i, "")
    .replace(/\/models$/i, "");
  return clean.replace(/\/+$/, "");
}

export function isLocalEndpoint(baseUrl: string): boolean {
  try {
    const { hostname } = new URL(baseUrl);
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname === "::1"
    );
  } catch {
    return false;
  }
}

export function detectEndpointKind(
  baseUrl: string,
  provider?: string,
): "google" | "anthropic" | "openai-compatible" {
  const lower = baseUrl.toLowerCase();
  if (
    lower.includes("generativelanguage.googleapis.com") ||
    provider === "google"
  ) {
    return "google";
  }
  if (lower.includes("api.anthropic.com") || provider === "anthropic") {
    return "anthropic";
  }
  return "openai-compatible";
}

export function getProviderFromModel(modelString: string): string | null {
  const trimmed = modelString.trim();
  if (!trimmed.includes("/")) {
    if (trimmed.toLowerCase().startsWith("gemini-")) return "google";
    return null;
  }
  const prefix = trimmed.split("/")[0]?.toLowerCase() || "";
  if (prefix === "gemini") return "google";
  if (prefix === "grok") return "xai";
  return prefix || null;
}
