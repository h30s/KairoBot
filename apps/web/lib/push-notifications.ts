import { getClient } from "@/lib/api";

export function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function waitForSwActivation(
  reg: ServiceWorkerRegistration,
): Promise<ServiceWorker> {
  if (reg.active) return reg.active;

  const pending = reg.installing || reg.waiting;
  if (!pending) {
    const readyReg = await navigator.serviceWorker.ready;
    if (readyReg.active) return readyReg.active;
    throw new Error("Service worker failed to activate.");
  }

  return new Promise<ServiceWorker>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Service worker activation timed out."));
    }, 10_000);

    pending.addEventListener("statechange", () => {
      if (pending.state === "activated") {
        clearTimeout(timeout);
        resolve(pending);
      } else if (pending.state === "redundant") {
        clearTimeout(timeout);
        reject(new Error("Service worker became redundant."));
      }
    });
  });
}

export async function subscribeWithRetry(
  reg: ServiceWorkerRegistration,
  applicationServerKey: Uint8Array,
  maxAttempts = 3,
): Promise<PushSubscription> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey as BufferSource,
      });
    } catch (err: any) {
      lastError = err;
      const isTransient =
        err?.name === "AbortError" ||
        err?.message?.toLowerCase().includes("push service error");
      if (!isTransient || attempt === maxAttempts) break;
      await new Promise((r) => setTimeout(r, attempt * 1000));
    }
  }
  throw lastError;
}

export async function savePushSubscription(sub: PushSubscription) {
  const subJson = sub.toJSON();
  if (!sub.endpoint || !subJson.keys?.p256dh || !subJson.keys?.auth) {
    throw new Error("Invalid push subscription received from browser.");
  }

  const client = getClient();
  const res = await client.api.notifications.subscribe.$post({
    json: {
      endpoint: sub.endpoint,
      keys: {
        p256dh: subJson.keys.p256dh,
        auth: subJson.keys.auth,
      },
      userAgent: navigator.userAgent,
    },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(
      (data as any)?.error || "Failed to save push subscription on server.",
    );
  }
}

export async function syncSubscriptionToBackend(sub: PushSubscription) {
  try {
    await savePushSubscription(sub);
  } catch {}
}

export function formatPushError(err: Error): string {
  if (err.name === "AbortError" || err.message.includes("push service error")) {
    return "Browser push service error. If you are on Chrome/Brave on macOS, ensure OS Notifications are enabled in System Settings > Notifications, then fully quit and reopen the browser.";
  }
  return err.message;
}
