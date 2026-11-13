import * as React from "react";
import { cn } from "@/lib/utils";

export const SCROLL_CLASS =
  "min-h-0 flex-1 overflow-y-auto overscroll-contain " +
  "[scrollbar-gutter:stable] [scrollbar-width:thin] " +
  "[scrollbar-color:color-mix(in_oklab,currentColor_25%,transparent)_transparent]";

export const DESTRUCTIVE_ACTION_CLASS =
  "text-destructive-foreground bg-destructive hover:bg-destructive/90";

export type Feedback = { type: "success" | "error"; message: string };

export function useStoredBoolean(key: string, initial: boolean) {
  const [value, setValue] = React.useState(initial);

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) setValue(stored === "true");
    } catch {}
  }, [key]);

  const update = React.useCallback(
    (next: boolean) => {
      setValue(next);
      try {
        localStorage.setItem(key, String(next));
      } catch {}
    },
    [key],
  );

  return [value, update] as const;
}

export function useAutoClear(
  value: Feedback | null,
  clear: () => void,
  delay = 3000,
) {
  React.useEffect(() => {
    if (!value) return;
    const id = setTimeout(clear, delay);
    return () => clearTimeout(id);
  }, [value, clear, delay]);
}

export function SectionHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="space-y-1.5">
      <h2 className="text-lg font-medium tracking-[-0.01em] text-ink">
        {title}
      </h2>
      {description && (
        <p className="max-w-prose text-sm leading-relaxed text-ink-secondary">
          {description}
        </p>
      )}
    </div>
  );
}

