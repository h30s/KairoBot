"use client";

import { cn } from "@kairobot/ui/lib/utils";
import * as React from "react";
import { getAgentColor } from "@/lib/agent-colors";
import { FILE_FORMAT_DEMOS, MEMORY_ENTRIES, TOOL_GROUPS } from "../data";
import {
  ArtifactPreviewIllustration,
  BrowserIsolationIllustration,
  DelegationGraphIllustration,
  MemoryLatticeIllustration,
  SchedulePulseIllustration,
} from "./feature-illustrations";
import { ScrollReveal } from "./reveal";

const HITL_STAGES = [
  {
    id: "boot",
    label: "Boot sandbox",
    detail: "Spawns a Daytona container with live cloud Chromium.",
  },
  {
    id: "pause",
    label: "Pause on 2FA",
    detail: "browser_wait_for_user stores run state in Redis.",
  },
  {
    id: "takeover",
    label: "Human takeover",
    detail: "You sign in or solve verification in the live view.",
  },
  {
    id: "resume",
    label: "Resume & close",
    detail: "Agent finishes extraction, saves capture, exits cleanly.",
  },
] as const;

const SSE_EVENTS = [
  { step: "prompt_received", duration: "12 ms", width: "16%" },
  { step: "web_search", duration: "640 ms", width: "54%" },
  { step: "browser_extract", duration: "1.1 s", width: "86%" },
  { step: "save_artifact", duration: "95 ms", width: "28%" },
] as const;

