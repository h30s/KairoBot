"use client";

import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import { cn } from "@kairobot/ui/lib/utils";
import Link from "next/link";
import type { Agent } from "@/modules/agents/types";

interface WorkspacePanelAgentItemProps {
  agent: Agent;
  isActive: boolean;
  isRunning: boolean;
  onSelect: () => void;
}

function formatAgentPreview(agent: Agent, isRunning: boolean): string {
  if (isRunning) return "Working...";
  if (!agent.lastMessage) return agent.description || "Ready to chat";
  return (
    agent.lastMessage
      .replace(
        /<kairobot-artifact[^>]*title="([^"]*)"[^>]*>[\s\S]*?<\/kairobot-artifact>/gi,
        "$1",
      )
      .replace(/<kairobot-artifact[^>]*title="([^"]*)"[^>]*\/>/gi, "$1")
      .replace(/<kairobot-artifact[\s\S]*$/gi, "Interactive artifact")
      .replace(/[#>*_`]/g, "")
      .trim() ||
    agent.description ||
    "Ready to chat"
  );
}

export function WorkspacePanelAgentItem({
  agent,
  isActive,
  isRunning,
  onSelect,
}: WorkspacePanelAgentItemProps) {
  const previewText = formatAgentPreview(agent, isRunning);

  return (
    <Link
      href={`/agent/${agent.id}`}
      onClick={onSelect}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex min-h-[58px] items-center gap-3 rounded-[12px] px-2 py-2 transition-colors duration-150",
        isActive ? "bg-raised" : "hover:bg-ink/[0.05]",
      )}
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute top-3 bottom-3 left-0 w-[2.5px] rounded-full bg-ink/80"
        />
      )}
      <span className="relative flex shrink-0">
        <Blobatar
          name={agent.id || agent.name}
          className="size-10! rounded-[12px]!"
          blobatar={{ animate: isRunning ? "always" : "hover" }}
        />
        {isRunning && (
          <output
            aria-label="Running"
            className="kairobot-felt-badge absolute -right-1 -bottom-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold"
          >
            <span className="size-1.5 animate-pulse rounded-full bg-[var(--felt-cream)]" />
          </output>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[14px] leading-[19px] font-medium text-ink">
            {agent.name}
          </span>
          {isRunning && (
            <span className="ml-auto shrink-0 text-[10.5px] font-medium text-[var(--logo-lilac)]">
              Now
            </span>
          )}
        </span>
        <span className="mt-0.5 block truncate text-[12.5px] leading-[17px] text-ink-tertiary">
          {previewText}
        </span>
      </span>
    </Link>
  );
}
