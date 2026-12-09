"use client";

import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import { ArrowRight } from "reicon-react";

interface ConversationTimelineEmptyProps {
  agentName: string;
  onPickPrompt?: (prompt: string) => void;
}

const STARTERS = [
  {
    title: "Map the tools",
    body: "List every tool and connection you can reach right now, and what each one is for.",
  },
  {
    title: "Plan a goal",
    body: "Turn this goal into an ordered plan with the tool each step needs: ",
  },
  {
    title: "Research a topic",
    body: "Research this and give me the findings with sources: ",
  },
  {
    title: "Schedule a digest",
    body: "Draft a short daily digest of my workspace and schedule it every morning at 9am.",
  },
];

export function ConversationTimelineEmpty({
  agentName,
  onPickPrompt,
}: ConversationTimelineEmptyProps) {
  return (
    <div className="mx-auto w-full max-w-[52rem] px-5 pt-16 pb-8">
      <Blobatar
        name={agentName}
        alt={agentName}
        className="size-12! rounded-[14px]!"
        blobatar={{ animate: "always" }}
      />

      <h2 className="mt-5 text-[22px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance text-ink">
        What should {agentName} work on?
      </h2>

      <p className="mt-2 max-w-[52ch] text-[14px] leading-[20px] text-ink-tertiary">
        Pick a starter prompt or send a message below.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {STARTERS.map((starter) => (
          <button
            key={starter.title}
            type="button"
            disabled={!onPickPrompt}
            onClick={() => onPickPrompt?.(starter.body)}
            className="group/start flex w-full items-start gap-3 rounded-[16px] border border-line bg-control p-3.5 text-left transition-colors duration-150 hover:bg-raised disabled:cursor-default disabled:hover:bg-control"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] leading-5 font-medium text-ink">
                {starter.title}
              </span>
              <span className="mt-1 block line-clamp-2 text-[13px] leading-[18px] text-ink-tertiary">
                {starter.body}
              </span>
            </span>
            <ArrowRight className="mt-0.5 size-4 shrink-0 -translate-x-1 text-ink-tertiary opacity-0 transition-all duration-150 group-hover/start:translate-x-0 group-hover/start:opacity-100" />
          </button>
        ))}
      </div>
    </div>
  );
}
