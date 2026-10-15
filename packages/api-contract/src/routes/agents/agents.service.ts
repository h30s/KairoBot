import {
  agents,
  agentTools,
  conversations,
  db,
  getRedis,
  messages,
  schedules,
} from "@kairobot/db";
import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { schedules as triggerSchedules } from "@trigger.dev/sdk";
import { ALL_INTERNAL_TOOLS } from "./agents.tools-list.js";
import type {
  CreateAgentInput,
  UpdateAgentInput,
} from "./agents.schema.js";

export * from "./agents.runs.js";

export async function listAgents(userId: string) {
  const userAgents = await db
    .select({
      ...getTableColumns(agents),
      lastMessage: sql<string | null>`(
        SELECT coalesce(m.content->>'text', m.content->>'prompt', '')
        FROM ${conversations} c
        JOIN ${messages} m ON m.conversation_id = c.id
        WHERE c.agent_id = "agents"."id"
        ORDER BY m.created_at DESC
        LIMIT 1
      )`.as("last_message"),
    })
    .from(agents)
    .where(eq(agents.userId, userId))
    .orderBy(desc(agents.createdAt));
  return { agents: userAgents };
}

export async function getAgent(id: string, userId: string) {
  const [agent] = await db
    .select()
    .from(agents)
    .where(and(eq(agents.id, id), eq(agents.userId, userId)));
  if (!agent) {
    return null;
  }
  return { agent };
}

export async function getAgentSummary(id: string, userId?: string) {
  const [agent] = await db
    .select({
      name: agents.name,
      description: agents.description,
    })
    .from(agents)
    .where(
      userId
        ? and(eq(agents.id, id), eq(agents.userId, userId))
        : eq(agents.id, id),
    );
  return agent ?? null;
}

export async function createAgent(userId: string, data: CreateAgentInput) {
  const [agent] = await db
    .insert(agents)
    .values({
      userId,
      name: data.name,
      description: data.description,
      instructions: data.instructions,
      model: data.model,
      maxSteps: data.maxSteps,
      autonomy: data.autonomy,
      status: "active",
    })
    .returning();

  if (agent) {
    await db.insert(agentTools).values(
      ALL_INTERNAL_TOOLS.map((toolName) => ({
        agentId: agent.id,
        provider: "internal" as const,
        toolName,
        enabled: true,
      })),
    );

    try {
      const { createAgentSandbox } = await import("../../daytona/sandbox.js");
      const sandboxId = await createAgentSandbox(agent.name, userId);
      if (sandboxId) {
        await db
          .update(agents)
          .set({ sandboxId })
          .where(eq(agents.id, agent.id));
        agent.sandboxId = sandboxId;
      }
    } catch (err) {
      console.warn("Failed to create Daytona sandbox for agent:", err);
    }
  }

  return { agent };
}

