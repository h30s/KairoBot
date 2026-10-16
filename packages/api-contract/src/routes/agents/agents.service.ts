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

export async function updateAgent(
  id: string,
  userId: string,
  data: UpdateAgentInput,
) {
  const [updated] = await db
    .update(agents)
    .set({
      ...(data.name ? { name: data.name } : {}),
      ...(data.description !== undefined
        ? { description: data.description }
        : {}),
      ...(data.instructions ? { instructions: data.instructions } : {}),
      ...(data.model ? { model: data.model } : {}),
      ...(data.maxSteps ? { maxSteps: data.maxSteps } : {}),
      ...(data.autonomy ? { autonomy: data.autonomy } : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(agents.id, id), eq(agents.userId, userId)))
    .returning();

  if (!updated) {
    return null;
  }
  return { agent: updated };
}

export async function deleteAgent(id: string, userId: string) {
  const [existing] = await db
    .select({ id: agents.id, sandboxId: agents.sandboxId })
    .from(agents)
    .where(and(eq(agents.id, id), eq(agents.userId, userId)));

  if (!existing) {
    return null;
  }

  if (existing.sandboxId) {
    import("../../daytona/sandbox.js")
      .then(({ deleteAgentSandbox }) =>
        deleteAgentSandbox(existing.sandboxId!, userId),
      )
      .catch((err) => console.warn("Failed to delete Daytona sandbox:", err));
  }

  try {
    const agentSchedules = await db
      .select({ id: schedules.id, triggerScheduleId: schedules.triggerScheduleId })
      .from(schedules)
      .where(and(eq(schedules.agentId, id), eq(schedules.userId, userId)));

    for (const sched of agentSchedules) {
      if (sched.triggerScheduleId) {
        triggerSchedules.del(sched.triggerScheduleId).catch((err) => {
          console.warn(`Failed to delete Trigger.dev schedule ${sched.triggerScheduleId}:`, err);
        });
      }
    }
  } catch (err) {
    console.warn("Failed to query/cleanup agent schedules before deletion:", err);
  }

  const redis = getRedis();
  if (redis) {
    Promise.all([
      redis.del(`memory:agent:${id}:all`),
      redis.del(`agent:${id}`),
    ]).catch(() => {});
  }

  const [deleted] = await db
    .delete(agents)
    .where(and(eq(agents.id, id), eq(agents.userId, userId)))
    .returning();

  if (!deleted) {
    return null;
  }
  return { agent: deleted };
}
