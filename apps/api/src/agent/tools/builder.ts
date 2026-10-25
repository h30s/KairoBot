import { createDaytonaTools } from "@kairobot/api-contract/daytona";
import { agents, agentTools, db } from "@kairobot/db";
import { eq } from "drizzle-orm";
import { createChatHistoryTool } from "./chat-history-tool.js";
import { loadComposioTools } from "./composio-loader.js";
import { createDelegationTools } from "./delegation-tools.js";
import { createDownloadableFileTool } from "./document-downloadable.js";
import { internalTools } from "./internal-registry.js";
import { loadMcpTools } from "./mcp-loader.js";
import { createMemoryTools } from "./memory-tools.js";
import { createReactToMessageTool } from "./react-tool.js";
import { createScheduleTool } from "./schedule-creator.js";
import { getTaskHistoryTool } from "./schedule-history.js";
import { manageScheduleTool } from "./schedule-manager.js";
import { createRecurringTaskTool } from "./schedule-recurring.js";

export interface ResolvedTools {
  tools: Record<string, any>;
  cleanup: () => Promise<void>;
}

export async function buildAgentTools(params: {
  userId: string;
  agentId: string;
  conversationId?: string | null;
  agentRecord?: { sandboxId?: string | null; name?: string | null } | null;
  delegationDepth?: number;
  executeRun?: (runId: string) => Promise<any>;
}): Promise<ResolvedTools> {
  const { userId, agentId, conversationId, delegationDepth = 0, executeRun } = params;

  const memoryTools = createMemoryTools(userId, agentId);
  const delegationTools = createDelegationTools({
    userId,
    agentId,
    delegationDepth,
    executeRun,
  });

  const activeTools: Record<string, any> = {
    create_schedule: createScheduleTool(userId, agentId, conversationId),
    create_recurring_task: createRecurringTaskTool(userId, agentId, conversationId),
    get_task_history: getTaskHistoryTool(userId, agentId),
    manage_schedule: manageScheduleTool(userId, agentId, conversationId),
    react_to_message: createReactToMessageTool(conversationId),
    create_downloadable_file: createDownloadableFileTool(userId),
    search_memory: memoryTools.search_memory,
    save_memory: memoryTools.save_memory,
    delete_memory: memoryTools.delete_memory,
    get_chat_history: createChatHistoryTool(conversationId),
    list_workspace_agents: delegationTools.list_workspace_agents,
    delegate_to_agent: delegationTools.delegate_to_agent,
  };

  Object.assign(activeTools, await loadComposioTools(userId));

  let agentRecord = params.agentRecord;
  if (!agentRecord) {
    const [dbAg] = await db
      .select({ sandboxId: agents.sandboxId, name: agents.name })
      .from(agents)
      .where(eq(agents.id, agentId));
    agentRecord = dbAg;
  }

  const desktopTools = createDaytonaTools({
    sandboxId: agentRecord?.sandboxId,
    agentId,
    agentName: agentRecord?.name ?? undefined,
    userId,
    contextKey: conversationId || agentId || userId,
  });

  const allConfigs = await db
    .select()
    .from(agentTools)
    .where(eq(agentTools.agentId, agentId));
  const toolStateMap = new Map(allConfigs.map((t) => [t.toolName, t]));

  for (const [name, toolInstance] of Object.entries(internalTools)) {
    const cfg = toolStateMap.get(name);
    if (!cfg || cfg.enabled) {
      activeTools[name] = toolInstance;
    }
  }

  for (const [name, toolInstance] of Object.entries(desktopTools)) {
    const cfg = toolStateMap.get(name);
    if (!cfg || cfg.enabled) {
      activeTools[name] = toolInstance;
    }
  }

  const mcp = await loadMcpTools(allConfigs);
  Object.assign(activeTools, mcp.tools);

  return {
    tools: activeTools,
    cleanup: async () => {
      for (const cleanup of mcp.cleanupTasks) {
        await cleanup();
      }
    },
  };
}
