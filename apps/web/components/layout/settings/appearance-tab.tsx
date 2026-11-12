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

