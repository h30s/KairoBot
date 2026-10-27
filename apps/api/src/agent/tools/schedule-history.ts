import { db, runs } from "@kairobot/db";
import { tool } from "ai";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";

export function getTaskHistoryTool(userId: string, agentId: string) {
  return tool({
    description:
      "Get the execution history of scheduled tasks and reminders. " +
      "Use this to find out: " +
      "(1) How many scheduled tasks have run, " +
      "(2) When each task ran (start time, completion time, duration), " +
      "(3) What tasks ran (name, prompt, trigger type), " +
      "(4) The status and results/output of past executions (completed, failed, errors). " +
      "ALWAYS use this whenever the user asks 'did my reminder run?', 'what tasks ran?', 'show task history', 'when did my task run?', or 'how many times did my schedule run?'.",
    inputSchema: z.object({
      taskId: z
        .string()
        .optional()
        .describe(
          "Optional specific schedule ID or run ID to filter history for",
        ),
      taskName: z
        .string()
        .optional()
        .describe(
          "Optional fuzzy task name to search in execution history (e.g. 'crypto', 'tea reminder')",
        ),
      status: z
        .enum(["all", "completed", "failed", "cancelled", "running"])
        .default("all")
        .describe(
          "Filter by execution status: 'all', 'completed', 'failed', 'cancelled', 'running'",
        ),
      limit: z
        .number()
        .default(20)
        .describe(
          "Maximum number of past execution records to return (1-50, default 20)",
        ),
    }),
    execute: async ({ taskId, taskName, status, limit }) => {
      const conditions = [
        eq(runs.userId, userId),
        eq(runs.agentId, agentId),
        eq(runs.triggerType, "schedule"),
      ];

      if (status && status !== "all") {
        conditions.push(eq(runs.status, status as any));
      }

      if (taskId) {
        conditions.push(eq(runs.id, taskId));
      }

      const pastRuns = await db
        .select({
          id: runs.id,
          status: runs.status,
          triggerType: runs.triggerType,
          input: runs.input,
          output: runs.output,
          error: runs.error,
          startedAt: runs.startedAt,
          completedAt: runs.completedAt,
          createdAt: runs.createdAt,
        })
        .from(runs)
        .where(and(...conditions))
        .orderBy(desc(runs.createdAt))
        .limit(Math.min(50, Math.max(1, limit ?? 20)));

