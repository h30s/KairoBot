import { Composio } from "@composio/core";
import { Daytona } from "@daytona/sdk";

export const TOOL_KEY_PROVIDERS = ["daytona", "composio"] as const;
export type ToolKeyProvider = (typeof TOOL_KEY_PROVIDERS)[number];

export interface ToolKeyValidationResult {
  valid: boolean;
  message?: string;
  error?: string;
  details?: {
    regions?: string[];
    authConfigsCount?: number;
  };
}

export async function validateDaytonaApiKey(
  rawKey: string,
): Promise<ToolKeyValidationResult> {
  const apiKey = rawKey.trim();
  if (!apiKey) {
    return { valid: false, error: "Daytona API key is required." };
  }

  let root: Daytona | null = null;
  try {
    root = new Daytona({ apiKey });
    const list = await root.v2.images.list({ platform: "true", limit: 10 });
    const linuxCount = list.items.filter(
      (i) => i.sandboxClass === "linux" && i.status === "ready",
    ).length;
    const regions = Array.from(
      new Set(
        list.items
          .filter((i) => i.sandboxClass === "linux" && i.region)
          .map((i) => i.region as string),
      ),
    );
    return {
      valid: true,
      message: `Connected to Daytona v2 (${linuxCount} Linux image${linuxCount === 1 ? "" : "s"} ready).`,
      details: { regions },
    };
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to verify Daytona API key.";
    return {
      valid: false,
      error:
        msg.includes("401") || /unauth|invalid/i.test(msg)
          ? "Invalid Daytona API key. Copy a fresh key from app.daytona.com/dashboard/keys."
          : msg,
    };
  } finally {
    await root?.close().catch(() => {});
  }
}

export async function validateComposioApiKey(
  rawKey: string,
): Promise<ToolKeyValidationResult> {
  const apiKey = rawKey.trim();
  if (!apiKey) {
    return { valid: false, error: "Composio API key is required." };
  }

  if (apiKey.startsWith("ck_")) {
    return {
      valid: false,
      error:
        "That looks like a Composio consumer key (ck_…). Use a Platform Project API Key (ak_…) from dashboard.composio.dev → Platform → API Keys.",
    };
  }

  try {
    const composio = new Composio({ apiKey });
    const res = await composio.authConfigs.list({ showDisabled: false });
    const count = res.items?.length ?? 0;
    return {
      valid: true,
      message:
        count > 0
          ? `Connected to Composio (${count} active Auth Config${count === 1 ? "" : "s"}).`
          : "Key is valid! Tip: enable at least one Auth Config (e.g. Gmail) in Composio Dashboard to connect apps.",
      details: { authConfigsCount: count },
    };
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to verify Composio API key.";
    return {
      valid: false,
      error:
        msg.includes("401") || /invalid|unauth/i.test(msg)
          ? "Invalid Composio Platform key. Grab a valid ak_… key from dashboard.composio.dev → Platform → API Keys."
          : msg,
    };
  }
}

export async function validateToolKey(
  provider: ToolKeyProvider,
  apiKey: string,
): Promise<ToolKeyValidationResult> {
  return provider === "daytona"
    ? validateDaytonaApiKey(apiKey)
    : validateComposioApiKey(apiKey);
}
