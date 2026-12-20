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
                href="/workspace"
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

        <div className="flex-1" />

        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={onOpenApiKeys || handleSettings}
                className="group relative grid size-10 place-items-center rounded-[12px] text-[var(--credit-star)] transition-colors duration-150 hover:bg-ink/[0.06]"
                aria-label="API keys & models"
              >
                <Sparkle className="size-[19px]" />
              </button>
            }
          />
          <TooltipContent side="right">API Keys &amp; Models</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={handleSettings}
                className={railButton}
                aria-label="Settings"
              >
                <Setting className="size-[19px]" />
              </button>
            }
          />
          <TooltipContent side="right">Settings</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Account"
                className="mt-0.5 grid size-10 place-items-center rounded-[12px] transition-colors duration-150 hover:bg-ink/[0.06]"
              />
            }
          >
            <Blobatar className="size-7! rounded-[8px]!" name={userName} />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="right"
            align="end"
            sideOffset={10}
            className="min-w-60"
          >
            <div className="flex items-center gap-2.5 px-2 py-1.5">
              <Blobatar className="size-7! rounded-[8px]!" name={userName} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{userName}</p>
                <p className="truncate text-xs text-ink-tertiary">
                  {userEmail}
                </p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setSchedulesOpen(true)}>
              Schedules
            </DropdownMenuItem>
            {onOpenConnections && (
              <DropdownMenuItem onClick={onOpenConnections}>
                <Plug2 />
                Connections
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={handleSettings}>
              <Setting />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? <Sun2 /> : <Moon3 />}
              <span className="flex-1">
                {resolvedTheme === "dark" ? "Light" : "Dark"} mode
              </span>
              {theme === "system" && (
                <span className="text-[11px] text-ink-tertiary">system</span>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              <Devices />
              <span className="flex-1">Follow device</span>
              {theme === "system" && <Check className="ml-auto size-3.5" />}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onSignOut}>
              <Logout />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
      <AllSchedulesDialog
        open={schedulesOpen}
        onOpenChange={setSchedulesOpen}
      />
    </aside>
  );
}

function BotOutlineIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[19px]"
      aria-hidden="true"
    >
      <path d="M12 8V4H8" />
      <rect width="16" height="12" x="4" y="8" rx="3" />
      <path d="M2 14h2" />
      <path d="M20 14h2" />
      <path d="M15 13v2" />
      <path d="M9 13v2" />
    </svg>
  );
}

function SchedulesOutlineIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[19px]"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  );
}
