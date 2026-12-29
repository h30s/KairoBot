"use client";

import { cn } from "@kairobot/ui/lib/utils";
import Image from "next/image";
import * as React from "react";
import { KairoBotLogo } from "@/components/shared/kairobot-logo";
import { AVAILABLE_INTEGRATIONS } from "@/modules/connections/constants";
import {
  INTEGRATION_CATEGORIES,
  INTEGRATION_CATEGORY_MAP,
  type IntegrationCategory,
} from "../data";

const BRAND_COLORS: Record<string, string> = {
  gmail: "#EA4335",
  notion: "#A1A1AA",
  github: "#A78BFA",
  slack: "#E01E5A",
  googlecalendar: "#4285F4",
  discord: "#5865F2",
  googledrive: "#0F9D58",
  jira: "#2684FF",
  trello: "#0079BF",
  asana: "#F06A6A",
  airtable: "#FCB400",
  stripe: "#635BFF",
  youtube: "#FF0000",
  zoom: "#2D8CFF",
  googlesheets: "#34A853",
  twitter: "#A1A1AA",
  outlook: "#0078D4",
  googledocs: "#4285F4",
  firecrawl: "#FF5C00",
  linkedin: "#0A66C2",
  elevenlabs: "#A1A1AA",
  google_maps: "#34A853",
  posthog: "#F9BD2B",
};

const SCROLL_ORDER: readonly IntegrationCategory[] = [
  "all",
  "engineering",
  "productivity",
  "data",
];

const NAV_HEIGHT = 56;
const VH_PER_STEP = 68;

const MONOCHROME_LOGOS = new Set(["notion", "github", "twitter", "elevenlabs"]);

const LEFT_IDS = [
  "gmail",
  "outlook",
  "slack",
  "discord",
  "zoom",
  "googlecalendar",
  "notion",
  "googledrive",
  "googledocs",
  "googlesheets",
  "trello",
  "asana",
] as const;

const RIGHT_IDS = [
  "github",
  "jira",
  "firecrawl",
  "posthog",
  "airtable",
  "stripe",
  "youtube",
  "twitter",
  "linkedin",
  "elevenlabs",
  "google_maps",
] as const;

const VIEW_W = 1280;
const VIEW_H = 560;
const CX = 640;
const CY = 280;

interface GraphNode {
  app: (typeof AVAILABLE_INTEGRATIONS)[number];
  x: number;
  y: number;
  side: "left" | "right";
  color: string;
  category: IntegrationCategory;
  path: string;
  delay: string;
}

function buildSideNodes(
  ids: readonly string[],
  side: "left" | "right",
): GraphNode[] {
  const byId = new Map(AVAILABLE_INTEGRATIONS.map((app) => [app.id, app]));
  const apps = ids
    .map((id) => byId.get(id))
    .filter((app): app is (typeof AVAILABLE_INTEGRATIONS)[number] =>
      Boolean(app),
    );

  const count = apps.length;
  const colOuter = side === "left" ? 116 : VIEW_W - 116;
  const colInner = side === "left" ? 316 : VIEW_W - 316;
  const rowsOuter = Math.ceil(count / 2);
  const rowsInner = count - rowsOuter;

  return apps.map((app, idx) => {
    const isOuter = idx < rowsOuter;
    const localIdx = isOuter ? idx : idx - rowsOuter;
    const totalInCol = isOuter ? rowsOuter : rowsInner;
    const padY = isOuter ? 64 : 96;
    const stepY = totalInCol > 1 ? (VIEW_H - padY * 2) / (totalInCol - 1) : 0;
    const y = Number((padY + localIdx * stepY).toFixed(1));
    const x = isOuter ? colOuter : colInner;

    const cp1X = side === "left" ? x + (CX - x) * 0.56 : x - (x - CX) * 0.56;
    const cp2X = side === "left" ? CX - 110 : CX + 110;
    const path = `M ${x} ${y} C ${cp1X.toFixed(1)} ${y}, ${cp2X} ${CY}, ${CX} ${CY}`;

    return {
      app,
      x,
      y,
      side,
      color: BRAND_COLORS[app.id] ?? "#a765dc",
      category: INTEGRATION_CATEGORY_MAP[app.id] ?? "productivity",
      path,
      delay: `${((idx % 5) * 0.28).toFixed(2)}s`,
    };
  });
}

const ALL_NODES: GraphNode[] = [
  ...buildSideNodes(LEFT_IDS, "left"),
  ...buildSideNodes(RIGHT_IDS, "right"),
];

