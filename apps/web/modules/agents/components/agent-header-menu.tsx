"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@kairobot/ui/components/dropdown-menu";
import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import { IconBrain } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import {
  ChevronDown,
  Edit,
  Plug2,
  Setting,
  Sparkle,
  Trash2,
} from "reicon-react";
import type { Agent } from "../types";
import { DeleteAgentDialog } from "./delete-agent-dialog";
import { RenameAgentDialog } from "./rename-agent-dialog";

interface AgentHeaderMenuProps {
  selectedAgent: Agent;
  onOpenConfigure: () => void;
  onOpenConnections?: () => void;
  onOpenMemory?: () => void;
  onAgentRenamed?: (updatedAgent: Agent) => void;
  onAgentDeleted?: (deletedId: string) => void;
}

export function AgentHeaderMenu({
  selectedAgent,
  onOpenConfigure,
  onOpenConnections,
  onOpenMemory,
  onAgentRenamed,
  onAgentDeleted,
}: AgentHeaderMenuProps) {
  const queryClient = useQueryClient();
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger openOnHover>
          <div className="flex h-8 cursor-pointer items-center gap-2 rounded-[8px] px-1.5 transition-colors duration-150 hover:bg-ink/[0.06]">
            <Blobatar
              name={selectedAgent.name || selectedAgent.id}
              className="size-5.5! rounded-[7px]!"
              blobatar={{
                animate: "always",
              }}
            />
            <div className="flex min-w-0 items-baseline gap-2 leading-none">
              <span className="max-w-[38vw] truncate text-[14px] font-semibold text-ink">
                {selectedAgent.name}
              </span>
              <span className="hidden max-w-[26vw] truncate text-[13px] text-ink-tertiary sm:block">
                {selectedAgent.description || selectedAgent.model || "Agent"}
              </span>
            </div>
            <ChevronDown className="size-3.5 shrink-0 text-ink-tertiary" />
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-fit max-w-xs min-w-48">
          <div className="space-y-px p-1 pt-0.5">
            <p className="text-sm font-medium">{selectedAgent.name}</p>
            <p className="text-xs font-normal text-foreground/90">
              {selectedAgent.description}
            </p>
          </div>
          <DropdownMenuSeparator />
          <p className="p-1 text-xs font-normal text-foreground/90">
            {selectedAgent.model}
          </p>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setRenameOpen(true)}>
            <span>Rename Agent</span>
            <Edit className="ml-auto size-3.5" />
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onOpenConfigure}>
            <span>Configure Agent</span>
            <Setting className="ml-auto size-3.5" />
          </DropdownMenuItem>
          {onOpenMemory && (
            <DropdownMenuItem onClick={onOpenMemory}>
              <span>Memory</span>
              <IconBrain className="ml-auto size-3.5" />
            </DropdownMenuItem>
          )}
          {onOpenConnections && (
            <DropdownMenuItem onClick={onOpenConnections}>
              <span>Connections</span>
              <Plug2 className="ml-auto size-3.5" />
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="size-4" />
            <span>Delete Agent</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <RenameAgentDialog
        agent={selectedAgent}
        open={renameOpen}
        onOpenChange={setRenameOpen}
        onSuccess={(updated) => {
          queryClient.invalidateQueries({ queryKey: ["agents"] });
          queryClient.invalidateQueries({
            queryKey: ["agent", updated.id],
          });
          queryClient.setQueryData(["agent", updated.id], (old: any) =>
            old ? { ...old, agent: updated } : old,
          );
          queryClient.setQueryData(["agents"], (old: any) => {
            if (Array.isArray(old)) {
              return old.map((a: Agent) =>
                a.id === updated.id ? { ...a, ...updated } : a,
              );
            }
            if (old?.agents) {
              return {
                ...old,
                agents: old.agents.map((a: Agent) =>
                  a.id === updated.id ? { ...a, ...updated } : a,
                ),
              };
            }
            return old;
          });
          onAgentRenamed?.(updated);
        }}
      />

      <DeleteAgentDialog
        agent={selectedAgent}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onSuccess={(id) => {
          queryClient.invalidateQueries({ queryKey: ["agents"] });
          queryClient.removeQueries({ queryKey: ["agent", id] });
          queryClient.setQueryData(["agents"], (old: any) => {
            if (Array.isArray(old)) {
              return old.filter((a: Agent) => a.id !== id);
            }
            if (old?.agents) {
              return {
                ...old,
                agents: old.agents.filter((a: Agent) => a.id !== id),
              };
            }
            return old;
          });
          onAgentDeleted?.(id);
        }}
      />
    </>
  );
}
