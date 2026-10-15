import { Hono } from "hono";
import { authMiddleware } from "../../middleware/auth.js";
import {
  PROVIDER_DEFAULT_BASE_URLS,
  deleteUserApiKey,
  getDecryptedProviderConfig,
  isValidProviderSlug,
  listUserApiKeys,
  normalizeProviderSlug,
  saveUserApiKey,
  validateProviderConfig,
} from "./api-keys.logic.js";

import {
  getToolKeySummary,
  isToolKeyProvider,
  removeToolKey,
  saveToolKey,
  validateToolKey,
} from "./tool-keys.js";

type Env = {
  Variables: {
    user: { id: string };
  };
};

export const apiKeysRoute = new Hono<Env>()
  .use("*", authMiddleware)

  .get("/", async (c) => {
    const user = c.get("user");
    const result = await listUserApiKeys(user.id);
    return c.json(result);
  })

  .post("/validate", async (c) => {
    const user = c.get("user");
    const body = (await c.req.json().catch(() => ({}))) as {
      provider?: string;
      baseUrl?: string;
      apiKey?: string;
      model?: string;
    };

    const slug = body.provider ? normalizeProviderSlug(body.provider) : "";
    const resolvedBaseUrl =
      body.baseUrl?.trim() || (slug ? PROVIDER_DEFAULT_BASE_URLS[slug] : "");

    if (!resolvedBaseUrl) {
      return c.json(
        {
          valid: false,
          models: [],
          error: "Endpoint Base URL is required.",
        },
        400,
      );
    }

    let apiKeyToTest = (body.apiKey ?? "").trim();
    if (!apiKeyToTest && slug) {
      const existing = await getDecryptedProviderConfig(user.id, slug);
      if (existing?.apiKey) {
        apiKeyToTest = existing.apiKey;
      }
    }

    const result = await validateProviderConfig({
      provider: slug || undefined,
      baseUrl: resolvedBaseUrl,
      apiKey: apiKeyToTest,
      model: body.model,
    });

    return c.json(result, result.valid ? 200 : 400);
  })

  .post("/", async (c) => {
    const user = c.get("user");
    const body = (await c.req.json().catch(() => ({}))) as {
      provider?: string;
      displayName?: string;
      baseUrl?: string;
      defaultModel?: string;
      apiKey?: string;
      validate?: boolean;
    };

    const rawProvider = body.provider || body.displayName || "custom";
    const slug = normalizeProviderSlug(rawProvider);

    if (!slug || !isValidProviderSlug(slug)) {
      return c.json(
        { error: "Invalid provider name. Use letters, numbers, or hyphens." },
        400,
      );
    }

    const resolvedBaseUrl =
      body.baseUrl?.trim() || PROVIDER_DEFAULT_BASE_URLS[slug] || "";

    if (!resolvedBaseUrl) {
      return c.json({ error: "API Endpoint (Base URL) is required." }, 400);
    }

    if (body.validate !== false) {
      let apiKeyToTest = (body.apiKey ?? "").trim();
      if (!apiKeyToTest) {
        const existing = await getDecryptedProviderConfig(user.id, slug);
        if (existing?.apiKey) {
          apiKeyToTest = existing.apiKey;
        }
      }

