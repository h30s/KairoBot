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

