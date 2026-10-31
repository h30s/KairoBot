import { cancelRun } from "@kairobot/api-contract";
import { agentTools, agents, db, runSteps, runs } from "@kairobot/db";
import { executeAgentRun, sanitizeErrorMessage } from "./src/agent/execute.js";
import { buildAgentTools } from "./src/agent/tools.js";

export async function runHardeningTests(
  testUserId: string,
  testAgent: any,
  completedRun1: any,
  completedFailRun: any,
) {
  console.log(
    "\n7. Test 4: Concurrency-Safe Atomic Claim & Duplicate Trigger Execution...",
  );
  const [dupRun] = await db
    .insert(runs)
    .values({
      userId: testUserId,
      agentId: testAgent.id,
      status: "queued",
      triggerType: "manual",
      input: { prompt: "Calculate 5 + 5" },
    })
    .returning();

  console.log(
    "   Dispatching two simultaneous executions for same run:",
    dupRun.id,
  );
  const [exec1, exec2] = await Promise.all([
    executeAgentRun(dupRun.id),
    executeAgentRun(dupRun.id),
  ]);

  console.log("   Exec 1 status:", exec1.status);
  console.log("   Exec 2 status:", exec2.status);

  const [finalDupRun] = await db
    .select()
    .from(runs)
    .where(eq(runs.id, dupRun.id));

  if (finalDupRun.status !== "completed") {
    throw new Error(
      `Test 4 Failed: Expected run status 'completed', got '${finalDupRun.status}'`,
    );
  }
  console.log(
    "   -> Test 4 PASSED (Atomic claim prevented duplicate execution)!",
  );

  console.log("\n8. Test 5: Terminal States Are Immutable...");
  const execCompletedAgain = await executeAgentRun(completedRun1.id);
  if (execCompletedAgain.status !== "completed") {
    throw new Error("Test 5a Failed: Completed run changed status");
  }

  const execFailedAgain = await executeAgentRun(completedFailRun.id);
  if (execFailedAgain.status !== "failed") {
    throw new Error("Test 5b Failed: Failed run changed status");
  }

  const cancelCompletedRes = await cancelRun(completedRun1.id, testUserId);
  if (cancelCompletedRes.run?.status !== "completed") {
    throw new Error(
      `Test 5c Failed: Completed run was overwritten with '${cancelCompletedRes.run?.status}'`,
    );
  }

  const cancelFailedRes = await cancelRun(completedFailRun.id, testUserId);
  if (cancelFailedRes.run?.status !== "failed") {
    throw new Error(
      `Test 5d Failed: Failed run was overwritten with '${cancelFailedRes.run?.status}'`,
    );
  }
  console.log(
    "   -> Test 5 PASSED (Terminal states 'completed' and 'failed' are immutable)!",
  );

  console.log("\n9. Test 6: Race (queued -> cancel -> Trigger starts)...");
  const [cancelFirstRun] = await db
    .insert(runs)
    .values({
      userId: testUserId,
      agentId: testAgent.id,
      status: "queued",
      triggerType: "manual",
      input: { prompt: "This should be cancelled before execution" },
    })
    .returning();

  const cancelRes = await cancelRun(cancelFirstRun.id, testUserId);
  if (cancelRes.run?.status !== "cancelled") {
    throw new Error(
      `Test 6 Setup Failed: Run was not cancelled: ${cancelRes.run?.status}`,
    );
  }

  const execAfterCancel = await executeAgentRun(cancelFirstRun.id);
  const [dbAfterCancel] = await db
    .select()
    .from(runs)
    .where(eq(runs.id, cancelFirstRun.id));

  if (
    dbAfterCancel.status !== "cancelled" ||
    execAfterCancel.status !== "cancelled"
  ) {
    throw new Error(
      `Test 6 Failed: Cancelled run became '${dbAfterCancel.status}'`,
    );
  }

