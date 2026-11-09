"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { getClient } from "@/lib/api";
import {
  formatPushError,
  savePushSubscription,
  subscribeWithRetry,
  syncSubscriptionToBackend,
  urlBase64ToUint8Array,
  waitForSwActivation,
} from "@/lib/push-notifications";

export function usePushNotifications() {
  const queryClient = useQueryClient();
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkExistingSubscription = useCallback(async () => {
    try {
      if (!("serviceWorker" in navigator)) return;
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      setIsSubscribed(!!sub);

      if (sub) {
        void syncSubscriptionToBackend(sub);
      }
    } catch (err) {
      console.warn("Failed to check push subscription:", err);
    }
  }, []);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window
    ) {
      setIsSupported(true);
      setPermission(Notification.permission);
      void checkExistingSubscription();
    }
  }, [checkExistingSubscription]);

  const { data: vapidData } = useQuery({
    queryKey: ["notifications", "public-key"],
    queryFn: async () => {
      const client = getClient();
      const res = await client.api.notifications["public-key"].$get();
      if (!res.ok) throw new Error("Failed to fetch VAPID key");
      return res.json();
    },
    staleTime: 1000 * 60 * 60,
  });

  const handleMutationError = (label: string) => (err: Error) => {
    console.error(`[${label}]`, err);
    setError(formatPushError(err));
    setIsLoading(false);
  };

  const handleMutationSuccess = () => {
    setIsLoading(false);
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      setError(null);
      setIsLoading(true);

      if (!isSupported) {
        throw new Error("Push notifications are not supported in this browser.");
      }

      const vapidKey =
        vapidData?.publicKey || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        throw new Error(
          "VAPID public key is not configured on the server. Please check your .env settings.",
        );
      }

      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm !== "granted") {
        throw new Error("Notification permission was denied.");
      }

      const reg = await navigator.serviceWorker.register("/sw.js");
      await waitForSwActivation(reg);

      const existingSub = await reg.pushManager.getSubscription();
      if (existingSub) {
        const existingJson = existingSub.toJSON();
        if (
          existingSub.endpoint &&
          existingJson.keys?.p256dh &&
          existingJson.keys?.auth
        ) {
          await savePushSubscription(existingSub);
          setIsSubscribed(true);
          return true;
        }
        try {
          await existingSub.unsubscribe();
        } catch {}
      }

      const sub = await subscribeWithRetry(reg, urlBase64ToUint8Array(vapidKey));
      await savePushSubscription(sub);
      setIsSubscribed(true);
      return true;
    },
    onError: handleMutationError("Push Subscribe"),
    onSuccess: handleMutationSuccess,
  });

  const unsubscribeMutation = useMutation({
    mutationFn: async () => {
      setError(null);
      setIsLoading(true);

      if (!("serviceWorker" in navigator)) return false;
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();

      if (sub) {
        const endpoint = sub.endpoint;
        await sub.unsubscribe();
        const client = getClient();
        await client.api.notifications.unsubscribe.$post({
          json: { endpoint },
        });
      }

      setIsSubscribed(false);
      return true;
    },
    onError: handleMutationError("Push Unsubscribe"),
    onSuccess: handleMutationSuccess,
  });

  const sendTestNotification = useMutation({
    mutationFn: async () => {
      const client = getClient();
      const res = await client.api.notifications.test.$post();
      if (!res.ok) throw new Error("Failed to send test notification");
      return res.json();
    },
  });

  return {
    isSupported,
    permission,
    isSubscribed,
    isLoading:
      isLoading || subscribeMutation.isPending || unsubscribeMutation.isPending,
    error,
    subscribe: subscribeMutation.mutateAsync,
    unsubscribe: unsubscribeMutation.mutateAsync,
    sendTestNotification: sendTestNotification.mutateAsync,
    isTesting: sendTestNotification.isPending,
  };
}
