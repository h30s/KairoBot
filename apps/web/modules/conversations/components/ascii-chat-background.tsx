"use client";

import { useTheme } from "next-themes";
import * as React from "react";

export const ASCII_BG_STORAGE_KEY = "kairobot:ascii-mode";
export const ASCII_BG_EVENT = "kairobot:ascii-bg-change";

export type ChatBgStyle = "topo" | "waves" | "drift" | "off";

export function readChatBgStyle(): ChatBgStyle {
  if (typeof window === "undefined") return "topo";
  try {
    const val = window.localStorage.getItem(ASCII_BG_STORAGE_KEY);
    if (val === "topo" || val === "waves" || val === "drift" || val === "off") {
      return val;
    }
    return "topo";
  } catch {
    return "topo";
  }
}

export function AsciiChatBackground() {
  const { resolvedTheme } = useTheme();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = React.useState<ChatBgStyle>("topo");

  React.useEffect(() => {
    setMode(readChatBgStyle());
    const handler = () => setMode(readChatBgStyle());
    window.addEventListener(ASCII_BG_EVENT, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(ASCII_BG_EVENT, handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  React.useEffect(() => {
    if (mode === "off") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const isDark = resolvedTheme !== "light";
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const CELL_W = 11;
    const CELL_H = 16;
    const TOPO_CHARS = [" ", ".", ":", "-", "=", "+", "/", "\\", "*", "#"];
    const WAVE_CHARS = " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvcz";
    const DRIFT_CHARS = "01/\\|+-.:=x*#";

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let rafId = 0;
    let lastDraw = 0;
    const startTime = performance.now();
    const mouse = { x: -1000, y: -1000, tx: -1000, ty: -1000 };

    const colSeeds = Array.from({ length: 400 }, (_, i) => ({
      speed: 0.45 + ((i * 37) % 100) / 85,
      offset: ((i * 73) % 100) / 10,
      len: 10 + (i % 14),
    }));

    const onMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.tx = -1000;
      mouse.ty = -1000;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    parent.addEventListener("pointerleave", onLeave);

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      cols = Math.ceil(width / CELL_W) + 1;
      rows = Math.ceil(height / CELL_H) + 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font =
        '500 12px ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace';
      ctx.textBaseline = "top";
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      mouse.x += (mouse.tx - mouse.x) * 0.14;
      mouse.y += (mouse.ty - mouse.y) * 0.14;

      const baseRgb = isDark ? "255, 255, 255" : "20, 20, 24";
      const accentRgb = isDark ? "214, 173, 242" : "98, 70, 170";

      for (let r = 0; r < rows; r++) {
        const y = r * CELL_H;
        for (let c = 0; c < cols; c++) {
          const x = c * CELL_W;

          let ripple = 0;
          if (mouse.x > -200 && mouse.y > -200) {
            const md = Math.hypot(x - mouse.x, y - mouse.y);
            if (md < 180) {
              const wave = Math.sin(md * 0.06 - t * 1.4) * 0.5 + 0.5;
              ripple = (1 - md / 180) * (0.35 + 0.4 * wave);
            }
          }

          let ch = " ";
          let alpha = 0;
          let isAccent = false;

          if (mode === "topo") {
            const nx = c * 0.045;
            const ny = r * 0.068;
            const v =
              Math.sin(nx * 1.3 + t * 0.07) * Math.cos(ny * 1.15 - t * 0.055) +
              Math.sin((nx + ny) * 0.9 - t * 0.045) * 0.7 +
              Math.cos(nx * 0.7 - ny * 1.2 + t * 0.08) * 0.5;
            const elevation = (v + 2.2) / 4.4;
            const band = (elevation * 6.5 + t * 0.015) % 1;
            const edge = Math.abs(band - 0.5) * 2;

            if (edge > 0.62 || ripple > 0.22) {
              const idx = Math.min(
                TOPO_CHARS.length - 1,
                Math.floor((edge * 0.85 + ripple * 0.45) * TOPO_CHARS.length),
              );
              ch = TOPO_CHARS[idx] ?? ".";
              isAccent = edge > 0.93 || ripple > 0.55;
              alpha = isDark
                ? Math.min(0.36, (edge - 0.45) * 0.28 + ripple * 0.22)
                : Math.min(0.28, (edge - 0.45) * 0.2 + ripple * 0.16);
            }
          } else if (mode === "waves") {
            const nx = c * 0.06;
            const ny = r * 0.09;
            const field =
              Math.sin(nx * 1.5 - t * 0.18) * 0.45 +
              Math.sin(ny * 1.8 + Math.cos(nx + t * 0.12)) * 0.4 +
              Math.cos((nx - ny) * 1.2 + t * 0.14) * 0.35;
            const norm = Math.max(0, Math.min(1, field * 0.5 + 0.5 + ripple * 0.32));
            if (norm > 0.42) {
              const idx = Math.min(
                WAVE_CHARS.length - 1,
                Math.floor(norm * WAVE_CHARS.length),
              );
              ch = WAVE_CHARS[idx] ?? ".";
              isAccent = norm > 0.86 || ripple > 0.5;
              alpha = isDark
                ? Math.min(0.36, (norm - 0.32) * 0.32 + ripple * 0.2)
                : Math.min(0.26, (norm - 0.32) * 0.22 + ripple * 0.15);
            }
          } else if (mode === "drift") {
            if (c % 2 !== 0 && ripple < 0.25) continue;
            const seed = colSeeds[c % colSeeds.length]!;
            const head =
              ((t * seed.speed * 1.1 + seed.offset * 7) % (rows + seed.len * 2)) -
              seed.len;
            const distFromHead = head - r;
            if ((distFromHead >= 0 && distFromHead < seed.len) || ripple > 0.22) {
              const trail =
                distFromHead >= 0 && distFromHead < seed.len
                  ? 1 - distFromHead / seed.len
                  : 0;
              const charIdx = Math.floor(
                Math.abs(r * 7 + c * 13 + t * 0.6),
              ) % DRIFT_CHARS.length;
              ch = DRIFT_CHARS[charIdx] ?? "0";
              isAccent = (distFromHead >= 0 && distFromHead < 1.5) || ripple > 0.55;
              alpha = isDark
                ? Math.min(0.38, trail * 0.22 + (isAccent ? 0.14 : 0) + ripple * 0.18)
                : Math.min(0.28, trail * 0.16 + (isAccent ? 0.1 : 0) + ripple * 0.14);
            }
          }

          if (!ch || ch === " " || alpha <= 0.02) continue;

          ctx.fillStyle = isAccent
            ? `rgba(${accentRgb}, ${alpha.toFixed(3)})`
            : `rgba(${baseRgb}, ${alpha.toFixed(3)})`;
          ctx.fillText(ch, x, y);
        }
      }
    };

    resize();
    draw(0);

    const ro = new ResizeObserver(() => {
      resize();
      draw((performance.now() - startTime) * 0.001);
    });
    ro.observe(parent);

    if (!reduceMotion) {
      const tick = (now: number) => {
        if (now - lastDraw >= 110) {
          lastDraw = now;
          draw((now - startTime) * 0.001);
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [mode, resolvedTheme]);

  if (mode === "off") return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      style={{
        maskImage:
          "radial-gradient(ellipse 96% 92% at 50% 45%, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.92) 60%, rgba(0,0,0,1) 100%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 96% 92% at 50% 45%, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.92) 60%, rgba(0,0,0,1) 100%)",
      }}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
