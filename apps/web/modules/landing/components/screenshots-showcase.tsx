"use client";

import { cn } from "@kairobot/ui/lib/utils";
import Image from "next/image";
import * as React from "react";
import { SECONDARY_GALLERY, SHOWCASE_SHOTS } from "../data";
import { ScrollReveal } from "./reveal";

export function ScreenshotsShowcase() {
  const [activeIndex, setActiveIndex] = React.useState<number>(0);
  const stepRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  React.useEffect(() => {
    const elements = stepRefs.current.filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = Number(entry.target.getAttribute("data-step-index"));
          if (!Number.isNaN(idx)) setActiveIndex(idx);
        }
      },
      {
        rootMargin: "-38% 0px -38% 0px",
        threshold: 0.1,
      },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeShot = SHOWCASE_SHOTS[activeIndex] ?? SHOWCASE_SHOTS[0];
  if (!activeShot) return null;

  const scrollToStep = (idx: number) => {
    setActiveIndex(idx);
    stepRefs.current[idx]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  return (
    <section
      id="showcase"
      className="scroll-mt-20 border-b border-line py-14 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-[560px]">
              <h2 className="text-balance text-[clamp(1.6rem,2.6vw,2.15rem)] leading-[1.15] font-semibold tracking-[-0.028em] text-ink">
                Inside the workspace
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-ink-tertiary">
                Scroll to move through cloud browsing, live artifacts,
                multi-agent orchestration, schedules, memory, and audit logs.
              </p>
            </div>

            <div className="hidden items-center gap-1.5 lg:flex">
              {SHOWCASE_SHOTS.map((shot, idx) => (
                <button
                  key={shot.id}
                  type="button"
                  aria-label={`Jump to ${shot.label}`}
                  onClick={() => scrollToStep(idx)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    idx === activeIndex
                      ? "w-7 bg-[var(--logo-lilac)]"
                      : "w-1.5 bg-ink/20 hover:bg-ink/40",
                  )}
                />
              ))}
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-12 hidden items-start gap-6 lg:grid lg:grid-cols-12 xl:gap-8">
          <div className="lg:col-span-4 xl:col-span-3">
            {SHOWCASE_SHOTS.map((shot, idx) => {
              const active = idx === activeIndex;
              return (
                <div
                  key={shot.id}
                  ref={(node) => {
                    stepRefs.current[idx] = node;
                  }}
                  data-step-index={idx}
                  className="flex min-h-[250px] items-center xl:min-h-[290px]"
                >
                  <button
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    className={cn(
                      "group relative w-full pl-5 text-left transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                      active ? "opacity-100" : "opacity-35 hover:opacity-70",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-1 bottom-1 left-0 w-[2px] rounded-full transition-colors duration-300",
                        active ? "bg-[var(--logo-lilac)]" : "bg-line",
                      )}
                    />
                    <span className="text-[12px] font-medium text-ink-tertiary">
                      {shot.label}
                    </span>
                    <h3 className="mt-1.5 text-[18px] leading-[1.28] font-semibold tracking-[-0.02em] text-ink">
                      {shot.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.6] text-ink-tertiary">
                      {shot.description}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-8 xl:top-32 xl:col-span-9">
            <div className="relative overflow-hidden rounded-[20px] border border-line bg-panel shadow-[0_36px_100px_-24px_rgba(12,8,34,0.68)]">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                {SHOWCASE_SHOTS.map((shot, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <Image
                      key={shot.id}
                      src={shot.src}
                      alt={shot.alt}
                      width={1440}
                      height={900}
                      sizes="(max-width: 1380px) 74vw, 1020px"
                      priority={idx === 0}
                      className={cn(
                        "absolute inset-0 size-full object-cover object-top transition-[opacity,transform] duration-500 ease-[var(--ease-out-quint)] motion-reduce:transition-none",
                        active
                          ? "scale-100 opacity-100"
                          : "pointer-events-none scale-[1.015] opacity-0",
                      )}
                    />
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 px-1">
              <span className="text-[13.5px] font-medium text-ink-secondary">
                {activeShot.title}
              </span>
              <span className="font-mono text-[11.5px] text-ink-dim">
                {activeShot.tag}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-9 space-y-8 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-10 md:space-y-0 lg:hidden">
          {SHOWCASE_SHOTS.map((shot) => (
            <div key={shot.id} className="space-y-3">
              <div className="overflow-hidden rounded-[14px] border border-line shadow-[var(--shadow-lg)] sm:rounded-[16px]">
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={1440}
                  height={900}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="aspect-[16/10] w-full object-cover object-top"
                />
              </div>
              <div className="px-1">
                <p className="text-[11.5px] font-medium text-accent-text">
                  {shot.label}
                </p>
                <h3 className="mt-1 text-[16px] font-semibold text-ink">
                  {shot.title}
                </h3>
                <p className="mt-1 text-[13.5px] leading-[1.55] text-ink-tertiary">
                  {shot.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-x-6 gap-y-8 sm:mt-20 sm:gap-y-10 md:grid-cols-2">
          {SECONDARY_GALLERY.map((item, idx) => (
            <ScrollReveal key={item.src} delayMs={60 * idx}>
              <div className="space-y-3">
                <div className="overflow-hidden rounded-[18px] border border-line bg-panel shadow-[var(--shadow-xl)]">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={1440}
                    height={900}
                    sizes="(max-width: 768px) 100vw, 660px"
                    className="aspect-[16/10] w-full object-cover object-top"
                  />
                </div>
                <div className="px-1">
                  <p className="text-[15px] font-semibold text-ink">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[13.5px] leading-[1.55] text-ink-tertiary">
                    {item.caption}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
