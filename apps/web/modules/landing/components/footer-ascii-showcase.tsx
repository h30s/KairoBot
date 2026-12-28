"use client";

import * as React from "react";

const MASCOT_ROWS = [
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
const ROWS = MASCOT_ROWS.length;

function isSparkleCell(r: number, c: number): boolean {
  if (r <= 5 && c >= 3 && c <= 14) return true;
  if (r >= 14 && r <= 18 && c >= 44 && c <= 52) return true;
  return false;
}

export function FooterAsciiShowcase() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const pointerRef = React.useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    alpha: 0,
    targetAlpha: 0,
  });

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isDark = true;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const cellW = 7.4;
    const cellH = 12.6;
    const width = Math.ceil(COLS * cellW);
    const height = Math.ceil(ROWS * cellH);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = "100%";
    canvas.style.height = "auto";
    canvas.style.maxWidth = `${width}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font =
      '600 11px ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace';
    ctx.textBaseline = "top";

    const bodyRgb = isDark ? "132, 94, 250" : "77, 32, 208";
    const sparkleRgb = isDark ? "222, 184, 255" : "108, 59, 251";
    const visorRgb = isDark ? "255, 255, 255" : "12, 11, 29";
    const eyeRgb = isDark ? "255, 255, 255" : "12, 11, 29";
    const whiteRgb = isDark ? "255, 255, 255" : "20, 14, 48";

    let rafId = 0;
    const startTime = performance.now();

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const pointer = pointerRef.current;
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;
      pointer.alpha += (pointer.targetAlpha - pointer.alpha) * 0.1;

      const blinkCycle = t % 4.8;
      const isBlinking =
        !reduceMotion && blinkCycle > 4.58 && blinkCycle < 4.74;
      const twinkleTL = 0.5 + 0.5 * Math.sin(t * 1.4);
      const twinkleBR = 0.5 + 0.5 * Math.sin(t * 1.4 + 2.1);

      for (let r = 0; r < ROWS; r += 1) {
        const line = MASCOT_ROWS[r] ?? "";
        const y = r * cellH;
        for (let c = 0; c < COLS; c += 1) {
          const raw = line[c];
          if (!raw || raw === " ") continue;
          const x = c * cellW;

          let hoverBoost = 0;
          if (pointer.alpha > 0.01) {
            const dist = Math.hypot(x - pointer.x, y - pointer.y);
            if (dist < 108) {
              hoverBoost = (1 - dist / 108) ** 1.3 * pointer.alpha;
            }
          }

          if (raw === "@") {
            ctx.fillStyle = isBlinking
              ? `rgba(${visorRgb}, ${isDark ? 0.45 : 0.35})`
              : `rgba(${eyeRgb}, ${isDark ? 1 : 0.94})`;
            ctx.fillText(isBlinking ? "=" : "@", x, y);
            continue;
          }

          if (raw === ":") {
            const a = (isDark ? 0.19 : 0.2) + hoverBoost * 0.72;
            ctx.fillStyle = `rgba(${hoverBoost > 0.16 ? whiteRgb : visorRgb}, ${Math.min(1, a).toFixed(3)})`;
            ctx.fillText(":", x, y);
            continue;
          }

          const wave = Math.sin(c * 0.14 + r * 0.2 - t * 0.85) * 0.5 + 0.5;
          if (isSparkleCell(r, c)) {
            const tw = c < 20 ? twinkleTL : twinkleBR;
            const alpha = Math.min(
              1,
              (isDark ? 0.45 + tw * 0.45 : 0.4 + tw * 0.42) + hoverBoost * 0.65,
            );
            const rgb = hoverBoost > 0.18 ? whiteRgb : sparkleRgb;
            ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(raw, x, y);
            continue;
          }

          const base = raw === "#" ? 0.48 : raw === "+" ? 0.34 : 0.2;
          const alpha = Math.min(1, base + wave * 0.28 + hoverBoost * 0.78);
          const rgb = hoverBoost > 0.2 ? whiteRgb : bodyRgb;
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.fillText(raw, x, y);
        }
      }
    };

    draw(0);

    if (!reduceMotion) {
      const tick = (now: number) => {
        draw((now - startTime) * 0.001);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = (COLS * 7.4) / rect.width;
    const scaleY = (ROWS * 12.6) / rect.height;
    const px = (event.clientX - rect.left) * scaleX;
    const py = (event.clientY - rect.top) * scaleY;
    const pointer = pointerRef.current;
    if (pointer.alpha < 0.02) {
      pointer.x = px;
      pointer.y = py;
    }
    pointer.tx = px;
    pointer.ty = py;
    pointer.targetAlpha = 1;
  };

  const handlePointerLeave = () => {
    pointerRef.current.targetAlpha = 0;
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex w-full items-center justify-center select-none sm:justify-start lg:-ml-3"
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive ASCII KairoBot mark"
        className="relative z-10 block"
      />
    </div>
  );
}
