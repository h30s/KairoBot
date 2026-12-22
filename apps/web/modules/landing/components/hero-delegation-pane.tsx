"use client";

import { cn } from "@kairobot/ui/lib/utils";
import * as React from "react";
import { DELEGATION_NODES } from "../data";

export function HeroDelegationPane() {
  const [activeId, setActiveId] = React.useState(
    DELEGATION_NODES[2]?.id ?? "scheduler",
  );
  const selected =
    DELEGATION_NODES.find((node) => node.id === activeId) ??
    DELEGATION_NODES[0];
  if (!selected) return null;

  return (
    <div className="mt-3 space-y-2.5">
      <p className="text-[12px] font-semibold text-ink">
        Other agents in your workspace
      </p>

      <div className="overflow-hidden rounded-[10px] border border-line bg-panel/70">
        <div className="grid grid-cols-12 border-b border-line bg-inset/60 px-3 py-1.5 text-[10.5px] font-medium text-ink-tertiary">
          <span className="col-span-3">Agent</span>
          <span className="col-span-6">Role</span>
          <span className="col-span-3 text-right">Model</span>
        </div>
        {DELEGATION_NODES.map((node) => {
          const active = node.id === activeId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveId(node.id)}
              className={cn(
                "grid w-full grid-cols-12 items-center gap-2 border-b border-line px-3 py-2 text-left text-[11.5px] transition-colors last:border-b-0",
                active ? "bg-raised text-ink" : "hover:bg-ink/[0.04]",
              )}
            >
              <span className="col-span-3 truncate font-semibold text-ink">
                {node.name}
              </span>
              <span className="col-span-6 truncate text-ink-tertiary">
                {node.role}
              </span>
              <span className="col-span-3 truncate text-right font-mono text-[10.5px] text-ink-dim">
                {node.model}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-[10px] border border-line bg-panel/80 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-ink">
            {selected.name} deliverable
          </span>
          <span className="font-mono text-[10.5px] text-accent-text">
            {selected.depth}
          </span>
        </div>
        <p className="mt-1 text-[11.5px] leading-[17px] text-ink-secondary">
          {selected.task}
        </p>
        <p className="mt-0.5 text-[11px] leading-[16px] text-ink-tertiary">
          {selected.result}
        </p>
      </div>
    </div>
  );
}
