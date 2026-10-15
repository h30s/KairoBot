import {
  detectEndpointKind,
  isLocalEndpoint,
  normalizeBaseUrl,
} from "./api-keys.providers.js";

export const NO_KEY_SENTINEL = "__NO_KEY__";

export interface ProviderModelOption {
  id: string;
  displayName: string;
}

export interface ValidateProviderInput {
  provider?: string;
  baseUrl: string;
  apiKey?: string;
  model?: string;
}

export interface ValidateProviderResult {
  valid: boolean;
  baseUrl: string;
  endpointKind: "google" | "anthropic" | "openai-compatible";
  models: ProviderModelOption[];
  verifiedModel?: string;
  message?: string;
  error?: string;
}

interface RawModelsPayload {
  data?: Array<{ id?: string; name?: string }>;
  models?: Array<{
    id?: string;
    name?: string;
    displayName?: string;
    supportedGenerationMethods?: string[];
  }>;
}

function formatModelLabel(rawId: string): string {
  const short = rawId.includes("/") ? rawId.split("/").slice(-1)[0] : rawId;
  return short || rawId;
}

function parseProviderModels(
  json: RawModelsPayload,
  endpointKind: ValidateProviderResult["endpointKind"],
): ProviderModelOption[] {
  const models: ProviderModelOption[] = [];

  if (endpointKind === "google" && Array.isArray(json.models)) {
    for (const m of json.models) {
      if (
        m.supportedGenerationMethods &&
        !m.supportedGenerationMethods.includes("generateContent")
      ) {
        continue;
      }
      const rawId = (m.name || "").replace(/^models\//, "");
      if (!rawId) continue;
      models.push({ id: rawId, displayName: m.displayName || rawId });
    }
  } else if (Array.isArray(json.data)) {
    for (const m of json.data) {
      const rawId = (m.id || m.name || "").trim();
      if (!rawId) continue;
      models.push({ id: rawId, displayName: formatModelLabel(rawId) });
    }
  } else if (Array.isArray(json.models)) {
    for (const m of json.models) {
      const rawId = (m.id || m.name || "").trim();
      if (!rawId) continue;
      models.push({
        id: rawId,
        displayName: m.displayName || formatModelLabel(rawId),
      });
    }
  }

  const seen = new Set<string>();
  return models.filter((m) => {
    if (seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });
}

async function probeOpenAICompatibleChat(
  cleanBaseUrl: string,
  rawKey: string,
  model: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (rawKey && rawKey !== NO_KEY_SENTINEL) {
      headers.Authorization = `Bearer ${rawKey}`;
    }

    const res = await fetch(`${cleanBaseUrl}/chat/completions`, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "ping" }],
        max_tokens: 1,
        stream: false,
      }),
    });

    if (res.ok) return { ok: true };

    const text = await res.text().catch(() => "");
    return {
      ok: false,
      error: `Model check failed (HTTP ${res.status})${text ? `: ${text.slice(0, 160)}` : ""}`,
    };
  } catch (err) {
    return {
      ok: false,
      error: `Model check failed: ${err instanceof Error ? err.message : "Network error"}`,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function validateProviderConfig(
  input: ValidateProviderInput,
): Promise<ValidateProviderResult> {
  let cleanBaseUrl: string;
  try {
    cleanBaseUrl = normalizeBaseUrl(input.baseUrl);
  } catch (err) {
    return {
      valid: false,
      baseUrl: input.baseUrl,
      endpointKind: "openai-compatible",
      models: [],
      error:
        err instanceof Error
          ? err.message
          : "Invalid endpoint URL. Example: https://api.openai.com/v1",
    };
  }

  const endpointKind = detectEndpointKind(cleanBaseUrl, input.provider);
  const rawKey = (input.apiKey ?? "").trim();

  if (!rawKey && !isLocalEndpoint(cleanBaseUrl)) {
    return {
      valid: false,
      baseUrl: cleanBaseUrl,
      endpointKind,
      models: [],
      error: "API key is required for non-local endpoints.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    let modelsUrl = `${cleanBaseUrl}/models`;
    const headers: Record<string, string> = { Accept: "application/json" };

    if (endpointKind === "google") {
      modelsUrl = `${cleanBaseUrl}/models?key=${encodeURIComponent(rawKey)}`;
    } else if (endpointKind === "anthropic") {
      headers["x-api-key"] = rawKey;
      headers["anthropic-version"] = "2023-06-01";
    } else if (rawKey && rawKey !== NO_KEY_SENTINEL) {
      headers.Authorization = `Bearer ${rawKey}`;
    }

    const res = await fetch(modelsUrl, {
      method: "GET",
      headers,
      signal: controller.signal,
    });

    const requestedModel = (input.model ?? "").trim();

    if (res.ok) {
      const json = (await res.json().catch(() => ({}))) as RawModelsPayload;
      const uniqueModels = parseProviderModels(json, endpointKind);
      const lowerBase = cleanBaseUrl.toLowerCase();
      const isAzureEndpoint =
        lowerBase.includes("azure.com") || lowerBase.includes("azure-api.net");

      if (isAzureEndpoint) {
        if (!requestedModel) {
          return {
            valid: true,
            baseUrl: cleanBaseUrl,
            endpointKind,
            models: [],
            message:
              "Azure key is valid. Azure does not list deployed models via API key — enter your exact Deployment Name below and click Verify & save.",
          };
        }
        const probe = await probeOpenAICompatibleChat(
          cleanBaseUrl,
          rawKey,
          requestedModel,
        );
        if (!probe.ok) {
          return {
            valid: false,
            baseUrl: cleanBaseUrl,
            endpointKind,
            models: [],
            error: probe.error,
          };
        }
        return {
          valid: true,
          baseUrl: cleanBaseUrl,
          endpointKind,
          models: [{ id: requestedModel, displayName: requestedModel }],
          verifiedModel: requestedModel,
          message: `Deployment "${requestedModel}" verified and working!`,
        };
      }

      if (
        requestedModel &&
        endpointKind === "openai-compatible" &&
        !uniqueModels.some((m) => m.id === requestedModel)
      ) {
        const probe = await probeOpenAICompatibleChat(
          cleanBaseUrl,
          rawKey,
          requestedModel,
        );
        if (!probe.ok) {
          return {
            valid: false,
            baseUrl: cleanBaseUrl,
            endpointKind,
            models: uniqueModels,
            error: probe.error,
          };
        }
      }

      return {
        valid: true,
        baseUrl: cleanBaseUrl,
        endpointKind,
        models: uniqueModels,
        verifiedModel: requestedModel || uniqueModels[0]?.id,
        message:
          uniqueModels.length > 0
            ? `Connected — ${uniqueModels.length} models found.`
            : "Connected and verified.",
      };
    }

    if (res.status === 401 || res.status === 403) {
      return {
        valid: false,
        baseUrl: cleanBaseUrl,
        endpointKind,
        models: [],
        error: `Authentication failed (HTTP ${res.status}). Please check your API key.`,
      };
    }

    if (endpointKind === "openai-compatible" && requestedModel) {
      const probe = await probeOpenAICompatibleChat(
        cleanBaseUrl,
        rawKey,
        requestedModel,
      );
      if (probe.ok) {
        return {
          valid: true,
          baseUrl: cleanBaseUrl,
          endpointKind,
          models: [{ id: requestedModel, displayName: requestedModel }],
          verifiedModel: requestedModel,
          message: `Verified with model "${requestedModel}".`,
        };
      }
      return {
        valid: false,
        baseUrl: cleanBaseUrl,
        endpointKind,
        models: [],
        error: probe.error,
      };
    }

    const bodyText = await res.text().catch(() => "");
    return {
      valid: false,
      baseUrl: cleanBaseUrl,
      endpointKind,
      models: [],
      error: `Endpoint returned HTTP ${res.status}${bodyText ? `: ${bodyText.slice(0, 140)}` : ""}.`,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return {
      valid: false,
      baseUrl: cleanBaseUrl,
      endpointKind,
      models: [],
      error: isAbort
        ? "Connection timed out after 12s. Check the endpoint URL."
        : `Could not reach endpoint: ${err instanceof Error ? err.message : "Network error"}`,
    };
  } finally {
    clearTimeout(timer);
  }
}
