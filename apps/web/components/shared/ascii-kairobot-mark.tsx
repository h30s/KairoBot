"use client";

import { cn } from "@kairobot/ui/lib/utils";
import { useTheme } from "next-themes";
import * as React from "react";
import {
  ASCII_BG_EVENT,
  readChatBgStyle,
} from "@/modules/conversations/components/ascii-chat-background";

const KAIROBOT_ASCII_ROWS = [
  "        #+             .###+.                           ",
  "       +##.           +#######+                         ",
  "    +#######++       +##########+.            ...+++..  ",
  "    .++####+..      +##############.     .++++++++++###.",
  "       .##         +#####################+.          ###",
  "        +.        +##############::#######++.        ##+",
  "                +#########:::::::::::::#######.    .##+ ",
  "             .+#######::::::::::::::::::######+   +##+  ",
  "          .+#########:::::::::::#@@#:::::####+  +##+.   ",
  "        +###########::::####:::::@@@#::::###+ +###.     ",
  "       ############:::::#@@@::::::##:::::###+###.       ",
  "       ############::::::@@@#:::::::::::#####+.         ",
  "        .+##########::::::##:::::::::######+.           ",
  "     +.    ..+#######::::::::::::#########.             ",
  "   +#+         .+######::::::###########+       .       ",
  " .##.              .####################.      .#+      ",
  ".##.               .####################     +#####+    ",
  "###+         ..++######################+       +#+      ",
  "##################+++++++##############.        +       ",
  " +########+++..            .+##########                 ",
  "                             .+#######.                 ",
  "                                +####.                  ",
] as const;

const COLS = 56;
const ROWS = KAIROBOT_ASCII_ROWS.length;

function isSparkleCell(r: number, c: number): boolean {
  if (r <= 5 && c >= 3 && c <= 14) return true;
  if (r >= 14 && r <= 18 && c >= 44 && c <= 52) return true;
  return false;
}

interface AsciiKairoBotMarkProps {
  className?: string;
  respectSetting?: boolean;
}

export function AsciiKairoBotMark({
  className,
  respectSetting = false,
}: AsciiKairoBotMarkProps = {}) {
  const { resolvedTheme } = useTheme();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [hiddenBySetting, setHiddenBySetting] = React.useState(false);

  React.useEffect(() => {
    if (!respectSetting) return;
    const sync = () => setHiddenBySetting(readChatBgStyle() === "off");
    sync();
    window.addEventListener(ASCII_BG_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(ASCII_BG_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [respectSetting]);

  React.useEffect(() => {
    if (hiddenBySetting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isDark = resolvedTheme !== "light";
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const CELL_W = 6.2;
    const CELL_H = 11.2;
    const width = Math.ceil(COLS * CELL_W);
    const height = Math.ceil(ROWS * CELL_H);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font =
      '600 10px ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace';
    ctx.textBaseline = "top";

