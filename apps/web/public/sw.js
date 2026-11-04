self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload = {
    title: "KairoBot Alert",
    body: "Your agent has an update.",
    url: "/",
    icon: "/icon-192.png",
    badge: "/favicon-32x32.png",
    tag: "kairobot-notification",
  };

  try {
    const data = event.data.json();
    payload = { ...payload, ...data };
  } catch {
    payload.body = event.data.text();
  }

  const notificationOptions = {
    body: payload.body,
    icon: payload.icon || "/icon-192.png",
    badge: payload.badge || "/favicon-32x32.png",
    tag: payload.tag || "kairobot-notification",
    data: {
      url: payload.url || "/",
    },
    requireInteraction: true,
    vibrate: [200, 100, 200],
    renotify: true,
  };

  event.waitUntil(
    self.registration.showNotification(payload.title, notificationOptions),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || "/";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          if ("navigate" in client) {
            client.navigate(targetUrl);
          }
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    }),
  );
});
