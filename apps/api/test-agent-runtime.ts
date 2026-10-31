import { agents, db, runSteps, runs } from "@kairobot/db";
import { asc, eq } from "drizzle-orm";
import { executeAgentRun } from "./src/agent/execute.js";
import { runHardeningTests } from "./test-hardening.js";
import { runWithRetry, setupTestFixtures } from "./test-helpers.js";

async function main() {
  console.log(
    "=== Starting KairoBot Agent Runtime E2E & Hardening Tests ===\n",
  );

  console.log("1. Setting up test user & agent...");
  const { testUserId, testAgent } = await setupTestFixtures();

  console.log("\n4. Test 1: 'What time is it?' (Single tool loop)...");
  const [run1] = await db
    .insert(runs)
    .values({
      userId: testUserId,
      agentId: testAgent.id,
      status: "queued",
      triggerType: "manual",
      input: { prompt: "What time is it?" },
    })
    .returning();
  console.log("   Queued run 1:", run1.id);

  console.log("   Executing agent run through ToolLoopAgent...");
  await runWithRetry(run1.id);

  const [completedRun1] = await db
    .select()
    .from(runs)
    .where(eq(runs.id, run1.id));
  const steps1 = await db
    .select()
    .from(runSteps)
    .where(eq(runSteps.runId, run1.id))
    .orderBy(asc(runSteps.stepNumber));

  console.log("   Run 1 Status:", completedRun1.status);
  console.log("   Run 1 Output:", JSON.stringify(completedRun1.output));
  console.log(`   Run 1 Steps recorded (${steps1.length}):`);
  for (const s of steps1) {
    console.log(
      `     Step ${s.stepNumber} [${s.type}] (${s.status})${s.toolName ? ` tool=${s.toolName}` : ""}`,
    );
  }

  if (completedRun1.status !== "completed") {
    throw new Error(`Test 1 Failed: Run status is ${completedRun1.status}`);
  }
  const hasTimeToolCall = steps1.some(
    (s) => s.type === "tool" && s.toolName === "get_current_time",
  );
  if (!hasTimeToolCall) {
    throw new Error("Test 1 Failed: get_current_time was not invoked");
  }
  console.log("   -> Test 1 PASSED!");

  await new Promise((r) => setTimeout(r, 4000));

  console.log("\n5. Test 2: Multi-step tool interaction...");
  const [run2] = await db
    .insert(runs)
    .values({
      userId: testUserId,
      agentId: testAgent.id,
      status: "queued",
      triggerType: "manual",
      input: {
        prompt:
          "Please calculate 125 * 8, and also tell me what time it is right now.",
      },
    })
    .returning();
  console.log("   Queued run 2:", run2.id);

  await runWithRetry(run2.id);

