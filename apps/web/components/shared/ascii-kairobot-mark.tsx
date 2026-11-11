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

    const BODY_RGB = isDark ? "140, 102, 247" : "77, 32, 208";
    const SPARKLE_RGB = isDark ? "214, 173, 242" : "108, 59, 251";
    const VISOR_RGB = isDark ? "255, 255, 255" : "12, 11, 29";
    const EYE_RGB = isDark ? "245, 243, 255" : "12, 11, 29";

    let rafId = 0;
    let lastDraw = 0;
    const startTime = performance.now();

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      const blinkCycle = t % 5.6;
      const isBlinking = !reduceMotion && blinkCycle > 5.38 && blinkCycle < 5.54;

      const twinkleTL = 0.55 + 0.45 * Math.sin(t * 1.15);
      const twinkleBR = 0.55 + 0.45 * Math.sin(t * 1.15 + 2.1);

      for (let r = 0; r < ROWS; r++) {
        const line = KAIROBOT_ASCII_ROWS[r] ?? "";
        const y = r * CELL_H;
        for (let c = 0; c < COLS; c++) {
          const raw = line[c];
          if (!raw || raw === " ") continue;
          const x = c * CELL_W;

          if (raw === "@") {
            if (isBlinking) {
              ctx.fillStyle = `rgba(${VISOR_RGB}, ${isDark ? 0.35 : 0.25})`;
              ctx.fillText("-", x, y);
            } else {
              ctx.fillStyle = `rgba(${EYE_RGB}, ${isDark ? 0.92 : 0.85})`;
              ctx.fillText("@", x, y);
            }
            continue;
          }

          if (raw === ":") {
            ctx.fillStyle = `rgba(${VISOR_RGB}, ${isDark ? 0.14 : 0.16})`;
            ctx.fillText(":", x, y);
            continue;
          }

          const wave =
            Math.sin((c * 0.11 + r * 0.16) - t * 0.55) * 0.5 + 0.5;
          const sparkle = isSparkleCell(r, c);

          if (sparkle) {
            const tw = c < 20 ? twinkleTL : twinkleBR;
            const alpha = isDark
              ? 0.26 + tw * 0.44
              : 0.22 + tw * 0.38;
            ctx.fillStyle = `rgba(${SPARKLE_RGB}, ${alpha.toFixed(3)})`;
            ctx.fillText(raw, x, y);
            continue;
          }

          const baseAlpha =
            raw === "#" ? 0.32 : raw === "+" ? 0.24 : 0.16;
          const alpha = isDark
            ? baseAlpha + wave * 0.24
            : baseAlpha * 0.9 + wave * 0.18;

          ctx.fillStyle = `rgba(${BODY_RGB}, ${alpha.toFixed(3)})`;
          ctx.fillText(raw, x, y);
        }
      }
    };

    draw(0);

    if (!reduceMotion) {
      const tick = (now: number) => {
        if (now - lastDraw >= 95) {
          lastDraw = now;
          draw((now - startTime) * 0.001);
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [resolvedTheme, hiddenBySetting]);

  if (hiddenBySetting) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none select-none",
        className ??
          "fixed right-3 bottom-2 z-0 hidden opacity-65 sm:right-6 sm:bottom-5 sm:block md:opacity-80",
      )}
    >
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}
