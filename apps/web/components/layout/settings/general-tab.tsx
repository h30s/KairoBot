"use client";

import { Button } from "@kairobot/ui/components/button";
import { Spinner } from "@kairobot/ui/components/spinner";
import { Switch } from "@kairobot/ui/components/switch";
import { usePushNotifications } from "@/hooks/use-push-notifications";
import { playAudioCue } from "@/lib/audio-cues";
import {
  GroupLabel,
  Panel,
  SettingRow,
  StatusMessage,
  useStoredBoolean,
} from "./settings-shared";

function PushNotificationSetting() {
  const {
    isSupported,
    permission,
    isSubscribed,
    isLoading,
    error,
    subscribe,
    unsubscribe,
    sendTestNotification,
    isTesting,
  } = usePushNotifications();

  const handleToggle = async (checked: boolean) => {
    if (checked) {
      await subscribe();
    } else {
      await unsubscribe();
    }
  };

  return (
    <Panel>
      <SettingRow
        title="Push notifications"
        description={
          !isSupported
            ? "This browser does not support push alerts."
            : permission === "denied"
              ? "Alerts are blocked in your browser settings. Allow them to turn this on."
              : isSubscribed
                ? "You'll hear from us when a scheduled run finishes while you're away."
                : "Get a nudge when a scheduled run finishes while this tab is closed."
        }
      >
        <div className="flex items-center gap-2">
          {isLoading ? (
            <Spinner className="size-4" />
          ) : (
            <Switch
              disabled={!isSupported || permission === "denied" || isLoading}
              checked={isSubscribed}
              onCheckedChange={handleToggle}
            />
          )}
        </div>
      </SettingRow>

      {isSubscribed && (
        <SettingRow
          title="Send a test alert"
          description="Check that alerts reach this device, lock screen included."
        >
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={isTesting}
            onClick={() => sendTestNotification()}
          >
            {isTesting && <Spinner className="size-3" />}
            Send test
          </Button>
        </SettingRow>
      )}

      {error && (
        <div className="p-3">
          <StatusMessage type="error">{error}</StatusMessage>
        </div>
      )}
    </Panel>
  );
}

