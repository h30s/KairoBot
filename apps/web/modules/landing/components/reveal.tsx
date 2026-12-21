"use client";

import { cn } from "@kairobot/ui/lib/utils";
import * as React from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export function ScrollReveal({
  children,
  className,
  delayMs = 0,
}: ScrollRevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [entered, setEntered] = React.useState(true);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;

    const rect = node.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 1.05) return;

    setEntered(false);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top < window.innerHeight
          ) {
            setEntered(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0, rootMargin: "120px 0px 120px 0px" },
    );

    observer.observe(node);
    const safety = setTimeout(() => setEntered(true), 1400);
    return () => {
      observer.disconnect();
      clearTimeout(safety);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "transition-[opacity,transform] duration-500 ease-[var(--ease-out-quint)] motion-reduce:transition-none",
        entered ? "translate-y-0 opacity-100" : "translate-y-3 opacity-85",
        className,
      )}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
