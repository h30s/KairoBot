import { getRedis } from "@kairobot/db";

export interface DaytonaDesktopSessionInfo {
  sandboxId: string;
  vncUrl?: string;
  liveDebuggerFullscreenUrl?: string;
  liveViewUrl?: string;
}

export async function getActiveDesktopSessionInfo(
  contextKey: string,
): Promise<DaytonaDesktopSessionInfo | null> {
  const redis = getRedis();
  if (redis) {
    try {
      const data = await redis.get<string>(`desktop:session:${contextKey}`);
      if (data) {
        return typeof data === "string"
          ? JSON.parse(data)
          : (data as DaytonaDesktopSessionInfo);
      }
    } catch {}
  }
  return null;
}

export async function setActiveDesktopSessionInfo(
  contextKey: string,
  info: DaytonaDesktopSessionInfo,
): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis
      .set(`desktop:session:${contextKey}`, JSON.stringify(info), { ex: 3600 })
      .catch(() => {});
  }
}

export async function clearActiveDesktopSessionInfo(
  contextKey: string,
): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.del(`desktop:session:${contextKey}`).catch(() => {});
  }
}
