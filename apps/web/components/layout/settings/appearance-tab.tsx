"use client";

import { useTheme } from "next-themes";
import * as React from "react";
import {
  Devices as IconDeviceLaptop,
  Moon as IconMoon,
  Sun as IconSun,
} from "reicon-react";
import { cn } from "@/lib/utils";
import {
  ASCII_BG_EVENT,
  ASCII_BG_STORAGE_KEY,
  type ChatBgStyle,
  readChatBgStyle,
} from "@/modules/conversations/components/ascii-chat-background";
import { GroupLabel } from "./settings-shared";

const THEME_OPTIONS = [
  { id: "light", label: "Light", hint: "Always bright", icon: IconSun },
  { id: "dark", label: "Dark", hint: "Always dim", icon: IconMoon },
  {
    id: "system",
    label: "Match system",
    hint: "Follows your device",
    icon: IconDeviceLaptop,
  },
] as const;

const ASCII_OPTIONS: Array<{
  id: ChatBgStyle;
  label: string;
  hint: string;
  sample: string;
}> = [
  {
    id: "topo",
    label: "ASCII Contour",
    hint: "Topographic lines",
    sample: ".:-=/\\*#",
  },
  {
    id: "waves",
    label: "ASCII Waves",
    hint: "Flowing ribbons",
    sample: "~+_-/|(t",
  },
  {
    id: "drift",
    label: "ASCII Drift",
    hint: "Terminal streams",
    sample: "01/\\|x*#",
  },
  {
    id: "off",
    label: "Off",
    hint: "Plain canvas",
    sample: "",
  },
];

export function AppearanceTab() {
  const { theme, setTheme } = useTheme();
  const [bgStyle, setBgStyle] = React.useState<ChatBgStyle>("topo");

  React.useEffect(() => {
    setBgStyle(readChatBgStyle());
  }, []);

  const handleSelectBg = (next: ChatBgStyle) => {
    setBgStyle(next);
    try {
      localStorage.setItem(ASCII_BG_STORAGE_KEY, next);
      window.dispatchEvent(new Event(ASCII_BG_EVENT));
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div>
        <GroupLabel>Theme</GroupLabel>
        <div className="grid grid-cols-3 gap-2.5">
          {THEME_OPTIONS.map(({ id, label, hint, icon: Icon }) => {
            const isActive = theme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTheme(id)}
                aria-pressed={isActive}
                className={cn(
                  "flex flex-col items-stretch gap-2.5 rounded-[14px] bg-control p-3 text-left ring-1 transition-colors duration-100 outline-none focus-visible:ring-ink-dim",
                  isActive
                    ? "bg-raised ring-ink/40"
                    : "ring-transparent hover:bg-raised-hover",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex h-12 w-full gap-px overflow-hidden rounded-[8px] border",
                    isActive ? "border-ink/20" : "border-line",
                  )}
                >
                  <span
                    className={cn(
                      "w-3.5 shrink-0",
                      id === "light" && "bg-[#e8e8eb]",
                      id === "dark" && "bg-[#0d0d0d]",
                      id === "system" && "bg-[#e8e8eb]",
                    )}
                  />
                  <span
                    className={cn(
                      "flex-1",
                      id === "light" && "bg-[#f5f5f6]",
                      id === "dark" && "bg-[#141414]",
                      id === "system" &&
                        "bg-[linear-gradient(100deg,#f5f5f6_0_50%,#141414_50%_100%)]",
                    )}
                  />
                </span>

                <span className="flex items-start gap-2">
                  <Icon
                    className={cn(
                      "mt-px size-3.5 shrink-0",
                      isActive ? "text-ink" : "text-ink-tertiary",
                    )}
                  />
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block truncate text-xs font-medium",
                        isActive ? "text-ink" : "text-ink-secondary",
                      )}
                    >
                      {label}
                    </span>
                    <span className="mt-0.5 block truncate text-2xs text-ink-tertiary">
                      {hint}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <GroupLabel>ASCII chat background</GroupLabel>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {ASCII_OPTIONS.map((opt) => {
            const isActive = bgStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectBg(opt.id)}
                aria-pressed={isActive}
                className={cn(
                  "flex flex-col items-stretch gap-2 rounded-[14px] bg-control p-2.5 text-left ring-1 transition-colors outline-none focus-visible:ring-ink-dim",
                  isActive
                    ? "bg-raised ring-ink/40"
                    : "ring-transparent hover:bg-raised-hover",
                )}
              >
                <span
                  aria-hidden
                  className="flex h-12 w-full items-center justify-center overflow-hidden rounded-[8px] border border-line bg-[#141414] font-mono text-[11px] tracking-wider text-white/65"
                >
                  {opt.sample || <span className="text-white/25">—</span>}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block truncate text-xs font-medium",
                      isActive ? "text-ink" : "text-ink-secondary",
                    )}
                  >
                    {opt.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[10.5px] text-ink-tertiary">
                    {opt.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
