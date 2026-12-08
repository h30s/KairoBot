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

