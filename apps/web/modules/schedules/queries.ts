import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getClient } from "@/lib/api";
import type {
  CreateNaturalScheduleInput,
  CreateScheduleInput,
  ScheduleItem,
  UpdateScheduleInput,
} from "./types";

export const scheduleKeys = {
  all: ["schedules"] as const,
  byAgent: (agentId: string | null | undefined) =>
    ["schedules", agentId] as const,
  detail: (id: string | null | undefined) => ["schedule", id] as const,
};

export function useSchedulesQuery(
  agentId?: string | null,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
  },
) {
  return useQuery({
    queryKey: agentId ? scheduleKeys.byAgent(agentId) : scheduleKeys.all,
    queryFn: async () => {
      const client = getClient();
      const res = await (client.api as any).schedules.$get({
        query: agentId ? { agentId } : {},
      });
      if (!res.ok) return [];
      const data = (await res.json()) as { schedules: ScheduleItem[] };
      return data.schedules;
    },
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval ?? false,
  });
}

export function useCreateScheduleMutation(agentId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateScheduleInput) => {
      const client = getClient();
      const res = await (client.api as any).schedules.$post({
        json: input,
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to create schedule");
      }
      return (await res.json()) as { schedule: ScheduleItem };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.all });
      if (agentId) {
        queryClient.invalidateQueries({
          queryKey: scheduleKeys.byAgent(agentId),
        });
      }
    },
  });
}

