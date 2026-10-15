import {
  PROVIDER_DEFAULT_BASE_URLS,
  detectEndpointKind,
  getDecryptedProviderConfig,
  listUserApiKeys,
} from "../api-keys/api-keys.logic.js";
import {
  type AvailableModel,
  fetchLiveAnthropicModels,
  fetchLiveGoogleModels,
  fetchLiveOpenAICompatibleModels,
} from "./agents.models-fetchers.js";

export * from "./agents.models-fetchers.js";

export async function listAvailableModels(userId?: string) {
  if (!userId) {
    return { models: [] };
  }

  const userKeysResult = await listUserApiKeys(userId);
  const allModels: AvailableModel[] = [];

  const fetchPromises = userKeysResult.keys.map(async (record) => {
    const provider = record.provider;
    const cfg = await getDecryptedProviderConfig(userId, provider);
    if (!cfg) return [] as AvailableModel[];

    const baseUrl = (
      cfg.baseUrl ||
      PROVIDER_DEFAULT_BASE_URLS[provider] ||
      ""
    ).replace(/\/+$/, "");

    const items: AvailableModel[] = [];
    const seen = new Set<string>();

    const pushModel = (id: string, displayName?: string) => {
      const cleanId = id.startsWith(`${provider}/`) ? id : `${provider}/${id}`;
      if (seen.has(cleanId)) return;
      seen.add(cleanId);
      const shortName = id.includes("/") ? id.split("/").slice(-1)[0] : id;
      items.push({
        id: cleanId,
        displayName: displayName || shortName || id,
        provider,
        description: cfg.displayName || provider,
      });
    };

    if (cfg.defaultModel) {
      pushModel(cfg.defaultModel);
    }

    if (baseUrl) {
      const lowerBase = baseUrl.toLowerCase();
      const isAzureEndpoint =
        lowerBase.includes("azure.com") || lowerBase.includes("azure-api.net");

      if (isAzureEndpoint) {
        return items;
      }

      const kind = detectEndpointKind(baseUrl, provider);
      if (kind === "google" && cfg.apiKey) {
        const live = await fetchLiveGoogleModels(cfg.apiKey);
        for (const m of live) {
          pushModel(m.id.replace(/^google\//, ""), m.displayName);
        }
      } else if (kind === "anthropic" && cfg.apiKey) {
        const live = await fetchLiveAnthropicModels(cfg.apiKey);
        for (const m of live) {
          pushModel(m.id.replace(/^anthropic\//, ""), m.displayName);
        }
      } else {
        const live = await fetchLiveOpenAICompatibleModels(
          provider,
          cfg.apiKey || "",
          `${baseUrl}/models`,
        );
        for (const m of live) {
          pushModel(m.id.replace(`${provider}/`, ""), m.displayName);
        }
      }
    }

    return items;
  });

  const results = await Promise.all(fetchPromises);
  for (const list of results) {
    allModels.push(...list);
  }

  return {
    models: allModels,
  };
}
