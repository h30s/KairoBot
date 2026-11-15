"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@kairobot/ui/components/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@kairobot/ui/components/tooltip";
import { cn } from "@kairobot/ui/lib/utils";
import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import Link from "next/link";
import { useTheme } from "next-themes";
import * as React from "react";
import {
  Check,
  Devices,
  Logout,
  Moon3,
  Plug2,
  Search2,
  Setting,
  Sparkle,
  Sun2,
} from "reicon-react";
import { KairoBotLogo } from "@/components/shared/kairobot-logo";
import { AllSchedulesDialog } from "@/modules/schedules/components/all-schedules-dialog";
import { SettingsSheet } from "./settings-sheet";

interface AgentRailProps {
  onOpenSearch?: () => void;
  onOpenConnections?: () => void;
  onOpenSettings?: () => void;
  onOpenApiKeys?: () => void;
  runningCount?: number;
  userName: string;
  userEmail?: string;
  onSignOut: () => void;
}

const railButton =
  "grid size-10 place-items-center rounded-[12px] text-ink-tertiary transition-colors duration-150 hover:bg-ink/[0.06] hover:text-ink focus-visible:ring-1 focus-visible:ring-focus focus-visible:outline-none";

export function AgentRail({
  onOpenSearch,
  onOpenConnections,
  onOpenSettings,
  onOpenApiKeys,
  runningCount = 0,
  userName,
  userEmail,
  onSignOut,
}: AgentRailProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [schedulesOpen, setSchedulesOpen] = React.useState(false);

  const handleSettings = () => {
    if (onOpenSettings) onOpenSettings();
    else setSettingsOpen(true);
  };

  return (
    <aside className="hidden h-svh w-16 shrink-0 flex-col items-center border-r border-line bg-panel sm:flex">
      <div className="flex h-[42px] w-full shrink-0 items-center justify-center border-b border-edge">
        <KairoBotLogo className="size-7" />
      </div>

      <div className="flex w-full flex-1 flex-col items-center gap-1.5 px-2 py-3">
        <Tooltip>
          <TooltipTrigger
            render={
              <Link
                href="/"
                aria-label="KairoBot workspace"
                className={cn(
                  "relative grid size-10 place-items-center rounded-[12px] border border-line bg-control text-ink transition-colors duration-150 hover:bg-raised-hover",
                )}
              >
                <BotOutlineIcon />
                {runningCount > 0 && (
                  <span className="kairobot-felt-badge absolute -right-1 -bottom-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums">
                    {runningCount}
                  </span>
                )}
              </Link>
            }
          />
          <TooltipContent side="right">Agents</TooltipContent>
        </Tooltip>

        <div className="my-0.5 h-px w-6 bg-line" />

        {onOpenSearch && (
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className={railButton}
                  aria-label="Search and jump"
                >
                  <Search2 className="size-[19px]" />
                </button>
              }
            />
            <TooltipContent side="right" className="flex items-center gap-2">
              Search
              <span className="font-mono text-[10px] opacity-60">⌘K</span>
            </TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={() => setSchedulesOpen(true)}
                className={railButton}
                aria-label="Scheduled runs"
              >
                <SchedulesOutlineIcon />
              </button>
            }
          />
          <TooltipContent side="right">Schedules</TooltipContent>
        </Tooltip>

        {onOpenConnections && (
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  onClick={onOpenConnections}
                  className={railButton}
                  aria-label="Connections"
                >
                  <Plug2 className="size-[19px]" />
                </button>
              }
            />
            <TooltipContent side="right">Connections</TooltipContent>
          </Tooltip>
        )}

