import { agentEventHub, runEventHub, sendUserPushNotification } from "@kairobot/api-contract";
import { db, messages, runSteps, runs } from "@kairobot/db";
import { asc, eq } from "drizzle-orm";

function isScheduledRun(runRecord: any): {
  isSchedule: boolean;
  inputObj: any;
} {
  const inputObj = runRecord.input as any;
  return {
    isSchedule:
      runRecord.triggerType === "schedule" ||
      Boolean(inputObj?.recurringScheduleId) ||
      Boolean(inputObj?.scheduledTaskName),
    inputObj,
  };
}

function buildNotificationUrl(agentId: string, runId: string, conversationId?: string | null) {
  return conversationId ? `/agent/${agentId}` : `/agent/${agentId}?runId=${runId}`;
}

function publishRunStatus(params: {
  runId: string;
  agentId: string;
  userId: string;
  conversationId?: string | null;
  status: string;
  eventType?: "done" | "status";
  output?: unknown;
  error?: string;
}) {
  const payload = {
    status: params.status,
    ...(params.output !== undefined ? { output: params.output } : {}),
    ...(params.error !== undefined ? { error: params.error } : {}),
  };

  runEventHub.publish(params.runId, {
    type: params.eventType ?? "status",
    ...payload,
  });
  agentEventHub.publish(
    params.agentId,
    {
      type: "run_status",
      runId: params.runId,
      conversationId: params.conversationId,
      ...payload,
    },
    params.userId,
  );
}

export async function synthesizeFinalTextIfMissing(runId: string): Promise<string> {
  const allRunSteps = await db
    .select()
    .from(runSteps)
    .where(eq(runSteps.runId, runId))
    .orderBy(asc(runSteps.stepNumber));

  const fileStep = allRunSteps.find(
    (s) =>
      s.toolName === "create_downloadable_file" ||
      s.toolName === "save_and_share_file",
  );

  if (fileStep?.toolOutput) {
    const out = fileStep.toolOutput as Record<string, any>;
    if (out.inlineArtifactSnippet) {
      return `I have generated your file.\n\n${out.inlineArtifactSnippet}`;
    }
    if (out.downloadUrl) {
      return `I have generated and saved your file: [${out.fileName || "Download file"}](${out.downloadUrl})`;
    }
  }

  return "I have completed the requested actions. Please let me know if you would like me to adjust or expand anything!";
}

export async function completeRunExecution(params: {
  runId: string;
  runRecord: any;
  agentRecord: any;
  finalText: string;
  totalStepsCount: number;
  aggregatedUsage: any;
  pendingStepPersistTasks: Array<Promise<any>>;
}) {
  const {
    runId,
    runRecord,
    agentRecord,
    finalText,
    totalStepsCount,
    aggregatedUsage,
    pendingStepPersistTasks,
  } = params;

  if (pendingStepPersistTasks.length > 0) {
    await Promise.allSettled(pendingStepPersistTasks);
  }

  const finalOutput = {
    text: finalText,
    steps: totalStepsCount,
    usage: aggregatedUsage,
  };

  const [completedRunRows] = await Promise.all([
    db
      .update(runs)
      .set({
        status: "completed",
        output: finalOutput,
        completedAt: new Date(),
      })
      .where(eq(runs.id, runId))
      .returning(),
    runRecord.conversationId && finalText
      ? db
          .insert(messages)
          .values({
            conversationId: runRecord.conversationId,
            role: "assistant",
            content: { text: finalText },
          })
          .returning()
      : Promise.resolve([]),
  ]);

