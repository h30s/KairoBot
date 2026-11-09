export const KAIROBOT_CHAT_COLORS = [
  "#eb7007",
  "#b474f4",
  "#4699fe",
  "#07b655",
  "#f05b93",
  "#0eafa2",
  "#e5a50a",
  "#8688ff",
  "#dc63c6",
  "#06a8d3",
  "#f75d59", // red
] as const;

export function getAgentColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const index = Math.abs(hash) % KAIROBOT_CHAT_COLORS.length;
  return KAIROBOT_CHAT_COLORS[index] ?? KAIROBOT_CHAT_COLORS[0];
}

export function formatShortTime(dateVal: string | Date): string {
  try {
    const d = new Date(dateVal);
    return d.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return "";
  }
}

export function formatDividerTimestamp(dateVal: string | Date): string {
  try {
    const d = new Date(dateVal);
    const now = new Date();
    const isToday =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();

    const time = d.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    if (isToday) return `Today ${time}`;

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      d.getFullYear() === yesterday.getFullYear() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getDate() === yesterday.getDate();

    if (isYesterday) return `Yesterday ${time}`;

    const dateLabel = d.toLocaleDateString([], {
      month: "short",
      day: "numeric",
    });
    return `${dateLabel} ${time}`;
  } catch {
    return "";
  }
}

export function formatModelBadge(model?: string | null): string {
  if (!model) return "Agent";
  const cleaned = model.split("/").pop() || model;
  return cleaned
    .replace(/^gpt-/, "GPT-")
    .replace(/^claude-/, "Claude ")
    .replace(/^gemini-/, "Gemini ")
    .replace(/-\d{8}$/, "")
    .slice(0, 18);
}
