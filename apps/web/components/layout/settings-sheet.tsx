"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@kairobot/ui/components/dialog";
import { Tabs, TabsContent } from "@kairobot/ui/components/tabs";
import * as React from "react";
import { X as IconX } from "reicon-react";
import { AccountTab } from "./settings/account-tab";
import { ApiKeysTab } from "./settings/api-keys-tab";
import { AppearanceTab } from "./settings/appearance-tab";
import { ConnectionsTab } from "./settings/connections-tab";
import { GeneralTab } from "./settings/general-tab";
import { SecurityTab } from "./settings/security-tab";
import { SessionsTab } from "./settings/sessions-tab";
import { SetupGuideTab } from "./settings/setup-guide-tab";
import { SCROLL_CLASS } from "./settings/settings-shared";
import type { SettingsTab } from "./settings/settings-tab-items";
import { getNavItem } from "./settings/settings-tab-items";
import { SettingsTabNav } from "./settings/settings-tab-nav";

export type {
  ConfiguredKeyInfo,
  ProviderKeyMeta,
  SupportedLlmProvider,
} from "./settings/api-keys-tab";
export { LLM_PROVIDERS } from "./settings/api-keys-tab";
export type { SettingsTab } from "./settings/settings-tab-items";

export interface SettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTab?: SettingsTab;
}

const CONTENT_CLASS = "space-y-6 px-7 py-6 outline-none";

export function SettingsSheet({
  open,
  onOpenChange,
  initialTab = "general",
}: SettingsSheetProps) {
  const [activeTab, setActiveTab] = React.useState<SettingsTab>(initialTab);
  const close = React.useCallback(() => onOpenChange(false), [onOpenChange]);
  const active = getNavItem(activeTab);

  React.useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex! h-[min(640px,calc(100dvh-48px))] w-[min(880px,calc(100vw-32px))] max-w-none! flex-col gap-0 overflow-hidden rounded-[28px]! bg-app p-0 shadow-[var(--shadow-2xl)] ring-1 ring-white/10 sm:max-w-[880px]"
      >
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as SettingsTab)}
          className="flex min-h-0 flex-1 flex-col gap-0"
        >
          <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
            <SettingsTabNav
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              isOpen={open}
            />

