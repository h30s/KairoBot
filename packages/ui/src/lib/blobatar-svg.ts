import * as bottts from "@dicebear/bottts";
import { createAvatar } from "@dicebear/core";

export function toGrayscaleSvg(svg: string): string {
  return svg.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (match) => {
    let hex = match.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    const grayHex = gray.toString(16).padStart(2, "0");
    return `#${grayHex}${grayHex}${grayHex}`;
  });
}

export function generateBlobatarSvg(
  name: string,
  options?: { size?: number; grayscale?: boolean },
): string {
  const { size = 128, grayscale } = options ?? {};
  const svg = createAvatar(bottts, {
    seed: name || "KairoBot",
    size,
    radius: 20,
    backgroundColor: [
      "1e1e26",
      "23202e",
      "1d252b",
      "241f24",
      "1f2421",
      "26211e",
    ],
  }).toString();

  if (grayscale) {
    return toGrayscaleSvg(svg);
  }
  return svg;
}

export function generateBotttsDataUri(name: string, size = 128): string {
  return createAvatar(bottts, {
    seed: name || "KairoBot",
    size,
    radius: 20,
    backgroundColor: [
      "1e1e26",
      "23202e",
      "1d252b",
      "241f24",
      "1f2421",
      "26211e",
    ],
  }).toDataUri();
}
