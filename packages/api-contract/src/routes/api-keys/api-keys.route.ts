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

      const check = await validateProviderConfig({
        provider: slug,
        baseUrl: resolvedBaseUrl,
        apiKey: apiKeyToTest,
        model: body.defaultModel,
      });

      if (!check.valid) {
        return c.json(
          {
            error: check.error || "API validation failed. Config was not saved.",
            validation: check,
          },
          400,
        );
      }
    }

    try {
      const saved = await saveUserApiKey(user.id, {
        provider: slug,
        displayName: body.displayName?.trim() || slug,
        baseUrl: resolvedBaseUrl,
        defaultModel: body.defaultModel?.trim() || null,
        apiKey: body.apiKey,
      });
      return c.json({ success: true, key: saved }, 200);
    } catch (err) {
      return c.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "Failed to encrypt and store provider config",
        },
        400,
      );
    }
  })

  .get("/tools", async (c) => {
    const user = c.get("user");
    const summary = await getToolKeySummary(user.id);
    return c.json(summary);
  })

  .post("/tools/validate", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      provider?: string;
      apiKey?: string;
    };
    const rawProvider = (body.provider ?? "").trim().toLowerCase();
    if (!isToolKeyProvider(rawProvider)) {
      return c.json(
        { valid: false, error: "Provider must be 'daytona' or 'composio'." },
        400,
      );
    }
    const result = await validateToolKey(rawProvider, body.apiKey ?? "");
    return c.json(result, result.valid ? 200 : 400);
  })

  .post("/tools", async (c) => {
    const user = c.get("user");
    const body = (await c.req.json().catch(() => ({}))) as {
      provider?: string;
      apiKey?: string;
      region?: string;
      image?: string;
    };
    const rawProvider = (body.provider ?? "").trim().toLowerCase();
    if (!isToolKeyProvider(rawProvider)) {
      return c.json(
        { error: "Provider must be 'daytona' or 'composio'." },
        400,
      );
    }
    const apiKey = (body.apiKey ?? "").trim();
    const check = await validateToolKey(rawProvider, apiKey);
    if (!check.valid) {
      return c.json(
        { error: check.error || "API key validation failed.", validation: check },
        400,
      );
    }
    const saved = await saveToolKey(user.id, rawProvider, apiKey, {
      region: body.region,
      image: body.image,
    });
    const summary = await getToolKeySummary(user.id);
    return c.json({
      success: true,
      key: saved,
      validation: check,
      summary,
    });
  })

  .delete("/tools/:provider", async (c) => {
    const user = c.get("user");
    const rawProvider = c.req.param("provider").trim().toLowerCase();
    if (!isToolKeyProvider(rawProvider)) {
      return c.json(
        { error: "Provider must be 'daytona' or 'composio'." },
        400,
      );
    }
    await removeToolKey(user.id, rawProvider);
    const summary = await getToolKeySummary(user.id);
    return c.json({ success: true, summary });
  })

  .delete("/:provider", async (c) => {
    const user = c.get("user");
    const provider = c.req.param("provider");
    const result = await deleteUserApiKey(user.id, provider);
    return c.json(result);
  });