export function IntegrationsSection() {
  const [category, setCategory] = React.useState<IntegrationCategory>("all");
  const [selectedId, setSelectedId] = React.useState<string>("slack");
  const trackRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const syncFromScroll = () => {
      const track = trackRef.current;
      if (!track || window.innerWidth < 1280) return;

      const rect = track.getBoundingClientRect();
      const scrollable = track.offsetHeight - (window.innerHeight - NAV_HEIGHT);
      if (scrollable <= 0) return;

      const ratio = Math.max(
        0,
        Math.min(1, (NAV_HEIGHT - rect.top) / scrollable),
      );

      const idx = Math.min(
        SCROLL_ORDER.length - 1,
        Math.floor(ratio * SCROLL_ORDER.length),
      );
      const nextCat = SCROLL_ORDER[idx] ?? "all";
      setCategory((prev) => {
        if (prev === nextCat) return prev;
        const firstMatch =
          nextCat === "all"
            ? (ALL_NODES.find((node) => node.app.id === "slack") ??
              ALL_NODES[0])
            : ALL_NODES.find((node) => node.category === nextCat);
        if (firstMatch) setSelectedId(firstMatch.app.id);
        return nextCat;
      });
    };

    syncFromScroll();
    window.addEventListener("scroll", syncFromScroll, { passive: true });
    window.addEventListener("resize", syncFromScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncFromScroll);
      window.removeEventListener("resize", syncFromScroll);
    };
  }, []);

  const matchingNodes = React.useMemo(
    () =>
      category === "all"
        ? ALL_NODES
        : ALL_NODES.filter((node) => node.category === category),
    [category],
  );

  const handleCategoryClick = (nextCategory: IntegrationCategory) => {
    setCategory(nextCategory);
    const firstMatch =
      nextCategory === "all"
        ? (ALL_NODES.find((node) => node.app.id === "slack") ?? ALL_NODES[0])
        : ALL_NODES.find((node) => node.category === nextCategory);
    if (firstMatch) setSelectedId(firstMatch.app.id);

    const track = trackRef.current;
    if (!track || window.innerWidth < 1280) return;
    const stepIdx = SCROLL_ORDER.indexOf(nextCategory);
    if (stepIdx < 0) return;

    const scrollable = track.offsetHeight - (window.innerHeight - NAV_HEIGHT);
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const targetRatio = (stepIdx + 0.5) / SCROLL_ORDER.length;
    window.scrollTo({
      top: trackTop - NAV_HEIGHT + targetRatio * scrollable,
      behavior: "smooth",
    });
  };

  const activeNode =
    matchingNodes.find((node) => node.app.id === selectedId) ??
    matchingNodes[0];

  return (
    <section id="integrations" className="scroll-mt-20 border-b border-line">
      <div
        ref={trackRef}
        className="hidden xl:block"
        style={{ height: `${SCROLL_ORDER.length * VH_PER_STEP}vh` }}
      >
        <div className="sticky top-[56px] flex h-[calc(100svh-56px)] flex-col justify-center overflow-hidden py-4">
          <div className="mx-auto w-full max-w-[1380px] px-6 lg:px-8">
            <div className="mx-auto max-w-[660px] text-center">
              <h2 className="text-balance text-[clamp(1.6rem,2.5vw,2.2rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-ink">
                One hub for 23 connected apps
              </h2>
              <p className="mx-auto mt-2.5 max-w-[520px] text-[15px] leading-[1.55] text-ink-tertiary">
                Authorize tools through Composio or register external Model
                Context Protocol servers over Streamable HTTP.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                {INTEGRATION_CATEGORIES.map((item) => {
                  const active = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleCategoryClick(item.id)}
                      className={cn(
                        "rounded-full border px-4 py-1.5 text-[12.5px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        active
                          ? "border-ink/20 bg-action text-action-foreground"
                          : "border-line bg-control text-ink-secondary hover:bg-raised-hover hover:text-ink",
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <fieldset
              aria-label="Connected apps graph"
              className="relative mx-auto mt-6 aspect-[1280/560] w-full max-w-[min(1320px,calc((100svh-235px)*1280/560))] border-0 p-0"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 size-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[92px]"
                style={{
                  background:
                    "radial-gradient(circle, rgba(108,59,251,0.34) 0%, transparent 72%)",
                }}
              />

              <svg
                viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 size-full"
              >
                <defs>
                  {ALL_NODES.map((node) => (
                    <linearGradient
                      key={`g-${node.app.id}`}
                      id={`curve-grad-${node.app.id}`}
                      x1={node.x}
                      y1={node.y}
                      x2={CX}
                      y2={CY}
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop
                        offset="0%"
                        stopColor={node.color}
                        stopOpacity="0.9"
                      />
                      <stop
                        offset="100%"
                        stopColor="#6C3BFB"
                        stopOpacity="0.85"
                      />
                    </linearGradient>
                  ))}
                </defs>

                {ALL_NODES.map((node) => {
                  const isHighlighted =
                    category === "all" || node.category === category;
                  const isFocused = activeNode?.app.id === node.app.id;

                  return (
                    <g key={`curve-${node.app.id}`}>
                      <path
                        d={node.path}
                        fill="none"
                        stroke={
                          isHighlighted
                            ? `url(#curve-grad-${node.app.id})`
                            : "var(--line)"
                        }
                        strokeWidth={
                          isFocused ? "2.4" : isHighlighted ? "1.45" : "1"
                        }
                        strokeOpacity={
                          isFocused ? "1" : isHighlighted ? "0.58" : "0.22"
                        }
                        className="transition-[stroke-opacity,stroke-width] duration-400"
                      />

                      {(category === "all" ? isFocused : isHighlighted) && (
                        <circle
                          r={isFocused ? "4" : "2.8"}
                          fill={node.color}
                          opacity={isFocused ? "1" : "0.85"}
                        >
                          <animateMotion
                            dur={isFocused ? "1.9s" : "2.7s"}
                            begin={node.delay}
                            repeatCount="indefinite"
                            path={node.path}
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}
              </svg>

              <div className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
                <KairoBotLogo className="size-24 drop-shadow-[0_20px_54px_rgba(108,59,251,0.72)] 2xl:size-36" />
              </div>

              {ALL_NODES.map((node) => {
                const isSelected = activeNode?.app.id === node.app.id;
                const isHighlighted =
                  category === "all" || node.category === category;
                const isMono = MONOCHROME_LOGOS.has(node.app.id);

                return (
                  <button
                    key={node.app.id}
                    type="button"
                    onClick={() => setSelectedId(node.app.id)}
                    onMouseEnter={() => {
                      if (isHighlighted) setSelectedId(node.app.id);
                    }}
                    aria-label={node.app.name}
                    style={{
                      left: `${((node.x / VIEW_W) * 100).toFixed(2)}%`,
                      top: `${((node.y / VIEW_H) * 100).toFixed(2)}%`,
                      borderColor: isSelected
                        ? `${node.color}cc`
                        : isHighlighted
                          ? `${node.color}55`
                          : "var(--line)",
                      boxShadow: isSelected
                        ? `0 10px 28px -8px ${node.color}88`
                        : undefined,
                    }}
                    className={cn(
                      "absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border bg-control/95 px-2.5 py-1.5 backdrop-blur-sm transition-[transform,opacity,border-color,box-shadow] duration-250 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring 2xl:gap-2.5 2xl:px-3.5 2xl:py-2.5",
                      node.side === "right" && "flex-row-reverse",
                      isSelected
                        ? "z-20 scale-108"
                        : isHighlighted
                          ? "opacity-100 hover:scale-105"
                          : "opacity-25 hover:opacity-80",
                    )}
                  >
                    <Image
                      src={`/integrations/${node.app.id}.svg`}
                      alt={node.app.name}
                      width={24}
                      height={24}
                      className={cn(
                        "size-5 shrink-0 object-contain 2xl:size-6",
                        isMono && "invert dark:invert-0",
                      )}
                    />
                    <span className="text-[12px] font-medium whitespace-nowrap text-ink 2xl:text-[13px]">
                      {node.app.name}
                    </span>
                  </button>
                );
              })}
            </fieldset>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 sm:py-20 xl:hidden">
        <div className="mx-auto max-w-[660px] text-center">
          <div className="relative mx-auto mb-5 flex size-20 items-center justify-center sm:size-24">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 scale-150 rounded-full blur-[34px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(108,59,251,0.42) 0%, transparent 72%)",
              }}
            />
            <KairoBotLogo className="relative size-16 drop-shadow-[0_14px_34px_rgba(108,59,251,0.68)] sm:size-20" />
          </div>
          <h2 className="text-balance text-[clamp(1.6rem,2.7vw,2.25rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-ink">
            One hub for 23 connected apps
          </h2>
          <p className="mx-auto mt-2.5 max-w-[520px] text-[15px] leading-[1.6] text-ink-tertiary">
            Authorize tools through Composio or register external Model Context
            Protocol servers over Streamable HTTP.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            {INTEGRATION_CATEGORIES.map((item) => {
              const active = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleCategoryClick(item.id)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
                    active
                      ? "border-ink/20 bg-action text-action-foreground"
                      : "border-line bg-control text-ink-secondary hover:text-ink",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {AVAILABLE_INTEGRATIONS.map((app) => {
            const color = BRAND_COLORS[app.id] ?? "#a765dc";
            const isSelected = activeNode?.app.id === app.id;
            const isHighlighted =
              category === "all" ||
              INTEGRATION_CATEGORY_MAP[app.id] === category;
            const isMono = MONOCHROME_LOGOS.has(app.id);
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => setSelectedId(app.id)}
                style={{
                  borderColor: isSelected ? `${color}aa` : "var(--line)",
                }}
                className={cn(
                  "flex items-center gap-2.5 rounded-full border bg-control px-3.5 py-2.5 text-left transition-opacity",
                  !isHighlighted && "opacity-30",
                )}
              >
                <Image
                  src={`/integrations/${app.id}.svg`}
                  alt={app.name}
                  width={20}
                  height={20}
                  className={cn(
                    "size-5 shrink-0 object-contain",
                    isMono && "invert dark:invert-0",
                  )}
                />
                <span className="truncate text-[13px] font-medium text-ink">
                  {app.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
