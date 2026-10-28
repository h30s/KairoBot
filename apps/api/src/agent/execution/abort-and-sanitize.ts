const activeRunAbortControllers = new Map<string, AbortController>();

export function registerRunAbortController(
  runId: string,
  controller: AbortController,
) {
  activeRunAbortControllers.set(runId, controller);
}

export function removeRunAbortController(runId: string) {
  activeRunAbortControllers.delete(runId);
}

export function abortActiveRun(runId: string, reason?: string) {
  const controller = activeRunAbortControllers.get(runId);
  if (controller) {
    controller.abort(reason ? new Error(reason) : undefined);
    activeRunAbortControllers.delete(runId);
  }
}

export function sanitizeErrorMessage(error: unknown): string {
  if (!error) return "Unknown error during execution";
  let sanitized = error instanceof Error ? error.message : String(error);

  const sensitiveEnvKeys = [
    "DATABASE_URL",
    "BETTER_AUTH_SECRET",
    "COMPOSIO_API_KEY",
    "DAYTONA_API_KEY",
    "FOUNDRY_API_KEY",
    "OPENAI_API_KEY",
    "ANTHROPIC_API_KEY",
    "GEMINI_API_KEY",
    "GOOGLE_GENERATIVE_AI_API_KEY",
    "OPENROUTER_API_KEY",
    "DEEPSEEK_API_KEY",
    "GROQ_API_KEY",
    "XAI_API_KEY",
    "TRIGGER_SECRET_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "UPSTASH_REDIS_REST_TOKEN",
    "VAPID_PRIVATE_KEY",
  ];
  for (const key of sensitiveEnvKeys) {
    const val = process.env[key];
    if (val && val.length >= 8) {
      sanitized = sanitized.split(val).join(`[REDACTED_${key}]`);
    }
  }

  return sanitized
    .replace(/AIzaSy[a-zA-Z0-9_-]{20,}/g, "[REDACTED_GEMINI_KEY]")
    .replace(/tr_(dev|prod)_[a-zA-Z0-9_-]{16,}/g, "[REDACTED_TRIGGER_KEY]")
    .replace(/\bdtn_[a-zA-Z0-9_-]{12,}/g, "[REDACTED_DAYTONA_KEY]")
    .replace(/\bak_[a-zA-Z0-9_-]{12,}/g, "[REDACTED_COMPOSIO_KEY]")
    .replace(/\bsk-[a-zA-Z0-9_-]{16,}/g, "[REDACTED_API_KEY]")
    .replace(/Bearer\s+[a-zA-Z0-9_.-]+/gi, "Bearer [REDACTED_TOKEN]")
    .replace(
      /postgres(ql)?:\/\/[^:]+:([^@]+)@/gi,
      "postgresql://[REDACTED_USER]:[REDACTED_PASSWORD]@",
    )
    .replace(
      /(api[_-]?key|x-api-key|token|secret|password)\s*[:=]\s*['"]?[A-Za-z0-9._+/=-]{8,}['"]?/gi,
      "$1=[REDACTED]",
    );
}

export async function fetchImagePart(imgUrl: string) {
  try {
    const res = await fetch(imgUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = await res.arrayBuffer();
    const mimeType = res.headers.get("content-type") || "image/png";
    return {
      type: "image" as const,
      image: new Uint8Array(buf),
      mimeType,
    };
  } catch {
    return { type: "image" as const, image: new URL(imgUrl) };
  }
}
