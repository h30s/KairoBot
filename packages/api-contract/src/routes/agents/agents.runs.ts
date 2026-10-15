import {
  agents,
  conversations,
  db,
  messages,
  runs,
} from "@kairobot/db";
import { tasks } from "@trigger.dev/sdk";
import { and, eq } from "drizzle-orm";
import {
  getApiKeyForModel,
  getProviderFromModel,
} from "../api-keys/api-keys.logic.js";
import { agentEventHub, getDirectRunExecutor } from "../runs/runs.logic.js";
import type { CreateAgentRunInput } from "./agents.schema.js";

export async function createAgentRun(
  userId: string,
  agentId: string,
  data: CreateAgentRunInput,
) {
  const [agent] = await db
    .select()
    .from(agents)
    .where(and(eq(agents.id, agentId), eq(agents.userId, userId)));

  if (!agent) {
    return { error: "Agent not found or unauthorized", status: 404 as const };
  }

  const apiKey = await getApiKeyForModel(userId, agent.model);
  if (!apiKey) {
    const provider = getProviderFromModel(agent.model) || agent.model;
    return {
      error: `No API key configured for ${provider}. Please add your ${provider} API key in Settings > API Keys to send messages.`,
      status: 400 as const,
    };
  }

  let conversationId = data.conversationId;
  if (!conversationId) {
    const [conv] = await db
      .insert(conversations)
      .values({
        userId,
        agentId: agent.id,
        title: data.prompt ? data.prompt.slice(0, 60) : "New Conversation",
      })
      .returning();
    conversationId = conv?.id;
  }

  const hasUserMessage = !!(
    data.prompt ||
    (data.images && data.images.length > 0) ||
    (data.attachments && data.attachments.length > 0)
  );
  const userContent = {
    text: data.prompt || "",
    ...(data.images && data.images.length > 0 ? { images: data.images } : {}),
    ...(data.attachments && data.attachments.length > 0
      ? { attachments: data.attachments }
      : {}),
  };

  const runInput = hasUserMessage
    ? {
        ...userContent,
        ...(data.clientContext ? { clientContext: data.clientContext } : {}),
      }
    : typeof data.input === "object" && data.input !== null
      ? {
          ...data.input,
          ...(data.clientContext ? { clientContext: data.clientContext } : {}),
        }
      : (data.input ?? (data.clientContext ? { clientContext: data.clientContext } : null));

