export type AudioCueType = "finish" | "attention" | "error";

export const AUDIO_CUES_STORAGE_KEY = "kairobot:audio-cues";

export function isAudioCuesEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const item = window.localStorage.getItem(AUDIO_CUES_STORAGE_KEY);
    return item === null ? true : item === "true";
  } catch {
    return true;
  }
}

export function textAsksQuestion(text?: string | null): boolean {
  if (!text || typeof text !== "string") return false;
  const withoutCode = text.replace(/```[\s\S]*?```/g, "").trim();
  if (!withoutCode) return false;

  const cleaned = withoutCode.replace(/[\s"'`*_)\]]+$/g, "");
  if (!cleaned) return false;

  const lines = cleaned
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const lastLine = lines[lines.length - 1] ?? "";
  return lastLine.endsWith("?");
}

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine",
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playAudioCue(type: AudioCueType, force = false): void {
  if (typeof window === "undefined") return;
  if (!force && !isAudioCuesEnabled()) return;
  if (type === "finish" && !force) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (type === "error") {
      playTone(ctx, 329.63, 0, 0.22, 0.09, "triangle");
      playTone(ctx, 261.63, 0.14, 0.34, 0.08, "sine");
      return;
    }

    playTone(ctx, 587.33, 0, 0.26, 0.075, "sine");
    playTone(ctx, 880.0, 0.11, 0.42, 0.065, "sine");
    playTone(ctx, 1174.66, 0.11, 0.28, 0.018, "triangle");
  } catch (err) {
    console.debug("Failed to play audio cue:", err);
  }
}

const playedRunSoundKeys = new Set<string>();

export function playRunAudioCue(
  runId: string | null | undefined,
  type: AudioCueType,
  force = false,
): void {
  if (type === "finish" && !force) return;

  if (runId) {
    const key = `${runId}:${type}`;
    if (playedRunSoundKeys.has(key)) return;
    playedRunSoundKeys.add(key);

    if (playedRunSoundKeys.size > 200) {
      const first = playedRunSoundKeys.values().next().value;
      if (first) playedRunSoundKeys.delete(first);
    }
  }

  playAudioCue(type, force);
}
