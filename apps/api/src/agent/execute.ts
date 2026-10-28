import { runEventHub } from "@kairobot/api-contract";
import { connections, db, messages, runSteps, runs } from "@kairobot/db";
import { ToolLoopAgent } from "ai";
import { and, asc, eq, ne } from "drizzle-orm";
import { buildAgentTools } from "./tools.js";
import {
  abortActiveRun,
  registerRunAbortController,
  removeRunAbortController,
  sanitizeErrorMessage,
} from "./execution/abort-and-sanitize.js";
import {
  broadcastRunStart,
  handleInitialClaim,
  validateAgentAndRun,
} from "./execution/claim-and-validate.js";
import { prepareInputMessages } from "./execution/message-preparer.js";
import { buildSystemInstructions } from "./execution/prompt-builder.js";
import { resolveModel } from "./execution/resolve-model.js";
import {
  completeRunExecution,
  handleRunError,
  synthesizeFinalTextIfMissing,
} from "./execution/run-finalizer.js";
import { runAgentStreamLoop } from "./execution/stream-loop.js";

export { abortActiveRun, sanitizeErrorMessage };

export async function executeAgentRun(
  runId: string,
  options?: { signal?: AbortSignal },
) {
  const claimResult = await handleInitialClaim(runId, options, db);
  if (claimResult.earlyExit) return claimResult.run;
  const runRecord = claimResult.run;

  const agentRecord = await validateAgentAndRun(runId, runRecord, db);
  broadcastRunStart(runRecord, agentRecord);

  const abortController = new AbortController();
  registerRunAbortController(runId, abortController);

  const timeoutId = setTimeout(
    () => {
      abortController.abort(
        new Error("Run execution timed out (maximum 10 minutes exceeded)"),
      );
    },
    10 * 60 * 1000,
  );

  if (options?.signal) {
    if (options.signal.aborted) {
      abortController.abort(options.signal.reason);
    } else {
      options.signal.addEventListener(
        "abort",
        () => abortController.abort(options.signal?.reason),
        { once: true },
      );
    }
  }

  let resolvedTools: Awaited<ReturnType<typeof buildAgentTools>> | null = null;

  try {
    if (abortController.signal.aborted) {
      const [cancelledRun] = await db
        .update(runs)
        .set({ status: "cancelled", completedAt: new Date() })
        .where(and(eq(runs.id, runId), eq(runs.status, "running")))
        .returning();
      const [current] = await db.select().from(runs).where(eq(runs.id, runId));
      return cancelledRun ?? current ?? runRecord;
    }

    await db.delete(runSteps).where(eq(runSteps.runId, runId));

    const runInputObj =
      typeof runRecord.input === "object" && runRecord.input !== null
        ? (runRecord.input as Record<string, any>)
        : {};
    const delegationDepth =
      typeof runInputObj.delegationDepth === "number"
        ? runInputObj.delegationDepth
        : 0;

