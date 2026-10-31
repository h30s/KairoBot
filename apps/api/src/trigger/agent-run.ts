import { agentEventHub } from "@kairobot/api-contract";
import { db, runs, schedules } from "@kairobot/db";
import { task, schedules as triggerSchedules } from "@trigger.dev/sdk";
import { and, eq, gte, inArray, or, sql } from "drizzle-orm";
import { executeAgentRun } from "../agent/execute.js";

export const agentRunTask = task({
  id: "agent-run",
  retry: {
    maxAttempts: 1, // Runs are managed atomically by database transitions; disable blind retries
  },
  run: async (payload: { runId: string }, { ctx }: { ctx?: any } = {}) => {
    try {
      const result = await executeAgentRun(payload.runId, { signal: ctx?.signal });
      if (result && "agentId" in result) {
        agentEventHub.publish(
          result.agentId,
          {
            type: "run_status",
            runId: result.id,
            status: result.status,
            output: "output" in result ? result.output : undefined,
            conversationId: result.conversationId ?? null,
          },
          result.userId,
        );
      }
      return result;
    } catch (err: any) {
      const [failedRun] = await db.select().from(runs).where(eq(runs.id, payload.runId));
      if (failedRun) {
        agentEventHub.publish(
          failedRun.agentId,
          {
            type: "run_status",
            runId: failedRun.id,
            status: "failed",
            error: err?.message || "Task failed",
            conversationId: failedRun.conversationId,
          },
          failedRun.userId,
        );
      }
      throw err;
    }
  },
  onCancel: async ({ payload }: any) => {
    if (!payload?.runId) return;
    const [cancelledRun] = await db
      .update(runs)
      .set({
        status: "cancelled",
        completedAt: new Date(),
      })
      .where(
        and(
          eq(runs.id, payload.runId),
          inArray(runs.status, ["queued", "running"]),
        ),
      )
      .returning();
    if (cancelledRun) {
      agentEventHub.publish(
        cancelledRun.agentId,
        {
          type: "run_status",
          runId: cancelledRun.id,
          status: "cancelled",
          conversationId: cancelledRun.conversationId,
        },
        cancelledRun.userId,
      );
    }
  },
});

export const scheduledAgentTask = triggerSchedules.task({
  id: "scheduled-agent-task",
  retry: {
    maxAttempts: 1,
  },
  run: async (payload: any, { ctx }: { ctx?: any } = {}) => {
    const targetId =
      payload?.externalId ??
      payload?.scheduleId ??
      payload?.id ??
      payload?.triggerScheduleId;

    if (!targetId) {
      console.warn(
        "scheduled-agent-task fired without scheduleId or externalId:",
        payload,
      );
      return;
    }

