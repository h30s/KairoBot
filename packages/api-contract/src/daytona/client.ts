import { createHash } from "node:crypto";
import { Daytona, type DaytonaV2Client } from "@daytona/sdk";

interface CachedClient {
  root: Daytona;
  v2: DaytonaV2Client;
}

const clientsByKey = new Map<string, CachedClient>();

export function getDaytonaClient(apiKeyOverride?: string | null): DaytonaV2Client | null {
  const apiKey = (apiKeyOverride ?? process.env.DAYTONA_API_KEY)?.trim();
  if (!apiKey) {
    return null;
  }

  const v2ApiUrl = process.env.DAYTONA_V2_API_URL || process.env.DAYTONA_API_URL;
  const useCustomUrl = v2ApiUrl && !v2ApiUrl.includes("app.daytona.io");
  const cacheKey = createHash("sha256")
    .update(`${apiKey}|${useCustomUrl ? v2ApiUrl : ""}`)
    .digest("hex")
    .slice(0, 24);

  const existing = clientsByKey.get(cacheKey);
  if (existing) {
    return existing.v2;
  }

  if (clientsByKey.size > 100) {
    const oldest = clientsByKey.keys().next().value;
    if (oldest) {
      clientsByKey.get(oldest)?.root.close().catch(() => {});
      clientsByKey.delete(oldest);
    }
  }

  const root = new Daytona({
    apiKey,
    ...(useCustomUrl ? { v2ApiUrl } : {}),
  });
  clientsByKey.set(cacheKey, { root, v2: root.v2 });
  return root.v2;
}
