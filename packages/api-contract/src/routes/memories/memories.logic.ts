import { db, getRedis, type Memory, memories } from "@kairobot/db";
import { and, desc, eq, ilike, or, type SQL } from "drizzle-orm";

const MEMORY_CACHE_PREFIX = "memory:agent:";
const MEMORY_TTL = 3600;

function getAgentMemoriesCacheKey(agentId: string): string {
  return `${MEMORY_CACHE_PREFIX}${agentId}:all`;
}

async function invalidateAgentMemoryCache(agentId: string): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.del(getAgentMemoriesCacheKey(agentId)).catch(() => {});
  }
}

export interface SearchMemoriesParams {
  userId: string;
  agentId: string;
  query?: string;
  category?: string;
  limit?: number;
}

export async function searchMemories(
  params: SearchMemoriesParams,
): Promise<Memory[]> {
  const { userId, agentId, query, category, limit = 20 } = params;
  const redis = getRedis();

  if (!query && !category && redis) {
    try {
      const cached = await redis.get<Memory[]>(
        getAgentMemoriesCacheKey(agentId),
      );
      if (cached && Array.isArray(cached)) {
        return cached.slice(0, limit);
      }
    } catch {
    }
  }

  const conditions: SQL[] = [
    eq(memories.userId, userId),
    eq(memories.agentId, agentId),
  ];

  if (category) {
    conditions.push(eq(memories.category, category));
  }

  if (query?.trim()) {
    const tokens = query
      .trim()
      .split(/\s+/)
      .map((t) => t.replace(/[%_]/g, "").trim())
      .filter((t) => t.length >= 2)
      .slice(0, 8);

    const patterns =
      tokens.length > 0 ? tokens.map((t) => `%${t}%`) : [`%${query.trim()}%`];

    const tokenMatches = patterns.flatMap((pattern) => [
      ilike(memories.key, pattern),
      ilike(memories.content, pattern),
      ilike(memories.category, pattern),
    ]);
    const searchMatch = or(...tokenMatches);
    if (searchMatch) {
      conditions.push(searchMatch);
    }
  }

  const results = await db
    .select()
    .from(memories)
    .where(and(...conditions))
    .orderBy(desc(memories.updatedAt))
    .limit(limit);

  if (!query && !category && redis) {
    await redis
      .set(getAgentMemoriesCacheKey(agentId), JSON.stringify(results), {
        ex: MEMORY_TTL,
      })
      .catch(() => {});
  }

  return results;
}

