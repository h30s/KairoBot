import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getClient } from "@/lib/api";
import type { RunRecord, StepItem } from "./types";

export const runKeys = {
  all: ["runs"] as const,
  byAgent: (agentId: string | null | undefined) => ["runs", agentId] as const,
  detail: (runId: string | null | undefined) => ["run", runId] as const,
};

export function useRunsQuery(
  agentId: string | null | undefined,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
    staleTime?: number;
  },
) {
  return useQuery({
    queryKey: runKeys.byAgent(agentId),
    queryFn: async () => {
      if (!agentId) return [];
      const client = getClient();
      const res = await client.api.runs.$get({
        query: { agentId },
      });
      if (!res.ok) return [];
      const data = (await res.json()) as { runs: RunRecord[] };
      return data.runs;
    },
    enabled: (options?.enabled ?? true) && Boolean(agentId),
    refetchInterval: options?.refetchInterval ?? false,
    staleTime: options?.staleTime ?? 60_000,
  });
}

export function useRunDetailQuery(
  runId: string | null | undefined,
  options?: {
    enabled?: boolean;
    refetchInterval?:
      | number
      | false
      | ((query: {
          state: { data?: { run: RunRecord; steps: StepItem[] } | null };
        }) => number | false);
  },
) {
  return useQuery({
    queryKey: runKeys.detail(runId),
    queryFn: async () => {
      if (!runId) return null;
      const client = getClient();
      const res = await client.api.runs[":id"].$get({
        param: { id: runId },
      });
      if (!res.ok) throw new Error("Failed to fetch run details");
      return (await res.json()) as { run: RunRecord; steps: StepItem[] };
    },
    enabled: (options?.enabled ?? true) && Boolean(runId),
    refetchInterval: options?.refetchInterval ?? false,
  });
}

export function useCancelRunMutation(agentId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (runId: string) => {
      const client = getClient();
      const res = await client.api.runs[":id"].cancel.$post({
        param: { id: runId },
      });
      if (!res.ok) throw new Error("Failed to cancel run");
      return (await res.json()) as Record<string, unknown>;
    },
    onSuccess: (_, runId) => {
      queryClient.invalidateQueries({ queryKey: runKeys.detail(runId) });
      if (agentId) {
        queryClient.invalidateQueries({ queryKey: runKeys.byAgent(agentId) });
      }
    },
  });
}

