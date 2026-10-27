import { agents, db, runs } from "@kairobot/db";
import { tool } from "ai";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";

const MAX_DELEGATION_DEPTH = 2;

export function createDelegationTools(params: {
  userId: string;
  agentId: string;
  delegationDepth?: number;
  executeRun?: (runId: string) => Promise<any>;
}) {
  const { userId, agentId, delegationDepth = 0, executeRun } = params;

  const list_workspace_agents = tool({
    description:
      "List the other AI agents available in this user's workspace (their ID, name, role/description, and model) so you can delegate subtasks to them.",
    inputSchema: z.object({}),
    execute: async () => {
      try {
        const rows = await db
          .select({
            id: agents.id,
            name: agents.name,
            description: agents.description,
            model: agents.model,
            status: agents.status,
          })
          .from(agents)
          .where(and(eq(agents.userId, userId), ne(agents.id, agentId)));

        return {
          success: true,
          count: rows.length,
          agents: rows,
        };
      } catch (err) {
        return {
          success: false,
          error:
            err instanceof Error
              ? err.message
              : "Failed to list workspace agents",
        };
      }
    },
  });

  const delegate_to_agent = tool({
    description:
      "Delegate a focused subtask to another agent in the user's workspace, wait for it to finish, and receive its output. " +
      "Call 'list_workspace_agents' first if you do not know the exact agent ID or name.",
    inputSchema: z.object({
      targetAgent: z
        .string()
        .min(1)
        .describe("The target agent's UUID or exact/case-insensitive name"),
      task: z
        .string()
        .min(1)
        .describe("Clear, self-contained task instruction for the target agent"),
    }),
    execute: async ({ targetAgent, task }) => {
      if (!executeRun) {
        return {
          success: false,
          error: "Delegated execution runner is not initialized in this runtime.",
        };
      }

      if (delegationDepth >= MAX_DELEGATION_DEPTH) {
        return {
          success: false,
          error: `Maximum delegation depth (${MAX_DELEGATION_DEPTH}) reached. Complete this task directly instead of delegating further.`,
        };
      }

      try {
        const isUuid =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            targetAgent.trim(),
          );

        const allUserAgents = await db
          .select({
            id: agents.id,
            name: agents.name,
            description: agents.description,
            model: agents.model,
            status: agents.status,
          })
          .from(agents)
          .where(eq(agents.userId, userId));

        const targetLower = targetAgent.trim().toLowerCase();
        const match = allUserAgents.find((a) =>
          isUuid
            ? a.id.toLowerCase() === targetLower
            : a.name.toLowerCase() === targetLower,
        );

        if (!match) {
          return {
            success: false,
            error: `Target agent '${targetAgent}' not found in your workspace.`,
          };
        }

        if (match.id === agentId) {
          return {
            success: false,
            error: "Cannot delegate a task to yourself. Choose another agent.",
          };
        }

        const [delegatedRun] = await db
          .insert(runs)
          .values({
            userId,
            agentId: match.id,
            conversationId: null,
            status: "queued",
            triggerType: "event",
            input: {
              prompt: task,
              delegatedFromAgentId: agentId,
              delegationDepth: delegationDepth + 1,
            },
          })
          .returning();

        if (!delegatedRun) {
          return {
            success: false,
            error: "Failed to create delegated agent run record.",
          };
        }

        const result = await executeRun(delegatedRun.id);
        const outputObj =
          result && typeof result === "object" && "output" in result
            ? (result.output as any)
            : null;
        const text =
          typeof outputObj?.text === "string"
            ? outputObj.text
            : outputObj
              ? JSON.stringify(outputObj)
              : "";

        if (result?.status === "completed") {
          return {
            success: true,
            runId: delegatedRun.id,
            agentId: match.id,
            agentName: match.name,
            status: result.status,
            output: text,
          };
        }

        return {
          success: false,
          runId: delegatedRun.id,
          agentId: match.id,
          agentName: match.name,
          status: result?.status ?? "failed",
          error:
            (result && "error" in result && result.error) ||
            "Delegated agent run did not complete successfully.",
          output: text || undefined,
        };
      } catch (err) {
        return {
          success: false,
          error:
            err instanceof Error
              ? err.message
              : "Failed to delegate task to target agent",
        };
      }
    },
  });

  return {
    list_workspace_agents,
    delegate_to_agent,
  };
}
