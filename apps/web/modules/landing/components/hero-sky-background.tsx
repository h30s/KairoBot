"use client";

import * as React from "react";

interface StarSeed {
  colRatio: number;
  rowRatio: number;
  glyph: string;
  phase: number;
  speed: number;
  baseAlpha: number;
  tint: "silver" | "lilac";
}

interface ShootingStar {
  startX: number;
  startY: number;
  vx: number;
  vy: number;
  period: number;
  offset: number;
  length: number;
}

const SHOOTING_STARS: readonly ShootingStar[] = [
  {
    startX: 0.06,
    startY: 0.09,
    vx: 0.34,
    vy: 0.14,
    period: 7.4,
    offset: 0.8,
    length: 14,
  },
  {
    startX: 0.43,
    startY: 0.05,
    vx: 0.31,
    vy: 0.13,
    period: 9.2,
    offset: 3.6,
    length: 13,
  },
  {
    startX: 0.7,
    startY: 0.17,
    vx: 0.27,
    vy: 0.11,
    period: 11.4,
    offset: 6.4,
    length: 11,
  },
];

function seeded(index: number): number {
  const x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const STARS: readonly StarSeed[] = Array.from({ length: 138 }, (_, i) => {
  const r = seeded(i * 3 + 1);
  const r2 = seeded(i * 3 + 2);
  const r3 = seeded(i * 3 + 3);
  const glyph =
    r3 > 0.94 ? "✦" : r3 > 0.85 ? "+" : r3 > 0.66 ? "*" : r3 > 0.34 ? "·" : ".";
  return {
    colRatio: r,
    rowRatio: 0.04 + r2 * 0.56,
    glyph,
    phase: r3 * Math.PI * 2,
    speed: 0.65 + seeded(i + 99) * 0.85,
    baseAlpha: 0.45 + seeded(i + 47) * 0.48,
    tint: r3 > 0.78 ? "lilac" : "silver",
  };
});

function ridgeHeight(xNorm: number, layer: "far" | "mid" | "near"): number {
  if (layer === "far") {
    return (
      0.55 +
      Math.sin(xNorm * Math.PI * 2.2 + 0.4) * 0.075 +
      Math.sin(xNorm * Math.PI * 5.6 + 1.8) * 0.032 -
      Math.exp(-(((xNorm - 0.16) / 0.13) ** 2)) * 0.15 -
      Math.exp(-(((xNorm - 0.82) / 0.14) ** 2)) * 0.18 -
      Math.exp(-(((xNorm - 0.52) / 0.22) ** 2)) * 0.04
    );
  }
  if (layer === "mid") {
    return (
      0.67 +
      Math.sin(xNorm * Math.PI * 2.8 + 1.5) * 0.055 +
      Math.cos(xNorm * Math.PI * 6.4 + 0.7) * 0.025 -
      Math.exp(-(((xNorm - 0.08) / 0.12) ** 2)) * 0.17 -
      Math.exp(-(((xNorm - 0.91) / 0.13) ** 2)) * 0.19 -
      Math.exp(-(((xNorm - 0.33) / 0.11) ** 2)) * 0.08
    );
  }
  return (
    0.8 +
    Math.sin(xNorm * Math.PI * 3.1 + 2.4) * 0.045 -
    Math.exp(-(((xNorm - 0.04) / 0.11) ** 2)) * 0.15 -
    Math.exp(-(((xNorm - 0.95) / 0.12) ** 2)) * 0.17 -
    Math.exp(-(((xNorm - 0.72) / 0.1) ** 2)) * 0.06
  );
}

export function HeroSkyBackground() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const isDark = true;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const cellW = 8.4;
    const cellH = 13.5;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let rafId = 0;
    const startTime = performance.now();

    const staticLayer = document.createElement("canvas");
    const staticCtx = staticLayer.getContext("2d");

    const silverRgb = isDark ? "234, 238, 255" : "58, 72, 112";
    const lilacRgb = isDark ? "212, 192, 255" : "100, 78, 166";
    const moonRgb = isDark ? "240, 236, 255" : "92, 82, 146";
    const farPeakRgb = isDark ? "148, 164, 218" : "112, 126, 162";
    const midPeakRgb = isDark ? "122, 138, 194" : "88, 102, 140";
    const nearPeakRgb = isDark ? "98, 112, 166" : "66, 80, 116";
    const rimRgb = isDark ? "218, 224, 255" : "70, 86, 126";
    const bodyChars = [".", ":", "-", "=", "+", ":"];

    const renderMountains = (target: CanvasRenderingContext2D) => {
      const drawLayer = (
        layer: "far" | "mid" | "near",
        rgb: string,
        edgeAlpha: number,
        bodyAlpha: number,
      ) => {
        const crestRows: number[] = [];
        for (let c = 0; c < cols; c += 1) {
          const xNorm = c / Math.max(1, cols - 1);
          crestRows[c] = Math.floor(ridgeHeight(xNorm, layer) * rows);
        }

        for (let c = 0; c < cols; c += 1) {
          const crest = crestRows[c] ?? rows;
          const prev = crestRows[c - 1] ?? crest;
          const next = crestRows[c + 1] ?? crest;
          const x = c * cellW;

          let edgeGlyph = "_";
          let isPeak = false;
          if (prev > crest && next > crest) {
            edgeGlyph = "^";
            isPeak = true;
          } else if (next < crest) {
            edgeGlyph = "/";
          } else if (prev < crest) {
            edgeGlyph = "\\";
          }

          if (crest >= 0 && crest < rows) {
            target.fillStyle = isPeak
              ? `rgba(${rimRgb}, ${Math.min(1, edgeAlpha + 0.16).toFixed(3)})`
              : `rgba(${rgb}, ${edgeAlpha.toFixed(3)})`;
            target.fillText(edgeGlyph, x, crest * cellH);
          }

          for (let r = crest + 1; r < rows; r += 1) {
            const depth = r - crest;
            const fade = Math.max(0, 1 - depth / 15);
            if (fade <= 0.04) continue;
            const noise = seeded(c * 19 + r * 37);
            const skip = layer === "far" ? 0.62 : layer === "mid" ? 0.5 : 0.38;
            if (noise < skip) continue;
            const glyph =
              bodyChars[
                Math.floor(noise * bodyChars.length) % bodyChars.length
              ] ?? ".";
            const alpha = bodyAlpha * fade * (0.7 + noise * 0.45);
            target.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            target.fillText(glyph, x, r * cellH);
          }
        }
      };

      drawLayer("far", farPeakRgb, isDark ? 0.62 : 0.42, isDark ? 0.24 : 0.15);
      drawLayer("mid", midPeakRgb, isDark ? 0.76 : 0.5, isDark ? 0.34 : 0.22);
      drawLayer("near", nearPeakRgb, isDark ? 0.88 : 0.6, isDark ? 0.44 : 0.28);
    };

    const drawCrescentMoon = (t: number) => {
      if (width < 640) return;

      const isCompact = width < 960;
      const moonX = width * (isCompact ? 0.9 : 0.86);
      const moonY = isCompact ? 104 : 128;
      const outerR = isCompact ? 34 : 46;
      const cutoutOffsetX = isCompact ? 13 : 18;
      const cutoutOffsetY = isCompact ? -9 : -12;
      const cutoutR = isCompact ? 30 : 40;
      const breath = reduceMotion ? 1 : 0.88 + 0.12 * Math.sin(t * 0.7);

      const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 130);
      halo.addColorStop(
        0,
        `rgba(${moonRgb}, ${(isDark ? 0.2 : 0.12) * breath})`,
      );
      halo.addColorStop(
        0.5,
        `rgba(${lilacRgb}, ${(isDark ? 0.08 : 0.04) * breath})`,
      );
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 130, 0, Math.PI * 2);
      ctx.fill();

      const minC = Math.max(0, Math.floor((moonX - outerR - 8) / cellW));
      const maxC = Math.min(cols - 1, Math.ceil((moonX + outerR + 8) / cellW));
      const minR = Math.max(0, Math.floor((moonY - outerR - 8) / cellH));
      const maxR = Math.min(rows - 1, Math.ceil((moonY + outerR + 8) / cellH));

      for (let r = minR; r <= maxR; r += 1) {
        const py = r * cellH + cellH * 0.5;
        for (let c = minC; c <= maxC; c += 1) {
          const px = c * cellW + cellW * 0.5;
          const dOuter = Math.hypot(px - moonX, py - moonY);
          const dCut = Math.hypot(
            px - (moonX + cutoutOffsetX),
            py - (moonY + cutoutOffsetY),
          );
          if (dOuter <= outerR && dCut >= cutoutR) {
            const rimProximity = Math.max(0, 1 - Math.abs(dOuter - outerR) / 9);
            const thickness = Math.min(1, (dCut - cutoutR) / 22);
            const glyph =
              rimProximity > 0.62
                ? "@"
                : thickness > 0.55
                  ? "#"
                  : thickness > 0.26
                    ? "+"
                    : ":";
            const alpha =
              (isDark ? 0.68 : 0.48) *
              breath *
              (0.55 + rimProximity * 0.45 + thickness * 0.25);
            ctx.fillStyle = `rgba(${moonRgb}, ${Math.min(1, alpha).toFixed(3)})`;
            ctx.fillText(glyph, c * cellW, r * cellH);
          }
        }
      }
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.min(Math.floor(rect.height), 680));

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      cols = Math.ceil(width / cellW) + 1;
      rows = Math.ceil(height / cellH) + 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font =
        '600 11px ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace';
      ctx.textBaseline = "top";

      staticLayer.width = canvas.width;
      staticLayer.height = canvas.height;
      if (staticCtx) {
        staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        staticCtx.font =
          '600 12px ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace';
        staticCtx.textBaseline = "top";
        staticCtx.clearRect(0, 0, width, height);
        renderMountains(staticCtx);
      }
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      if (!reduceMotion) {
        const auraX = width * (0.5 + Math.sin(t * 0.16) * 0.08);
        const auraY = height * (0.28 + Math.cos(t * 0.13) * 0.04);
        const aura = ctx.createRadialGradient(
          auraX,
          auraY,
          20,
          auraX,
          auraY,
          width * 0.42,
        );
        aura.addColorStop(0, `rgba(${lilacRgb}, ${isDark ? 0.075 : 0.05})`);
        aura.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);
      }

      for (let i = 0; i < STARS.length; i += 1) {
        const star = STARS[i];
        if (!star) continue;
        const x = Math.floor(star.colRatio * cols) * cellW;
        const y = Math.floor(star.rowRatio * rows) * cellH;
        const wave = reduceMotion
          ? 0.85
          : 0.35 + 0.65 * (Math.sin(t * star.speed + star.phase) * 0.5 + 0.5);
        const alpha = star.baseAlpha * wave;
        const rgb = star.tint === "lilac" ? lilacRgb : silverRgb;
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fillText(star.glyph, x, y);
      }

      drawCrescentMoon(t);

      if (!reduceMotion) {
        for (const s of SHOOTING_STARS) {
          const cycle = (t + s.offset) % s.period;
          const activeWindow = 2.35;
          if (cycle > activeWindow) continue;
          const p = cycle / activeWindow;
          const eased = 0.5 - 0.5 * Math.cos(p * Math.PI);
          const headX = (s.startX + s.vx * eased) * width;
          const headY = (s.startY + s.vy * eased) * height;
          const fadeEnv = Math.sin(p * Math.PI) ** 1.25;

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(headX - s.vx * width * 0.24, headY - s.vy * height * 0.24);
          ctx.lineTo(headX, headY);
          const grad = ctx.createLinearGradient(
            headX - s.vx * width * 0.24,
            headY - s.vy * height * 0.24,
            headX,
            headY,
          );
          grad.addColorStop(0, `rgba(${lilacRgb}, 0)`);
          grad.addColorStop(
            0.72,
            `rgba(${lilacRgb}, ${(fadeEnv * (isDark ? 0.55 : 0.35)).toFixed(3)})`,
          );
          grad.addColorStop(
            1,
            `rgba(${silverRgb}, ${(fadeEnv * (isDark ? 0.96 : 0.65)).toFixed(3)})`,
          );
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();

          for (let k = 0; k < s.length; k += 1) {
            const tailRatio = k / s.length;
            const px = headX - s.vx * width * tailRatio * 0.22;
            const py = headY - s.vy * height * tailRatio * 0.22;
            const alpha = (1 - tailRatio) * fadeEnv * (isDark ? 0.92 : 0.55);
            if (alpha <= 0.04) continue;
            const glyph = k === 0 ? "✦" : k <= 2 ? "*" : k <= 6 ? "·" : ".";
            ctx.fillStyle = `rgba(${k === 0 ? silverRgb : lilacRgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(glyph, px, py - 5);
          }
        }
      }

      ctx.drawImage(staticLayer, 0, 0, width, height);

      if (!reduceMotion) {
        const mistRow = Math.floor(rows * 0.72);
        const drift = t * 11;
        for (let m = 0; m < 18; m += 1) {
          const x =
            ((m * (width / 16) + drift * (m % 2 === 0 ? 1 : 0.6)) %
              (width + 120)) -
            60;
          const y = (mistRow + (m % 3)) * cellH;
          const alpha =
            (isDark ? 0.18 : 0.12) *
            (0.55 + 0.45 * Math.sin(t * 0.6 + m * 1.1));
          ctx.fillStyle = `rgba(${farPeakRgb}, ${alpha.toFixed(3)})`;
          ctx.fillText(m % 3 === 0 ? "~~~" : "···", x, y);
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
        draw((now - startTime) * 0.001);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          background:
            "linear-gradient(180deg, #eaedf5 0%, #f1f3f8 38%, #f5f5f7 68%, var(--app) 100%)",
        }}
      />
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          background:
            "linear-gradient(180deg, #090b13 0%, #0e111d 34%, #131624 62%, var(--app) 100%)",
        }}
      />

      <canvas
        ref={canvasRef}
        className="absolute inset-x-0 top-0 block opacity-45 dark:opacity-55"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 38% 24% at 50% 24%, color-mix(in oklab, var(--app) 44%, transparent) 0%, transparent 100%)",
        }}
      />

      <div
        className="absolute inset-x-0 bottom-0 h-52"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, color-mix(in oklab, var(--app) 68%, transparent) 55%, var(--app) 100%)",
        }}
      />
    </div>
  );
}
