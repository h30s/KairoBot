"use client";

import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import { cn } from "@kairobot/ui/lib/utils";
import {
  IconAdjustmentsHorizontal,
  IconArrowLeft,
  IconArrowRight,
  IconArrowUp,
  IconCalendar,
  IconCheck,
  IconChevronDown,
  IconFolder,
  IconHistory,
  IconLayoutSidebarLeftCollapse,
  IconMicrophone,
  IconPaperclip,
  IconPlug,
  IconPlus,
  IconRefresh,
  IconRobot,
  IconSearch,
  IconSettings,
  IconSparkles,
} from "@tabler/icons-react";
import * as React from "react";
import { AsciiKairoBotMark } from "@/components/shared/ascii-kairobot-mark";
import { KairoBotLogo } from "@/components/shared/kairobot-logo";
import {
  DEMO_AGENTS,
  DEMO_ROUTINES,
  type HeroAgentId,
  SLASH_DEMO_COMMANDS,
} from "../data";
import { HeroArtifactPane } from "./hero-artifact-pane";
import { HeroBrowserPane } from "./hero-browser-pane";
import { HeroDelegationPane } from "./hero-delegation-pane";
import { HeroSchedulePane } from "./hero-schedule-pane";

function resolveAgentFromInput(raw: string): HeroAgentId | null {
  const lower = raw.trim().toLowerCase();
  if (!lower) return null;
  if (lower.startsWith("/browse") || lower.includes("browser")) {
    return "browser";
  }
  if (
    lower.startsWith("/artifact") ||
    lower.includes("menu") ||
    lower.includes("html") ||
    lower.includes("ui")
  ) {
    return "builder";
  }
  if (
    lower.startsWith("/delegate") ||
    lower.includes("team") ||
    lower.includes("brief")
  ) {
    return "coordinator";
  }
  if (
    lower.startsWith("/schedule") ||
    lower.includes("cron") ||
    lower.includes("daily")
  ) {
    return "scheduler";
  }
  return "builder";
}

