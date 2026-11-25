import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getClient } from "@/lib/api";
import type {
  Agent,
  AgentTool,
  AvailableModel,
  CreateAgentInput,
  UpdateAgentInput,
} from "./types";

export const agentKeys = {
  all: ["agents"] as const,
  detail: (id: string | null | undefined) => ["agent", id] as const,
  models: ["available-models"] as const,
  tools: (agentId: string | null | undefined) =>
    ["agent-tools", agentId] as const,
};

export function useAgentsQuery() {
  return useQuery({
    queryKey: agentKeys.all,
    queryFn: async () => {
      const client = getClient();
      const res = await client.api.agents.$get();
      if (!res.ok) {
        throw new Error("Failed to fetch agents");
      }
      const data = (await res.json()) as { agents: Agent[] };
      return data.agents;
    },
  });
}

export function useAgentQuery(id: string | null | undefined) {
  return useQuery({
    queryKey: agentKeys.detail(id),
    queryFn: async () => {
      if (!id) return null;
      const client = getClient();
      const res = await client.api.agents[":id"].$get({
        param: { id },
      });
      if (!res.ok) {
        throw new Error("Failed to fetch agent");
      }
      const data = (await res.json()) as { agent: Agent };
      return data.agent;
    },
    enabled: Boolean(id),
  });
}

export function useAvailableModelsQuery(enabled = true) {
  return useQuery({
    queryKey: agentKeys.models,
    queryFn: async () => {
      const client = getClient();
      const res = await client.api.agents.models.$get();
      if (!res.ok) return [];
      const data = (await res.json()) as { models: AvailableModel[] };
      return data.models;
    },
    enabled,
    staleTime: 60 * 1000,
  });
}

export function useAgentToolsQuery(
  agentId: string | null | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: agentKeys.tools(agentId),
    queryFn: async () => {
      if (!agentId) return [];
      const client = getClient();
      const res = await client.api.agents[":id"].tools.$get({
        param: { id: agentId },
      });
      if (!res.ok) throw new Error("Failed to fetch tools");
      const data = (await res.json()) as { tools: AgentTool[] };
      return data.tools;
    },
    enabled: enabled && Boolean(agentId),
  });
}

