import {
  deleteMemory,
  searchMemories,
  setMemory,
} from "@kairobot/api-contract";
import { tool } from "ai";
import { z } from "zod";

export function createMemoryTools(userId: string, agentId: string) {
  const search_memory = tool({
    description:
      "Search and retrieve stored memories, user facts, preferences, instructions, or notes from this agent's long-term memory across sessions. If query is omitted or empty, lists recent memories for this agent.",
    inputSchema: z.object({
      query: z
        .string()
        .optional()
        .describe(
          "Search keywords or topic to match in memory key, category, or content",
        ),
      category: z
        .string()
        .optional()
        .describe(
          "Optional category to filter by (e.g. 'preferences', 'profile', 'work', 'notes')",
        ),
      limit: z
        .number()
        .optional()
        .default(10)
        .describe("Maximum number of memories to return (default: 10)"),
    }),
    execute: async ({ query, category, limit }) => {
      try {
        const results = await searchMemories({
          userId,
          agentId,
          query,
          category,
          limit,
        });

        if (results.length === 0) {
          return {
            success: true,
            count: 0,
            message: query
              ? `No memories found matching "${query}".`
              : "No memories found.",
            memories: [],
          };
        }

        return {
          success: true,
          count: results.length,
          memories: results.map((m) => ({
            id: m.id,
            key: m.key,
            content: m.content,
            category: m.category,
            updatedAt: m.updatedAt,
          })),
        };
      } catch (err: unknown) {
        return {
          success: false,
          error:
            err instanceof Error ? err.message : "Failed to search memories",
        };
      }
    },
  });

