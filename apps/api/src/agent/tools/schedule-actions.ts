import { agentEventHub } from "@kairobot/api-contract";
import { db, runs, schedules } from "@kairobot/db";
import {
  runs as triggerRuns,
  schedules as triggerSchedules,
} from "@trigger.dev/sdk";
import { and, eq } from "drizzle-orm";

export async function handleCancelAction(
  userId: string,
  agentId: string,
  taskId?: string,
  searchTarget?: string,
) {
  if (taskId) {
    const [cancelledRun] = await db
      .update(runs)
      .set({ status: "cancelled", completedAt: new Date() })
      .where(and(eq(runs.id, taskId), eq(runs.userId, userId), eq(runs.status, "queued")))
      .returning();

    if (cancelledRun) {
      try {
        await triggerRuns.cancel(taskId);
      } catch {}
      const inp = (cancelledRun.input as any) ?? {};
      agentEventHub.publish(agentId, {
        type: "schedule_updated",
        scheduleId: cancelledRun.id,
        action: "deleted",
      });
      return {
        success: true,
        type: "delayed_reminder",
        cancelledId: cancelledRun.id,
        name: inp.scheduledTaskName ?? "Reminder",
        message: `Queued reminder '${inp.scheduledTaskName ?? taskId}' has been successfully cancelled.`,
      };
    }

    const [deletedSchedule] = await db
      .delete(schedules)
      .where(and(eq(schedules.id, taskId), eq(schedules.userId, userId)))
      .returning();

    if (deletedSchedule) {
      if (deletedSchedule.triggerScheduleId) {
        triggerSchedules.del(deletedSchedule.triggerScheduleId).catch(() => {});
      }
      agentEventHub.publish(agentId, {
        type: "schedule_updated",
        scheduleId: deletedSchedule.id,
        action: "deleted",
      });
      return {
        success: true,
        type: "recurring_schedule",
        cancelledId: deletedSchedule.id,
        name: deletedSchedule.name,
        message: `Recurring schedule '${deletedSchedule.name}' has been successfully deleted/cancelled.`,
      };
    }
  }

  const normalize = (s?: string | null) => (s ?? "").trim().toLowerCase();
  if (searchTarget) {
    const queuedRuns = await db
      .select()
      .from(runs)
      .where(
        and(
          eq(runs.userId, userId),
          eq(runs.agentId, agentId),
          eq(runs.status, "queued"),
          eq(runs.triggerType, "schedule"),
        ),
      );

