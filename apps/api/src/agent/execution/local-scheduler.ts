import { agentEventHub } from "@kairobot/api-contract";
import { db, runs, schedules } from "@kairobot/db";
import { and, eq, sql } from "drizzle-orm";
import { executeAgentRun } from "../execute.js";
import { cronMatchesDate } from "./cron-matcher.js";

export { cronMatchesDate } from "./cron-matcher.js";

type GlobalWithScheduler = typeof globalThis & {
  __kairobotLocalSchedulerTimer?: ReturnType<typeof setInterval>;
  __kairobotFiredScheduleKeys?: Set<string>;
  __kairobotSchedulerTicking?: boolean;
};

const g = globalThis as GlobalWithScheduler;

if (!g.__kairobotFiredScheduleKeys) {
  g.__kairobotFiredScheduleKeys = new Set<string>();
}

const firedKeys = g.__kairobotFiredScheduleKeys;

function markFired(key: string) {
  firedKeys.add(key);
  if (firedKeys.size > 500) {
    const first = firedKeys.values().next().value;
    if (first) firedKeys.delete(first);
  }
}

async function runAndPublish(
  agentId: string,
  runId: string,
  fallbackConversationId: string | null,
) {
  const result = await executeAgentRun(runId);
  if (!result) return;
  agentEventHub.publish(agentId, {
    type: "run_status",
    runId: result.id,
    status: result.status,
    output: "output" in result ? result.output : undefined,
    conversationId:
      "conversationId" in result ? result.conversationId : fallbackConversationId,
  });
}

async function pollOneOffRuns() {
  const dueOneOffRuns = await db
    .select()
    .from(runs)
    .where(
      and(
        eq(runs.status, "queued"),
        eq(runs.triggerType, "schedule"),
        sql`(${runs.input}->>'scheduledFor') IS NOT NULL`,
        sql`(${runs.input}->>'recurringScheduleId') IS NULL`,
        sql`(${runs.input}->>'scheduledFor')::timestamptz <= NOW()`,
      ),
    );

  for (const run of dueOneOffRuns) {
    const dedupeKey = `oneoff:${run.id}`;
    if (firedKeys.has(dedupeKey)) continue;
    markFired(dedupeKey);

    void (async () => {
      try {
        console.log(
          `[local-scheduler] Firing due one-off reminder run ${run.id}`,
        );
        await runAndPublish(run.agentId, run.id, run.conversationId);
      } catch (err) {
        console.error(
          `[local-scheduler] Error executing one-off reminder ${run.id}:`,
          err,
        );
      }
    })();
  }
}

async function pollRecurringSchedules(now: Date, hasTriggerKey: boolean) {
  const activeSchedules = await db
    .select()
    .from(schedules)
    .where(eq(schedules.status, "active"));

  for (const sched of activeSchedules) {
    if (hasTriggerKey && sched.triggerScheduleId) continue;

    const { matches, minuteKey } = cronMatchesDate(
      sched.cronExpression,
      now,
      sched.timezone || "UTC",
    );
    if (!matches) continue;

    const dedupeKey = `${sched.id}:${minuteKey}`;
    if (firedKeys.has(dedupeKey)) continue;
    markFired(dedupeKey);

    void (async () => {
      try {
        const [newRun] = await db
          .insert(runs)
          .values({
            userId: sched.userId,
            agentId: sched.agentId,
            conversationId: sched.conversationId ?? null,
            status: "queued",
            triggerType: "schedule",
            input: {
              prompt: sched.prompt,
              scheduledTaskName: sched.name,
              scheduledFor: now.toISOString(),
              recurringScheduleId: sched.id,
            },
          })
          .returning();

        if (!newRun) return;

        agentEventHub.publish(sched.agentId, {
          type: "schedule_fired",
          scheduleId: sched.id,
          runId: newRun.id,
          name: sched.name,
        });

        console.log(
          `[local-scheduler] Fired '${sched.name}' (${sched.cronExpression}) -> run ${newRun.id}`,
        );

        await runAndPublish(sched.agentId, newRun.id, newRun.conversationId);
      } catch (err) {
        console.error(
          `[local-scheduler] Error executing schedule '${sched.name}' (${sched.id}):`,
          err,
        );
      }
    })();
  }
}

async function runSchedulerTick() {
  if (g.__kairobotSchedulerTicking) return;
  g.__kairobotSchedulerTicking = true;

  try {
    const now = new Date();
    const hasTriggerKey = Boolean(process.env.TRIGGER_SECRET_KEY);
    await pollOneOffRuns();
    await pollRecurringSchedules(now, hasTriggerKey);
  } catch (err) {
    console.error("[local-scheduler] Tick error:", err);
  } finally {
    g.__kairobotSchedulerTicking = false;
  }
}

export function initLocalScheduler() {
  if (g.__kairobotLocalSchedulerTimer) {
    clearInterval(g.__kairobotLocalSchedulerTimer);
  }

  console.log("[local-scheduler] Built-in recurring cron scheduler started");

  g.__kairobotLocalSchedulerTimer = setInterval(() => {
    void runSchedulerTick();
  }, 15_000);
}
