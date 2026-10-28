import { db, runs, schedules } from "@kairobot/db";
import { and, desc, eq, inArray } from "drizzle-orm";

export async function handleListAction(userId: string, agentId: string) {
  const queuedRuns = await db
    .select({
      id: runs.id,
      agentId: runs.agentId,
      status: runs.status,
      triggerType: runs.triggerType,
      input: runs.input,
      createdAt: runs.createdAt,
    })
    .from(runs)
    .where(
      and(
        eq(runs.userId, userId),
        eq(runs.agentId, agentId),
        eq(runs.status, "queued"),
        eq(runs.triggerType, "schedule"),
      ),
    )
    .orderBy(desc(runs.createdAt));

  const activeSchedules = await db
    .select()
    .from(schedules)
    .where(
      and(
        eq(schedules.userId, userId),
        eq(schedules.agentId, agentId),
        eq(schedules.status, "active"),
      ),
    )
    .orderBy(desc(schedules.createdAt));

  const recentPastRuns = await db
    .select({
      id: runs.id,
      status: runs.status,
      input: runs.input,
      output: runs.output,
      startedAt: runs.startedAt,
      completedAt: runs.completedAt,
    })
    .from(runs)
    .where(
      and(
        eq(runs.userId, userId),
        eq(runs.agentId, agentId),
        eq(runs.triggerType, "schedule"),
        inArray(runs.status, ["completed", "failed"]),
      ),
    )
    .orderBy(desc(runs.createdAt))
    .limit(3);

  const formattedQueued = queuedRuns.map((r) => {
    const inp = (r.input as any) ?? {};
    return {
      id: r.id,
      type: "delayed_reminder" as const,
      name: inp.scheduledTaskName ?? "Unnamed Reminder",
      prompt: inp.prompt ?? (typeof inp === "string" ? inp : ""),
      scheduledFor: inp.scheduledFor ?? null,
      status: r.status,
      createdAt: r.createdAt,
    };
  });

  const formattedRecurring = activeSchedules.map((s) => ({
    id: s.id,
    type: "recurring_schedule" as const,
    name: s.name,
    prompt: s.prompt,
    cronExpression: s.cronExpression,
    timezone: s.timezone,
    status: s.status,
    createdAt: s.createdAt,
  }));

  const totalActive = formattedQueued.length + formattedRecurring.length;
  const totalPastExecuted = recentPastRuns.length;

  return {
    totalActive,
    queuedReminders: formattedQueued,
    recurringSchedules: formattedRecurring,
    recentExecutionSummary: {
      recentlyCompletedCount: totalPastExecuted,
      latestExecution: recentPastRuns[0]
        ? {
            id: recentPastRuns[0].id,
            taskName:
              (recentPastRuns[0].input as any)?.scheduledTaskName ??
              "Scheduled Task",
            status: recentPastRuns[0].status,
            completedAt: recentPastRuns[0].completedAt?.toISOString(),
          }
        : null,
    },
    message:
      totalActive === 0
        ? totalPastExecuted > 0
          ? `You have no active pending tasks, but ${totalPastExecuted} past task(s) ran recently (call action='history' to inspect them).`
          : "You have no active scheduled tasks or queued reminders."
        : `Found ${totalActive} active scheduled item(s): ${formattedQueued.length} queued reminder(s) and ${formattedRecurring.length} recurring schedule(s).`,
  };
}

