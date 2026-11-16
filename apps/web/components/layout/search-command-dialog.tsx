"use client";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@kairobot/ui/components/command";
import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import { useRouter } from "next/navigation";
import * as React from "react";
import { Home, Plug2, Plus, Setting } from "reicon-react";
import { useDebounce } from "@/hooks/use-debounce";
import type { Agent } from "@/modules/agents/types";
import { useTimelineSearchQuery } from "@/modules/conversations/queries";
import { SearchCommandPreferencesGroup } from "./search-command-preferences-group";
import { SearchCommandTimelineGroup } from "./search-command-timeline-group";

interface SearchCommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agents: Agent[];
  onOpenCreateAgent?: () => void;
  onOpenSettings?: () => void;
  onOpenConnections?: () => void;
}

export function SearchCommandDialog({
  open,
  onOpenChange,
  agents,
  onOpenCreateAgent,
  onOpenSettings,
  onOpenConnections,
}: SearchCommandDialogProps) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");

  const debouncedSearch = useDebounce(search.trim(), 280);

  const { data: timelineResults = [], isFetching: isSearchingTimeline } =
    useTimelineSearchQuery(debouncedSearch, open);

  const handleSelect = React.useCallback(
    (action: () => void | Promise<void>) => {
      onOpenChange(false);
      setSearch("");
      action();
    },
    [onOpenChange],
  );

  const navigateToMessage = React.useCallback(
    (agentId: string, conversationId: string, messageId: string) => {
      handleSelect(() => {
        const targetUrl = `/agent/${agentId}?conversationId=${conversationId}#message-${messageId}`;
        router.push(targetUrl);

        if (typeof window !== "undefined") {
          window.location.hash = `message-${messageId}`;
          window.dispatchEvent(
            new CustomEvent("kairobot:navigate-message", {
              detail: { agentId, conversationId, messageId },
            }),
          );
        }
      });
    },
    [handleSelect, router],
  );

  return (
    <CommandDialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) setSearch("");
      }}
      title="Search and Navigation"
      description="Quickly jump between agents, pages, commands, and chat history."
    >
      <CommandInput
        placeholder="Type a command, agent name, or search chat messages..."
        value={search}
        onValueChange={setSearch}
      />
      <CommandList className="max-h-84">
        <CommandEmpty>
          {isSearchingTimeline ? "Searching timeline..." : "No results found."}
        </CommandEmpty>

