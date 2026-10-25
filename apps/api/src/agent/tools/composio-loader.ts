import { createHash } from "node:crypto";
import { Composio } from "@composio/core";
import { VercelProvider } from "@composio/vercel";
import { getEffectiveComposioConfig } from "@kairobot/api-contract/tool-keys";
import { connections, db } from "@kairobot/db";
import { and, eq } from "drizzle-orm";

interface CachedComposioTools {
  tools: Record<string, any>;
  keyHash: string;
  expiresAt: number;
}

const COMPOSIO_CACHE_TTL_MS = 15 * 60 * 1000;
const composioToolsCache = new Map<string, CachedComposioTools>();
const composioClientsByKey = new Map<string, Composio<VercelProvider>>();

function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex").slice(0, 16);
}

function getComposioClientForKey(apiKey: string): Composio<VercelProvider> {
  const keyHash = hashKey(apiKey);
  const existing = composioClientsByKey.get(keyHash);
  if (existing) return existing;
  if (composioClientsByKey.size > 100) {
    const oldest = composioClientsByKey.keys().next().value;
    if (oldest) composioClientsByKey.delete(oldest);
  }
  const client = new Composio({
    apiKey,
    provider: new VercelProvider(),
  });
  composioClientsByKey.set(keyHash, client);
  return client;
}

export async function loadComposioTools(
  userId: string,
): Promise<Record<string, any>> {
  const { apiKey: composioApiKey } = await getEffectiveComposioConfig(userId);
  if (!composioApiKey) return {};

  const keyHash = hashKey(composioApiKey);
  const cachedComposio = composioToolsCache.get(userId);
  if (
    cachedComposio &&
    cachedComposio.keyHash === keyHash &&
    Date.now() < cachedComposio.expiresAt
  ) {
    return cachedComposio.tools;
  }

  try {
    const composio = getComposioClientForKey(composioApiKey);
    const [existingConn] = await db
      .select()
      .from(connections)
      .where(
        and(
          eq(connections.userId, userId),
          eq(connections.provider, "composio"),
          eq(connections.status, "active"),
        ),
      );

    let session: any = null;
    if (existingConn?.externalAccountId) {
      try {
        session = await composio.use(existingConn.externalAccountId);
      } catch {
        session = null;
      }
    }

    if (!session) {
      session = await composio.create(userId, {
        sandbox: { enable: false },
        manageConnections: true,
      });

      if (existingConn) {
        await db
          .update(connections)
          .set({
            externalAccountId: session.sessionId,
            updatedAt: new Date(),
          })
          .where(eq(connections.id, existingConn.id));
      } else {
        await db.insert(connections).values({
          userId,
          provider: "composio",
          externalAccountId: session.sessionId,
          status: "active",
        });
      }
    }

    const composioTools = await session.tools();
    const extracted: Record<string, any> = {};
    if (Array.isArray(composioTools)) {
      for (const t of composioTools) {
        if (t && typeof t === "object" && "name" in t) {
          extracted[t.name] = t;
        }
      }
    } else if (composioTools && typeof composioTools === "object") {
      for (const [key, value] of Object.entries(composioTools)) {
        if (value) extracted[key] = value;
      }
    }

    if (composioToolsCache.size > 500) {
      const oldestKey = composioToolsCache.keys().next().value;
      if (oldestKey) composioToolsCache.delete(oldestKey);
    }
    composioToolsCache.set(userId, {
      tools: extracted,
      keyHash,
      expiresAt: Date.now() + COMPOSIO_CACHE_TTL_MS,
    });
    return extracted;
  } catch (err) {
    console.warn("Failed to initialize Composio session:", err);
    return {};
  }
}
