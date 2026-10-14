import type { Sandbox } from "@daytona/sdk/v2";
import { getRedis } from "@kairobot/db";
import { getEffectiveDaytonaConfig } from "../routes/api-keys/tool-keys.js";
import { getDaytonaClient } from "./client.js";

export * from "./session.js";

export interface CreateAgentSandboxResult {
  sandboxId: string | null;
  error?: string;
}

interface ResolvedLinuxImage {
  imageId: string;
  region?: string;
}

const cachedDefaultImages = new Map<string, ResolvedLinuxImage>();

const START_NOVNC_COMMAND = `sh -c '
if [ ! -f /usr/share/novnc/vnc.html ]; then
  if command -v apt-get >/dev/null 2>&1; then
    DEBIAN_FRONTEND=noninteractive apt-get update -qq >/dev/null 2>&1 || true
    DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends novnc websockify >/dev/null 2>&1 || true
  fi
fi
if [ -f /usr/share/novnc/vnc.html ] && ! ss -tln 2>/dev/null | grep -q ":6080 " && ! netstat -tln 2>/dev/null | grep -q ":6080 "; then
  nohup websockify --web=/usr/share/novnc 6080 127.0.0.1:5900 >/tmp/novnc.log 2>&1 </dev/null &
fi
for i in 1 2 3 4 5 6 7 8 9 10; do
  if (command -v curl >/dev/null 2>&1 && curl -sf http://127.0.0.1:6080/vnc.html >/dev/null) || (ss -tln 2>/dev/null | grep -q ":6080 "); then
    echo "NOVNC_READY"
    exit 0
  fi
  sleep 0.5
done
echo "NOVNC_NOT_READY"
'`;

async function resolveDefaultLinuxImage(
  daytona: NonNullable<ReturnType<typeof getDaytonaClient>>,
  options?: { image?: string | null; region?: string | null },
): Promise<ResolvedLinuxImage> {
  const envImage = options?.image?.trim() || process.env.DAYTONA_IMAGE?.trim();
  const envRegion = options?.region?.trim() || process.env.DAYTONA_TARGET?.trim();
  if (envImage) {
    return { imageId: envImage, region: envRegion || undefined };
  }

  const cacheKey = envRegion || "__default__";
  const cached = cachedDefaultImages.get(cacheKey);
  if (cached) {
    return cached;
  }

  const list = await daytona.images.list({ platform: "true", limit: 100 });
  const linuxImages = list.items.filter(
    (img) => img.sandboxClass === "linux" && img.status === "ready",
  );

  const preferred =
    (envRegion
      ? linuxImages.find((img) => img.default && img.region === envRegion) ||
        linuxImages.find((img) => img.region === envRegion)
      : undefined) ||
    linuxImages.find((img) => img.default && img.region === "us-east-ash-1") ||
    linuxImages.find((img) => img.default) ||
    linuxImages[0];

  if (!preferred) {
    throw new Error(
      "No ready Linux platform image found in Daytona. Set DAYTONA_IMAGE in your environment.",
    );
  }

  const resolved: ResolvedLinuxImage = {
    imageId: preferred.id,
    region: envRegion || preferred.region || undefined,
  };
  cachedDefaultImages.set(cacheKey, resolved);
  return resolved;
}

async function ensureSandboxRunning(sandbox: Sandbox): Promise<void> {
  const state = (sandbox.state || "").toLowerCase();
  if (state === "paused") {
    console.log(`Sandbox ${sandbox.id} is paused. Resuming...`);
    await sandbox.resume().catch((err) => {
      console.warn(`Failed to resume sandbox ${sandbox.id}:`, err);
    });
  } else if (state === "stopped" || state === "archived") {
    console.log(`Sandbox ${sandbox.id} is '${state}'. Starting...`);
    await sandbox.start().catch((err) => {
      console.warn(`Failed to start sandbox ${sandbox.id}:`, err);
    });
  }
}

