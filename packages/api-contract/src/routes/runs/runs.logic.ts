import { db, messages, runSteps, runs } from "@kairobot/db";
import { runs as triggerRuns } from "@trigger.dev/sdk";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import {
  agentEventHub,
  getDirectRunCanceller,
  runEventHub,
} from "./runs.events.js";

export * from "./runs.events.js";

export async function listRuns(userId: string, agentId?: string) {
  const userRuns = await db
    .select()
    .from(runs)
    .where(
      agentId
        ? and(eq(runs.userId, userId), eq(runs.agentId, agentId))
        : eq(runs.userId, userId),
    )
    .orderBy(desc(runs.createdAt));
  return { runs: userRuns };
}

export async function getRun(runId: string, userId: string) {
  const [[run], steps] = await Promise.all([
    db
      .select()
      .from(runs)
      .where(and(eq(runs.id, runId), eq(runs.userId, userId))),
    db
      .select()
      .from(runSteps)
      .where(eq(runSteps.runId, runId))
      .orderBy(asc(runSteps.stepNumber)),
  ]);

  if (!run) {
    return null;
  }

  return { run, steps };
}

export async function cancelRun(runId: string, userId: string) {
  const stopMessageText = "Execution stopped by user.";

  const [cancelled] = await db
    .update(runs)
    .set({
      status: "cancelled",
      output: { text: stopMessageText },
      completedAt: new Date(),
    })
    .where(
      and(
        eq(runs.id, runId),
        eq(runs.userId, userId),
        inArray(runs.status, ["queued", "running"]),
      ),
    )
    .returning();

  if (cancelled) {
    if (cancelled.conversationId) {
      try {
        await db.insert(messages).values({
          conversationId: cancelled.conversationId,
          role: "assistant",
          content: { text: stopMessageText },
        });
      } catch (msgErr) {
        console.warn("Failed to insert cancellation message:", msgErr);
      }
    }
    try {
      getDirectRunCanceller()?.(runId, "Run cancelled by user");
    } catch {}

    runEventHub.publish(runId, {
      type: "status",
      status: "cancelled",
      output: { text: stopMessageText },
    });
    runEventHub.publish(runId, {
      type: "done",
      status: "cancelled",
      output: { text: stopMessageText },
    });

    if (cancelled.agentId) {
      agentEventHub.publish(
        cancelled.agentId,
        {
          type: "run_status",
          runId,
          status: "cancelled",
          output: { text: stopMessageText },
          conversationId: cancelled.conversationId,
        },
        userId,
      );
    }

    triggerRuns.cancel(runId).catch(() => {});
    return { run: cancelled, status: 200 as const };
  }

  const [existingRun] = await db
    .select()
    .from(runs)
    .where(and(eq(runs.id, runId), eq(runs.userId, userId)));

  if (!existingRun) {
    return { error: "Run not found", status: 404 as const };
  }

  return { run: existingRun, status: 200 as const };
}
