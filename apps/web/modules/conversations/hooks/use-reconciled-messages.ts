"use client";

import * as React from "react";
import type { MessageItem } from "@/modules/conversations/types";
import { getMessageText } from "@/modules/conversations/utils";
import type { RunRecord } from "@/modules/runs/types";

interface UseReconciledMessagesOptions {
  serverMessages: MessageItem[];
  optimisticMessages: MessageItem[];
  activeRun: RunRecord | null;
  activeConversationId: string | null;
  onClearOptimistic: () => void;
}

function normalizeForComparison(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

export function useReconciledMessages({
  serverMessages,
  optimisticMessages,
  activeRun,
  activeConversationId,
  onClearOptimistic,
}: UseReconciledMessagesOptions) {
  const latestServerTs = React.useMemo(() => {
    let max = 0;
    for (const m of serverMessages) {
      const t = new Date(m.createdAt).getTime();
      if (t > max) max = t;
    }
    return max;
  }, [serverMessages]);

  const messages = React.useMemo(() => {
    const result: MessageItem[] = [...serverMessages];

    if (optimisticMessages.length > 0) {
      const recentServerUserMsgs = serverMessages
        .slice(-Math.max(optimisticMessages.length + 5, 8))
        .filter((m) => m.role === "user");

      for (let i = 0; i < optimisticMessages.length; i++) {
        const opt = optimisticMessages[i]!;
        if (opt.role !== "user") continue;
        const optText = normalizeForComparison(getMessageText(opt.content));
        if (!optText) continue;

        const optTime = new Date(opt.createdAt).getTime();

        const isPersistedInRecent = recentServerUserMsgs.some((srv) => {
          const srvText = normalizeForComparison(getMessageText(srv.content));
          if (srvText !== optText) return false;
          const srvTime = new Date(srv.createdAt).getTime();
          return Math.abs(srvTime - optTime) < 60000 || srvTime >= optTime;
        });

        if (!isPersistedInRecent) {
          const optTimestamp = Math.max(
            new Date(opt.createdAt).getTime(),
            latestServerTs > 0 ? latestServerTs + 1 + i : Date.now() + i
          );

          result.push({
            ...opt,
            createdAt: new Date(optTimestamp),
          });
        }
      }
    }

    if (activeRun && activeRun.status === "completed") {
      const output = activeRun.output;
      const completedOutputText =
        output &&
        typeof output === "object" &&
        "text" in output &&
        typeof (output as { text: unknown }).text === "string"
          ? (output as { text: string }).text.trim()
          : null;

      if (completedOutputText) {
        const normalizedOutput = normalizeForComparison(completedOutputText);

        const hasResponseAlready = result.some((m) => {
          if (m.role !== "assistant") return false;
          if (
            m.id === `run-asst-${activeRun.id}` ||
            m.id === `opt-assistant-${activeRun.id}` ||
            m.id.includes(activeRun.id)
          ) {
            return true;
          }
          const text = normalizeForComparison(getMessageText(m.content));
          if (!text) return false;
          if (text === normalizedOutput || text.includes(normalizedOutput) || normalizedOutput.includes(text)) {
            return true;
          }
          const minLen = Math.min(text.length, normalizedOutput.length);
          if (minLen >= 40) {
            const prefixA = text.slice(0, 100);
            const prefixB = normalizedOutput.slice(0, 100);
            if (prefixA === prefixB) return true;
          }
          return false;
        });

        if (!hasResponseAlready) {
          let latestResultTs = latestServerTs;
          for (const m of result) {
            const t = new Date(m.createdAt).getTime();
            if (t > latestResultTs) latestResultTs = t;
          }
          const runCompletedTs = activeRun.completedAt
            ? new Date(activeRun.completedAt).getTime()
            : Date.now();

