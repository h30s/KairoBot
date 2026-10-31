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

  const completedRun = completedRunRows[0];

  publishRunStatus({
    runId: runRecord.id,
    agentId: agentRecord.id,
    userId: runRecord.userId,
    conversationId: runRecord.conversationId,
    status: "completed",
    eventType: "done",
    output: finalOutput,
  });

  if (!completedRun) {
    const [finalRun] = await db.select().from(runs).where(eq(runs.id, runId));
    return finalRun ?? { id: runId, status: "cancelled", output: finalOutput };
  }

  const { isSchedule, inputObj } = isScheduledRun(runRecord);
  if (isSchedule && runRecord.userId) {
    const scheduledTaskName =
      inputObj?.scheduledTaskName || agentRecord.name || "Scheduled Task";
    const notificationBody =
      finalText.slice(0, 180) ||
      (typeof inputObj === "string" ? inputObj : inputObj?.prompt) ||
      "Your scheduled task has completed.";

    try {
      await sendUserPushNotification(runRecord.userId, {
        title: scheduledTaskName,
        body: notificationBody,
        url: buildNotificationUrl(agentRecord.id, runRecord.id, runRecord.conversationId),
        tag: `schedule-${runRecord.id}`,
      });
    } catch (err) {
      console.warn("Failed to dispatch scheduled push notification:", err);
    }
  }

  return completedRun;
}

export async function handleRunError(params: {
  runId: string;
  runRecord: any;
  agentRecord: any;
  error: unknown;
  aborted: boolean;
  safeError: string;
}) {
  const { runId, runRecord, agentRecord, aborted, safeError } = params;
  const [currentRun] = await db.select().from(runs).where(eq(runs.id, runId));
  const targetAgentId = agentRecord?.id ?? runRecord.agentId;

  if (currentRun?.status === "cancelled" || aborted) {
    const stopMessageText = "Execution stopped by user.";
    if (currentRun?.status !== "cancelled" || !currentRun?.output) {
      await db
        .update(runs)
        .set({
          status: "cancelled",
          output: currentRun?.output || { text: stopMessageText },
          completedAt: new Date(),
        })
        .where(eq(runs.id, runId));

      if (runRecord.conversationId) {
        try {
          await db.insert(messages).values({
            conversationId: runRecord.conversationId,
            role: "assistant",
            content: { text: stopMessageText },
          });
        } catch {}
      }
    }

    publishRunStatus({
      runId,
      agentId: targetAgentId,
      userId: runRecord.userId,
      conversationId: runRecord.conversationId,
      status: "cancelled",
      output: currentRun?.output || { text: stopMessageText },
    });
    const [finalRun] = await db.select().from(runs).where(eq(runs.id, runId));
    return finalRun ?? currentRun;
  }

  await db
    .update(runs)
    .set({
      status: "failed",
      error: safeError,
      completedAt: new Date(),
    })
    .where(eq(runs.id, runId));

  publishRunStatus({
    runId,
    agentId: targetAgentId,
    userId: runRecord.userId,
    conversationId: runRecord.conversationId,
    status: "failed",
    error: safeError,
  });

  const { isSchedule, inputObj } = isScheduledRun(runRecord);
  if (isSchedule && runRecord.userId) {
    const scheduledTaskName =
      inputObj?.scheduledTaskName || agentRecord?.name || "Scheduled Task";
    sendUserPushNotification(runRecord.userId, {
      title: `⚠️ ${scheduledTaskName} (Failed)`,
      body: safeError || "Scheduled task failed to complete.",
      url: buildNotificationUrl(runRecord.agentId, runRecord.id, runRecord.conversationId),
      tag: `schedule-${runRecord.id}`,
    }).catch((err) => {
      console.warn("Failed to dispatch scheduled failure push notification:", err);
    });
  }

  throw new Error(safeError);
}