export function FeaturesBento() {
  const [hitlIdx, setHitlIdx] = React.useState<number>(1);
  const [memoryTab, setMemoryTab] = React.useState<
    "Preferences" | "Workflows" | "Context"
  >("Preferences");
  const [fileId, setFileId] = React.useState<string>(
    FILE_FORMAT_DEMOS[0]?.id ?? "html",
  );
  const [toolGroupId, setToolGroupId] = React.useState<string>(
    TOOL_GROUPS[0]?.id ?? "web",
  );
  const [streamStep, setStreamStep] = React.useState<number>(SSE_EVENTS.length);
  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  React.useEffect(() => {
    return () => {
      for (const timer of timersRef.current) clearTimeout(timer);
    };
  }, []);

  const activeHitl = HITL_STAGES[hitlIdx] ?? HITL_STAGES[0];
  const activeFile =
    FILE_FORMAT_DEMOS.find((item) => item.id === fileId) ??
    FILE_FORMAT_DEMOS[0];
  const activeToolGroup =
    TOOL_GROUPS.find((item) => item.id === toolGroupId) ?? TOOL_GROUPS[0];
  const filteredMemories = MEMORY_ENTRIES.filter(
    (entry) => entry.category === memoryTab,
  );

  const replayStream = () => {
    for (const timer of timersRef.current) clearTimeout(timer);
    timersRef.current = [];
    setStreamStep(1);
    SSE_EVENTS.forEach((_, idx) => {
      if (idx === 0) return;
      const timer = setTimeout(() => setStreamStep(idx + 1), idx * 240);
      timersRef.current.push(timer);
    });
  };

  return (
    <section
      id="capabilities"
      className="scroll-mt-20 border-b border-line bg-panel/30 py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="max-w-[520px]">
            <h2 className="text-balance text-[clamp(1.45rem,2.2vw,1.875rem)] leading-[1.18] font-semibold tracking-[-0.025em] text-ink">
              Built for work that goes beyond chat
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-ink-tertiary">
              Real tools, isolated sandboxes, persistent memory, and auditable
              execution inside one workspace.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 md:grid-cols-2 lg:grid-cols-12">
          <ScrollReveal className="md:col-span-2 lg:col-span-7">
            <article className="relative flex h-full flex-col justify-between gap-5 overflow-hidden rounded-[20px] border border-line bg-control/85 p-5 shadow-[var(--shadow-sm)] sm:gap-6 sm:rounded-[22px] sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full opacity-35 blur-[70px]"
                style={{ background: "var(--logo-lilac)" }}
              />
              <div className="relative max-w-[480px]">
                <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
                  Cloud browser with human takeover
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-ink-tertiary">
                  Agents browse, click, type, run shell commands, and save
                  captures in Daytona sandboxes. On login or 2FA walls, runs
                  pause in Redis until you step in.
                </p>
              </div>

              <div className="relative rounded-[16px] bg-panel/75 px-4 py-4">
                <BrowserIsolationIllustration />
              </div>

              <div className="relative space-y-3">
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {HITL_STAGES.map((stage, idx) => {
                    const active = idx === hitlIdx;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setHitlIdx(idx)}
                        className={cn(
                          "flex min-h-[38px] items-center justify-center rounded-[10px] px-2.5 py-2 text-center text-[11.5px] leading-tight font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring sm:px-3 xl:text-[12px]",
                          active
                            ? "bg-action text-action-foreground"
                            : "bg-panel/80 text-ink-secondary hover:bg-raised-hover hover:text-ink",
                        )}
                      >
                        {stage.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[13px] leading-[19px] text-ink-secondary">
                  {activeHitl?.detail}
                </p>
              </div>
            </article>
          </ScrollReveal>

          <ScrollReveal delayMs={80} className="md:col-span-1 lg:col-span-5">
            <article className="relative flex h-full flex-col justify-between gap-5 overflow-hidden rounded-[20px] border border-line bg-control/85 p-5 shadow-[var(--shadow-sm)] sm:gap-6 sm:rounded-[22px] sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 size-56 rounded-full opacity-25 blur-[65px]"
                style={{ background: "var(--brand)" }}
              />
              <div className="relative">
                <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
                  Multi-agent delegation
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-ink-tertiary">
                  Specialists discover peers with{" "}
                  <span className="font-mono text-[12.5px] text-ink-secondary">
                    list_workspace_agents
                  </span>{" "}
                  and hand off subtasks safely with depth limits.
                </p>
              </div>

              <div className="relative rounded-[16px] bg-panel/75 px-3 py-5">
                <DelegationGraphIllustration />
              </div>

              <div className="relative space-y-2">
                {[
                  {
                    name: "Coordinator",
                    label: "Plans & merges brief",
                    indent: false,
                  },
                  {
                    name: "Web Browser",
                    label: "Runs browser & audits",
                    indent: true,
                  },
                  {
                    name: "Scheduler",
                    label: "Drafts campaign plan",
                    indent: true,
                  },
                ].map((item) => (
                  <div
                    key={item.name}
                    className={cn(
                      "flex flex-col items-start gap-0.5 rounded-[11px] bg-panel/80 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 md:flex-col md:items-start md:gap-0.5 xl:flex-row xl:items-center xl:justify-between xl:gap-3",
                      item.indent && "ml-3 sm:ml-5",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: getAgentColor(item.name) }}
                      />
                      <span className="truncate text-[13px] font-medium text-ink">
                        {item.name}
                      </span>
                    </div>
                    <span className="truncate text-[11.5px] text-ink-tertiary">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          </ScrollReveal>

          <ScrollReveal className="md:col-span-1 lg:col-span-5">
            <article className="flex h-full flex-col justify-between gap-5 rounded-[20px] border border-line bg-control/85 p-5 shadow-[var(--shadow-sm)] sm:gap-6 sm:rounded-[22px] sm:p-8">
              <div>
                <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
                  Per-agent memory & recall
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-ink-tertiary">
                  Each agent saves categorized preferences and searches earlier
                  conversations before answering follow-ups.
                </p>
              </div>

              <div className="rounded-[16px] bg-panel/75 px-4 py-3">
                <MemoryLatticeIllustration />
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {(["Preferences", "Workflows", "Context"] as const).map(
                    (tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setMemoryTab(tab)}
                        className={cn(
                          "rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                          memoryTab === tab
                            ? "bg-action text-action-foreground"
                            : "bg-panel/80 text-ink-tertiary hover:text-ink",
                        )}
                      >
                        {tab}
                      </button>
                    ),
                  )}
                </div>

                <div className="space-y-2">
                  {filteredMemories.map((entry) => (
                    <div
                      key={entry.key}
                      className="rounded-[12px] bg-panel/80 px-3.5 py-2.5"
                    >
                      <p className="text-[12.5px] font-medium text-ink">
                        {entry.key}
                      </p>
                      <p className="mt-0.5 text-[12px] leading-[17px] text-ink-tertiary">
                        {entry.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </ScrollReveal>

          <ScrollReveal delayMs={80} className="md:col-span-2 lg:col-span-7">
            <article className="flex h-full flex-col justify-between gap-5 rounded-[20px] border border-line bg-control/85 p-5 shadow-[var(--shadow-sm)] sm:gap-6 sm:rounded-[22px] sm:p-8">
              <div className="max-w-[500px]">
                <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">
                  Sandboxed artifacts & file viewers
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-ink-tertiary">
                  Turn prompts into live HTML apps, SVGs, Mermaid diagrams, and
                  downloadable PDF, DOCX, XLSX, CSV, or Markdown files previewed
                  in the split pane.
                </p>
              </div>

              <div className="rounded-[16px] bg-panel/75 px-4 py-4">
                <ArtifactPreviewIllustration />
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {FILE_FORMAT_DEMOS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFileId(item.id)}
                      className={cn(
                        "rounded-full px-3 py-1 text-[12px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                        item.id === fileId
                          ? "bg-action text-action-foreground"
                          : "bg-panel/80 text-ink-secondary hover:bg-raised-hover hover:text-ink",
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2 rounded-[12px] bg-panel/80 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[12.5px] font-medium text-ink">
                      {activeFile?.filename}
                    </p>
                    <p className="mt-1 text-[12.5px] leading-[18px] text-ink-tertiary">
                      {activeFile?.snippet}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-control px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
                    {activeFile?.viewer}
                  </span>
                </div>
              </div>
            </article>
          </ScrollReveal>

          <ScrollReveal className="md:col-span-1 lg:col-span-4">
            <article className="flex h-full flex-col justify-between gap-5 rounded-[20px] border border-line bg-control/85 p-5 shadow-[var(--shadow-sm)] sm:rounded-[22px] sm:p-7">
              <div>
                <h3 className="text-[16.5px] font-semibold tracking-[-0.02em] text-ink">
                  Autonomous scheduling
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-ink-tertiary">
                  Type{" "}
                  <span className="font-mono text-[12.5px] text-ink-secondary">
                    /schedule
                  </span>{" "}
                  in chat for recurring cron jobs or one-off reminders.
                </p>
              </div>
              <div className="space-y-3 rounded-[14px] bg-panel/80 p-4 font-mono text-[12px] leading-[20px]">
                <SchedulePulseIllustration />
                <div>
                  <p className="text-accent-text">0 9 * * 1-5</p>
                  <p className="mt-1 font-sans text-[12.5px] text-ink-secondary">
                    Weekdays at 09:00 via local poller or Trigger.dev.
                  </p>
                </div>
              </div>
            </article>
          </ScrollReveal>

          <ScrollReveal delayMs={60} className="md:col-span-1 lg:col-span-4">
            <article className="flex h-full flex-col justify-between gap-5 rounded-[20px] border border-line bg-control/85 p-5 shadow-[var(--shadow-sm)] sm:rounded-[22px] sm:p-7">
              <div>
                <h3 className="text-[16.5px] font-semibold tracking-[-0.02em] text-ink">
                  Live SSE & audit logs
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-ink-tertiary">
                  Stream every token and tool call live, cancel mid-flight, and
                  review timings later.
                </p>
              </div>
              <div className="space-y-2.5 rounded-[14px] bg-panel/80 p-4">
                {SSE_EVENTS.map((ev, idx) => (
                  <div
                    key={ev.step}
                    className={cn(
                      "space-y-1 transition-opacity duration-200",
                      idx < streamStep ? "opacity-100" : "opacity-25",
                    )}
                  >
                    <div className="flex items-center justify-between font-mono text-[10.5px] text-ink-tertiary">
                      <span>{ev.step}</span>
                      <span>{ev.duration}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-control">
                      <div
                        className="h-full rounded-full bg-[var(--logo-lilac)]/85"
                        style={{ width: ev.width }}
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={replayStream}
                  className="pt-1 text-[11.5px] font-medium text-ink-secondary underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Replay trace
                </button>
              </div>
            </article>
          </ScrollReveal>

          <ScrollReveal delayMs={120} className="md:col-span-2 lg:col-span-4">
            <article className="flex h-full flex-col justify-between gap-5 rounded-[20px] border border-line bg-control/85 p-5 shadow-[var(--shadow-sm)] sm:rounded-[22px] sm:p-7">
              <div>
                <h3 className="text-[16.5px] font-semibold tracking-[-0.02em] text-ink">
                  18 built-in tools, 41+ toggles
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-ink-tertiary">
                  Enable or restrict exact capabilities per agent across web,
                  code, live info, and documents.
                </p>
              </div>
              <div className="space-y-3 rounded-[14px] bg-panel/80 p-4">
                <div className="flex flex-wrap gap-1.5">
                  {TOOL_GROUPS.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => setToolGroupId(group.id)}
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring",
                        toolGroupId === group.id
                          ? "bg-action text-action-foreground"
                          : "bg-control text-ink-tertiary hover:text-ink",
                      )}
                    >
                      {group.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeToolGroup?.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-md bg-control px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
