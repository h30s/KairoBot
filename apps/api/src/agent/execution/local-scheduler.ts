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