export async function createAgentSandboxResult(
  agentName: string,
  userId?: string,
): Promise<CreateAgentSandboxResult> {
  const cfg = await getEffectiveDaytonaConfig(userId);
  const daytona = getDaytonaClient(cfg.apiKey);
  if (!daytona) {
    console.warn("No Daytona API key configured, skipping sandbox creation");
    return {
      sandboxId: null,
      error:
        "Daytona API key is not configured. Open Settings → Setup guide to add your free Daytona key.",
    };
  }

  try {
    const { imageId, region } = await resolveDefaultLinuxImage(daytona, {
      image: cfg.image,
      region: cfg.region,
    });
    const sanitizedName = `agent-${agentName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .slice(0, 20)}-${Date.now().toString(36)}`;

    const sandbox = await daytona.create(imageId, {
      name: sanitizedName,
      ...(region ? { region } : {}),
      persistent: true,
      env: { VNC_RESOLUTION: "1280x720" },
    });

    const redis = getRedis();
    if (redis) {
      await redis
        .set(
          `daytona:sandbox:${sandbox.id}`,
          JSON.stringify({
            id: sandbox.id,
            name: sandbox.name,
            region: sandbox.region,
            createdAt: Date.now(),
          }),
          { ex: 86400 * 7 },
        )
        .catch(() => {});
    }

    return { sandboxId: sandbox.id };
  } catch (err) {
    console.error("Failed to create Daytona sandbox for agent:", err);
    const message =
      err instanceof Error ? err.message : "Failed to create Daytona sandbox.";
    return { sandboxId: null, error: message };
  }
}

export async function createAgentSandbox(
  agentName: string,
  userId?: string,
): Promise<string | null> {
  const result = await createAgentSandboxResult(agentName, userId);
  return result.sandboxId;
}

export async function deleteAgentSandbox(
  sandboxId: string,
  userId?: string,
): Promise<void> {
  const cfg = await getEffectiveDaytonaConfig(userId);
  const daytona = getDaytonaClient(cfg.apiKey);
  if (!daytona || !sandboxId) return;

  const redis = getRedis();
  if (redis) {
    await redis.del(`daytona:sandbox:${sandboxId}`).catch(() => {});
  }

  try {
    await daytona.delete(sandboxId);
  } catch (err) {
    console.warn(`Failed to delete Daytona sandbox ${sandboxId}:`, err);
  }
}

export async function getAgentSandbox(
  sandboxId: string,
  userId?: string,
): Promise<Sandbox | null> {
  if (!sandboxId) return null;

  const cfg = await getEffectiveDaytonaConfig(userId);
  const daytona = getDaytonaClient(cfg.apiKey);
  if (!daytona) return null;

  try {
    const sandbox = await daytona.get(sandboxId);
    if (!sandbox) return null;

    await ensureSandboxRunning(sandbox);
    return sandbox;
  } catch (err) {
    console.error(`Failed to retrieve Daytona sandbox ${sandboxId}:`, err);
    return null;
  }
}

export async function ensureDesktopLiveView(
  sandbox: Sandbox,
): Promise<string | null> {
  const redis = getRedis();
  const cacheKey = `daytona:preview:${sandbox.id}`;

  if (redis) {
    try {
      const cachedUrl = await redis.get<string>(cacheKey);
      if (cachedUrl) {
        return cachedUrl;
      }
    } catch {}
  }

  try {
    await ensureSandboxRunning(sandbox);

    await sandbox.computerUse
      .start({ resolution: { width: 1280, height: 720 } })
      .catch(() => {});

    await sandbox.process
      .run(START_NOVNC_COMMAND, { timeoutSeconds: 120 })
      .catch(() => {});

    const preview = await sandbox.ports.signedPreviewLink(6080, {
      expiresInSeconds: 3600,
    });
    const baseUrl = preview.url.replace(/\/$/, "");
    const url = `${baseUrl}/vnc.html?autoconnect=true&resize=scale`;

    if (redis && url) {
      await redis.set(cacheKey, url, { ex: 3000 }).catch(() => {});
    }

    return url;
  } catch (err) {
    console.warn("Failed to get signed preview URL for sandbox desktop:", err);
    return null;
  }
}