export function HeroWorkspaceDemo() {
  const [activeId, setActiveId] = React.useState<HeroAgentId>("browser");
  const [sidebarTab, setSidebarTab] = React.useState<"all" | "active">("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [expandedStep, setExpandedStep] = React.useState<string | null>(null);
  const [artifactOpen, setArtifactOpen] = React.useState(true);
  const [composerValue, setComposerValue] = React.useState("");
  const [slashOpen, setSlashOpen] = React.useState(false);
  const [customPrompt, setCustomPrompt] = React.useState<string | null>(null);
  const [replayKey, setReplayKey] = React.useState(0);

  const activeAgent =
    DEMO_AGENTS.find((item) => item.id === activeId) ?? DEMO_AGENTS[0];

  const filteredAgents = DEMO_AGENTS.filter((agent) => {
    if (sidebarTab === "active" && !agent.isRunning) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      agent.name.toLowerCase().includes(q) ||
      agent.role.toLowerCase().includes(q)
    );
  });

  const selectAgent = (id: HeroAgentId, promptOverride?: string) => {
    setActiveId(id);
    setExpandedStep(null);
    setCustomPrompt(promptOverride ?? null);
    setComposerValue("");
    setSlashOpen(false);
    setReplayKey((prev) => prev + 1);
    if (id === "builder") {
      const isDesktop =
        typeof window !== "undefined" && window.innerWidth >= 1024;
      setArtifactOpen(isDesktop);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const matched = resolveAgentFromInput(composerValue);
    if (!matched) return;
    selectAgent(matched, composerValue.trim());
  };

  const showArtifactPane = activeId === "builder" && artifactOpen;

  if (!activeAgent) return null;

  const filteredCommands = SLASH_DEMO_COMMANDS.filter((item) =>
    composerValue.trim().length <= 1
      ? true
      : item.command.includes(composerValue.trim().toLowerCase()),
  );

  return (
    <div className="mx-auto w-full max-w-[1360px]">
      <div className="relative rounded-[18px] p-px shadow-[0_36px_110px_-24px_rgba(17,10,48,0.62)] sm:rounded-[24px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[18px] sm:rounded-[24px]"
          style={{
            background:
              "linear-gradient(180deg, color-mix(in oklab, var(--logo-lilac) 48%, var(--line)) 0%, color-mix(in oklab, var(--ink) 14%, var(--line)) 36%, var(--line) 100%)",
          }}
        />

        <div className="relative overflow-hidden rounded-[17px] bg-app sm:rounded-[23px]">
          <div className="flex h-[600px] w-full overflow-hidden sm:h-[680px] lg:h-[740px]">
            <aside className="hidden w-[58px] shrink-0 flex-col items-center border-r border-line bg-panel sm:flex">
              <div className="flex h-[46px] w-full shrink-0 items-center justify-center border-b border-edge">
                <KairoBotLogo className="size-7" />
              </div>

              <div className="flex flex-1 flex-col items-center gap-2 py-3">
                <button
                  type="button"
                  aria-label="Agents"
                  onClick={() => selectAgent("browser")}
                  className="relative grid size-9 place-items-center rounded-[11px] border border-line bg-control text-ink shadow-[var(--shadow-xs)]"
                >
                  <IconRobot className="size-[18px]" />
                  <span className="absolute -right-1 -bottom-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--felt-plum-bottom)] px-1 text-[9px] font-bold text-white tabular-nums">
                    1
                  </span>
                </button>

                <div className="my-0.5 h-px w-6 bg-line" />

                <button
                  type="button"
                  aria-label="Delegation"
                  onClick={() => selectAgent("coordinator")}
                  className="grid size-9 place-items-center rounded-[11px] text-ink-tertiary transition-colors hover:bg-ink/[0.06] hover:text-ink"
                >
                  <IconSearch className="size-[18px]" />
                </button>
                <button
                  type="button"
                  aria-label="Schedules"
                  onClick={() => selectAgent("scheduler")}
                  className="grid size-9 place-items-center rounded-[11px] text-ink-tertiary transition-colors hover:bg-ink/[0.06] hover:text-ink"
                >
                  <IconCalendar className="size-[18px]" />
                </button>
                <button
                  type="button"
                  aria-label="Artifacts"
                  onClick={() => selectAgent("builder")}
                  className="grid size-9 place-items-center rounded-[11px] text-ink-tertiary transition-colors hover:bg-ink/[0.06] hover:text-ink"
                >
                  <IconPlug className="size-[18px]" />
                </button>

                <div className="flex-1" />

                <span className="grid size-9 place-items-center rounded-[11px] text-[var(--credit-star)]">
                  <IconSparkles className="size-[18px]" />
                </span>
                <span className="grid size-9 place-items-center rounded-[11px] text-ink-tertiary">
                  <IconSettings className="size-[18px]" />
                </span>
                <Blobatar
                  name="workspace-user-avatar"
                  className="mt-1 size-7! rounded-[8px]!"
                />
              </div>
            </aside>

            <aside className="hidden w-[256px] shrink-0 flex-col border-r border-line bg-panel md:flex">
              <div className="flex h-[46px] shrink-0 items-center justify-between border-b border-edge px-3">
                <div className="flex items-center gap-1 text-ink-tertiary">
                  <span className="grid size-7 place-items-center rounded-[7px]">
                    <IconArrowLeft className="size-4" />
                  </span>
                  <span className="grid size-7 place-items-center rounded-[7px]">
                    <IconArrowRight className="size-4" />
                  </span>
                </div>
                <span className="grid size-7 place-items-center rounded-[7px] text-ink-tertiary">
                  <IconLayoutSidebarLeftCollapse className="size-4" />
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2 px-3 pt-2.5 pb-2.5">
                <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-control px-3">
                  <IconSearch className="size-3.5 shrink-0 text-ink-tertiary" />
                  <label htmlFor="hero-sidebar-search" className="sr-only">
                    Filter workspace roles
                  </label>
                  <input
                    id="hero-sidebar-search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search"
                    className="min-w-0 flex-1 bg-transparent text-[13px] text-ink placeholder:text-ink-tertiary focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  aria-label="Open UI Builder preview"
                  onClick={() => selectAgent("builder")}
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-action text-action-foreground transition-transform hover:brightness-95 active:scale-95"
                >
                  <IconPlus className="size-4" />
                </button>
              </div>

              <div className="flex shrink-0 items-center justify-between border-b border-line px-3">
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => setSidebarTab("all")}
                    className={cn(
                      "relative inline-flex h-8 items-center gap-1.5 text-[12.5px] font-medium",
                      sidebarTab === "all"
                        ? "text-ink"
                        : "text-ink-tertiary hover:text-ink-secondary",
                    )}
                  >
                    <span>All</span>
                    <span className="text-[11px] font-normal text-ink-tertiary tabular-nums">
                      {DEMO_AGENTS.length}
                    </span>
                    {sidebarTab === "all" && (
                      <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-ink" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSidebarTab("active")}
                    className={cn(
                      "relative inline-flex h-8 items-center gap-1.5 text-[12.5px] font-medium",
                      sidebarTab === "active"
                        ? "text-ink"
                        : "text-ink-tertiary hover:text-ink-secondary",
                    )}
                  >
                    <span>Active</span>
                    <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-menu-active px-1 text-[10.5px] font-medium text-ink-secondary tabular-nums">
                      1
                    </span>
                    {sidebarTab === "active" && (
                      <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-ink" />
                    )}
                  </button>
                </div>
                <IconAdjustmentsHorizontal className="size-3.5 text-ink-tertiary" />
              </div>

              <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-2.5">
                <div>
                  <div className="flex items-center justify-between px-2 pb-1.5">
                    <span className="text-[11.5px] font-medium text-ink-secondary">
                      Agents
                    </span>
                    <IconFolder className="size-3.5 text-ink-tertiary" />
                  </div>

                  <div className="space-y-0.5">
                    {filteredAgents.map((agent) => {
                      const active = agent.id === activeId;
                      return (
                        <button
                          key={agent.id}
                          type="button"
                          onClick={() => selectAgent(agent.id)}
                          className={cn(
                            "relative flex w-full items-center gap-2.5 rounded-[12px] px-2.5 py-2 text-left transition-colors duration-150",
                            active ? "bg-raised" : "hover:bg-ink/[0.05]",
                          )}
                        >
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute top-3 bottom-3 left-0 w-[2.5px] rounded-full bg-ink/85"
                            />
                          )}
                          <Blobatar
                            name={agent.avatarSeed}
                            className="size-9! shrink-0 rounded-[10px]!"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5">
                              <span className="truncate text-[13px] font-medium text-ink">
                                {agent.name}
                              </span>
                              {agent.isRunning && (
                                <span className="ml-auto shrink-0 text-[10px] font-medium text-[var(--logo-lilac)]">
                                  Live
                                </span>
                              )}
                            </span>
                            <span className="mt-0.5 block truncate text-[11.5px] text-ink-tertiary">
                              {agent.preview}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between px-2 pb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-ink-secondary">
                      Routines
                      <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-success/15 px-1 text-[10px] text-success tabular-nums">
                        {DEMO_ROUTINES.length}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => selectAgent("scheduler")}
                      className="text-[10.5px] text-ink-tertiary hover:text-ink"
                    >
                      View all
                    </button>
                  </div>

                  <div className="space-y-1 px-0.5">
                    {DEMO_ROUTINES.map((routine) => (
                      <button
                        key={routine.id}
                        type="button"
                        onClick={() => selectAgent("scheduler")}
                        className="flex w-full items-start gap-2.5 rounded-[10px] bg-control/60 px-2.5 py-2 text-left transition-colors hover:bg-raised"
                      >
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-success" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[11.5px] font-medium text-ink">
                            {routine.name}
                          </span>
                          <span className="block truncate text-[10.5px] text-ink-tertiary">
                            {routine.readable}, {routine.owner}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="shrink-0 border-t border-line p-2.5">
                <div className="space-y-2 rounded-[14px] bg-control p-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="rounded-[10px] bg-panel/70 px-2.5 py-2">
                      <p className="text-[12px] font-medium text-ink tabular-nums">
                        23
                      </p>
                      <p className="text-[10px] text-ink-tertiary">Apps</p>
                    </div>
                    <div className="rounded-[10px] bg-panel/70 px-2.5 py-2">
                      <p className="text-[12px] font-medium text-ink tabular-nums">
                        {DEMO_ROUTINES.length}
                      </p>
                      <p className="text-[10px] text-ink-tertiary">Routines</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-[10px] bg-panel/70 px-2.5 py-1.5 text-[11px] text-ink-secondary">
                    <span>Setup guide</span>
                    <span className="font-mono text-success tabular-nums">
                      3/3
                    </span>
                  </div>
                </div>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-app">
              <div className="flex h-[46px] shrink-0 items-center justify-between gap-2 border-b border-line bg-app px-3 sm:px-4">
                <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                  <Blobatar
                    name={activeAgent.avatarSeed}
                    className="size-6! shrink-0 rounded-[7px]!"
                  />
                  <span className="truncate text-[13px] font-semibold text-ink sm:shrink-0 sm:text-[13.5px]">
                    {activeAgent.name}
                  </span>
                  <span className="hidden truncate text-[12.5px] text-ink-tertiary sm:inline">
                    {activeAgent.role}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {activeId === "builder" && !artifactOpen && (
                    <button
                      type="button"
                      onClick={() => setArtifactOpen(true)}
                      className="inline-flex h-7 items-center gap-1 rounded-[7px] border border-line bg-control px-2.5 text-[11.5px] font-medium text-ink"
                    >
                      Preview
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => selectAgent("scheduler")}
                    className="hidden h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-medium text-ink-secondary transition-colors hover:bg-ink/[0.06] hover:text-ink sm:inline-flex"
                  >
                    <IconCalendar className="size-3.5" />
                    <span>Schedules</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Replay run"
                    onClick={() => setReplayKey((prev) => prev + 1)}
                    className="inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2 text-[12px] font-medium text-ink-secondary transition-colors hover:bg-ink/[0.06] hover:text-ink sm:px-2.5"
                  >
                    <IconHistory className="hidden size-3.5 sm:inline" />
                    <span className="hidden sm:inline">Runs</span>
                    <IconRefresh className="size-3.5 sm:hidden" />
                  </button>
                </div>
              </div>

              <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-line bg-panel/60 px-3 py-2 md:hidden">
                {DEMO_AGENTS.map((agent) => {
                  const active = agent.id === activeId;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => selectAgent(agent.id)}
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                        active
                          ? "border-ink/20 bg-action text-action-foreground"
                          : "border-line bg-control text-ink-secondary hover:text-ink",
                      )}
                    >
                      <Blobatar
                        name={agent.avatarSeed}
                        className="size-4! shrink-0 rounded-[4px]!"
                      />
                      <span className="whitespace-nowrap">{agent.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
                <div
                  className={cn(
                    "relative flex min-h-0 min-w-0 flex-col justify-between overflow-hidden",
                    showArtifactPane ? "lg:col-span-7" : "lg:col-span-12",
                  )}
                >
                  <AsciiKairoBotMark className="pointer-events-none absolute right-3 bottom-16 z-0 hidden origin-bottom-right scale-[0.78] opacity-40 select-none lg:block" />

                  <div
                    key={`${activeId}-${replayKey}`}
                    className="no-scrollbar relative z-10 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 sm:gap-3.5 sm:p-5 motion-safe:animate-[empty-in_240ms_ease-out_both]"
                  >
                    <p className="text-center text-[11px] text-ink-dim sm:text-[11.5px]">
                      Today 01:35
                    </p>

                    <div className="flex justify-end">
                      <div className="max-w-[92%] rounded-[16px] bg-bubble-user px-3.5 py-2.5 text-[12.5px] leading-[18.5px] text-bubble-user-ink sm:max-w-[82%] sm:rounded-[18px] sm:px-4 sm:py-3 sm:text-[13px] sm:leading-[19.5px]">
                        {customPrompt ?? activeAgent.userPrompt}
                      </div>
                    </div>

                    <div className="flex items-start gap-2 sm:gap-2.5">
                      <Blobatar
                        name={activeAgent.avatarSeed}
                        className="mt-4 hidden size-7! shrink-0 rounded-[8px]! sm:block"
                      />
                      <div className="min-w-0 max-w-full flex-1 sm:max-w-[90%]">
                        <p
                          className="mb-1 text-[12px] font-medium"
                          style={{ color: activeAgent.accent }}
                        >
                          {activeAgent.name}
                        </p>

                        <div className="rounded-[16px] border border-line bg-bubble-agent p-3 shadow-[var(--shadow-sm)] sm:rounded-[18px] sm:p-4">
                          <div className="mb-3 space-y-1">
                            {activeAgent.steps.map((step) => {
                              const isOpen = expandedStep === step.toolName;
                              return (
                                <div key={step.toolName}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedStep(
                                        isOpen ? null : step.toolName,
                                      )
                                    }
                                    className="flex w-full items-center justify-between gap-2 rounded-[8px] px-2 py-1 text-left text-[11.5px] transition-colors hover:bg-ink/[0.05]"
                                  >
                                    <span className="flex min-w-0 items-center gap-1.5">
                                      <IconCheck className="size-3.5 shrink-0 text-success" />
                                      <span className="truncate font-medium text-ink">
                                        {step.title}
                                      </span>
                                      <span className="hidden truncate font-mono text-[10.5px] text-ink-dim sm:inline">
                                        {step.duration}
                                      </span>
                                    </span>
                                    <span className="flex shrink-0 items-center gap-1 text-ink-tertiary">
                                      <span>Details</span>
                                      <IconChevronDown
                                        className={cn(
                                          "size-3 transition-transform",
                                          isOpen && "rotate-180",
                                        )}
                                      />
                                    </span>
                                  </button>

                                  {isOpen && (
                                    <div className="mt-1 ml-5 space-y-1 rounded-[8px] border border-line bg-inset p-2.5 font-mono text-[10.5px] text-ink-secondary">
                                      <p className="text-ink-dim">
                                        {step.toolName}
                                      </p>
                                      <p className="truncate">
                                        in: {step.input}
                                      </p>
                                      <p className="truncate text-success">
                                        out: {step.output}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <p className="text-[13px] leading-[19.5px] text-ink-secondary">
                            {activeAgent.agentReply}
                          </p>

                          {activeId === "browser" && <HeroBrowserPane />}
                          {activeId === "coordinator" && <HeroDelegationPane />}
                          {activeId === "scheduler" && <HeroSchedulePane />}
                          {activeId === "builder" && (
                            <button
                              type="button"
                              onClick={() => setArtifactOpen(true)}
                              className="mt-3 flex w-full items-center justify-between gap-3 rounded-[10px] border border-line bg-panel px-3.5 py-2.5 text-left transition-colors hover:bg-raised"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-[12.5px] font-medium text-ink">
                                  BrewCraft Mumbai
                                </p>
                                <p className="text-[11px] text-ink-tertiary">
                                  Interactive HTML artifact
                                </p>
                              </div>
                              <span className="shrink-0 rounded-full border border-line bg-control px-2.5 py-1 text-[11px] font-medium text-ink">
                                {artifactOpen ? "Open" : "Preview"}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="relative z-10 shrink-0 px-4 pt-2 pb-4"
                  >
                    {slashOpen && filteredCommands.length > 0 && (
                      <div className="absolute right-4 bottom-full left-4 z-20 mb-2 overflow-hidden rounded-[12px] border border-line bg-menu p-1.5 shadow-[var(--shadow-lg)]">
                        {filteredCommands.map((cmd) => (
                          <button
                            key={cmd.command}
                            type="button"
                            onClick={() =>
                              selectAgent(
                                cmd.agentId,
                                `${cmd.command} ${cmd.label}`,
                              )
                            }
                            className="flex w-full items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[12.5px] transition-colors hover:bg-menu-hover"
                          >
                            <span className="font-mono font-medium text-ink">
                              {cmd.command}
                            </span>
                            <span className="truncate text-ink-tertiary">
                              {cmd.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex h-[48px] items-center gap-2 rounded-full border border-composer-ring bg-composer px-2.5 shadow-[var(--shadow-composer)]">
                      <button
                        type="button"
                        onClick={() => setSlashOpen((prev) => !prev)}
                        aria-label="Open slash commands"
                        className="grid size-8 shrink-0 place-items-center rounded-full bg-inset text-ink-secondary transition-colors hover:bg-raised-hover hover:text-ink"
                      >
                        <IconPlus className="size-4" />
                      </button>
                      <span className="hidden size-7 shrink-0 place-items-center rounded-full text-ink-tertiary sm:grid">
                        <IconPaperclip className="size-4" />
                      </span>
                      <label htmlFor="hero-live-composer" className="sr-only">
                        Message {activeAgent.name}
                      </label>
                      <input
                        id="hero-live-composer"
                        type="text"
                        value={composerValue}
                        onChange={(event) => {
                          setComposerValue(event.target.value);
                          setSlashOpen(event.target.value.startsWith("/"));
                        }}
                        placeholder="Ask or type / for commands"
                        className="min-w-0 flex-1 bg-transparent text-[13px] text-ink placeholder:text-ink-tertiary focus:outline-none sm:text-[13.5px]"
                      />
                      <span className="hidden rounded-full border border-line bg-panel px-2.5 py-1 font-mono text-[11px] text-ink-tertiary sm:inline-block">
                        {activeAgent.model}
                      </span>
                      <span className="hidden size-7 shrink-0 place-items-center rounded-full text-ink-tertiary sm:grid">
                        <IconMicrophone className="size-4" />
                      </span>
                      <button
                        type="submit"
                        aria-label="Run command"
                        className="grid size-8 shrink-0 place-items-center rounded-full bg-action text-action-foreground transition-colors hover:bg-action/90"
                      >
                        <IconArrowUp className="size-4" />
                      </button>
                    </div>
                  </form>
                </div>

                {showArtifactPane && (
                  <div className="absolute inset-0 z-20 lg:static lg:z-auto lg:col-span-5 lg:block">
                    <HeroArtifactPane onClose={() => setArtifactOpen(false)} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
