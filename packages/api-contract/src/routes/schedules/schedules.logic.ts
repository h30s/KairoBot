import { db, runs, schedules } from "@kairobot/db";
import { schedules as triggerSchedules } from "@trigger.dev/sdk";
import { and, desc, eq } from "drizzle-orm";
import { agentEventHub } from "../runs/runs.logic.js";
import type {
  CreateScheduleInput,
  UpdateScheduleInput,
} from "./schedules.schema.js";
import { normalizeTriggerTimezone } from "./schedules.timezone.js";

export * from "./schedules.timezone.js";
export * from "./schedules.natural.js";
export * from "./schedules.auto.js";

export async function listSchedules(userId: string, agentId?: string) {
  const whereClause = agentId
    ? and(eq(schedules.userId, userId), eq(schedules.agentId, agentId))
    : eq(schedules.userId, userId);

  const items = await db
    .select()
    .from(schedules)
    .where(whereClause)
    .orderBy(desc(schedules.createdAt));

  return { schedules: items };
}

export async function getSchedule(id: string, userId: string) {
  const [schedule] = await db
    .select()
    .from(schedules)
    .where(and(eq(schedules.id, id), eq(schedules.userId, userId)));

  return schedule ?? null;
}

export async function createSchedule(
  userId: string,
  data: CreateScheduleInput,
) {
  const normalizedTimezone = normalizeTriggerTimezone(data.timezone);

  const [inserted] = await db
    .insert(schedules)
    .values({
      userId,
      agentId: data.agentId,
      conversationId: data.conversationId ?? null,
      name: data.name,
      prompt: data.prompt,
      cronExpression: data.cronExpression,
      timezone: normalizedTimezone,
      status: "active",
    })
    .returning();

  if (!inserted) {
    throw new Error("Failed to create schedule in database");
  }

  try {
    const triggerSched = await triggerSchedules.create({
      task: "scheduled-agent-task",
      cron: data.cronExpression,
      timezone: normalizedTimezone,
      deduplicationKey: inserted.id,
      externalId: inserted.id,
      window: "0m",
    });

    if (triggerSched?.id) {
      await db
        .update(schedules)
        .set({ triggerScheduleId: triggerSched.id })
        .where(eq(schedules.id, inserted.id));
      inserted.triggerScheduleId = triggerSched.id;
    }
  } catch (err) {
    console.warn(
      "Could not register recurring schedule with Trigger.dev:",
      err,
    );
  }

  agentEventHub.publish(data.agentId, {
    type: "schedule_updated",
    scheduleId: inserted.id,
    action: "created",
  });

  return { schedule: inserted };
}

