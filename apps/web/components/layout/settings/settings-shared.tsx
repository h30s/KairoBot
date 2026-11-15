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

export function GroupLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={cn(
        "mb-2 px-1 text-[12px] font-medium text-ink-tertiary",
        className,
      )}
    >
      {children}
    </h3>
  );
}

export function Panel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "divide-y divide-line overflow-hidden rounded-[14px] bg-control",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-6 px-4 py-3.5">
      <div className="min-w-0 space-y-0.5">
        <p className="text-[14px] font-medium text-ink">{title}</p>
        {description && (
          <p className="max-w-prose text-[12.5px] leading-[18px] text-ink-tertiary">
            {description}
          </p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function StatusMessage({
  type,
  children,
}: {
  type: "success" | "error";
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-lg px-3 py-2 text-xs leading-relaxed",
        type === "success" ? "bg-ink/5 text-ink" : "bg-danger/8 text-danger",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "mt-1.5 size-1.5 shrink-0 rounded-full",
          type === "success" ? "bg-brand" : "bg-danger",
        )}
      />
      <span className="min-w-0">{children}</span>
    </div>
  );
}
