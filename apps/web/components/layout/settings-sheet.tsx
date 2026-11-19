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

            <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-app">
              <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-7 pt-6 pb-4">
                <div className="min-w-0">
                  <DialogTitle className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-ink">
                    {active.label}
                  </DialogTitle>
                  <DialogDescription className="mt-1 max-w-prose text-[13px] leading-[18px] text-ink-tertiary">
                    {active.description}
                  </DialogDescription>
                </div>

                <DialogClose
                  render={
                    <button
                      type="button"
                      aria-label="Close settings"
                      className="grid size-8 shrink-0 place-items-center rounded-full text-ink-tertiary transition-colors hover:bg-ink/[0.08] hover:text-ink"
                    />
                  }
                >
                  <IconX className="size-4" />
                </DialogClose>
              </header>

              <div className={`${SCROLL_CLASS} min-h-0 flex-1`}>
                <TabsContent value="general" className={CONTENT_CLASS}>
                  <GeneralTab />
                </TabsContent>

                <TabsContent value="setup" className={CONTENT_CLASS}>
                  <SetupGuideTab
                    onOpenApiKeys={() => setActiveTab("keys")}
                    onOpenConnections={() => setActiveTab("connections")}
                  />
                </TabsContent>

                <TabsContent value="appearance" className={CONTENT_CLASS}>
                  <AppearanceTab />
                </TabsContent>

                <TabsContent value="connections" className={CONTENT_CLASS}>
                  <ConnectionsTab />
                </TabsContent>

                <TabsContent value="account" className={CONTENT_CLASS}>
                  <AccountTab onClose={close} />
                </TabsContent>

                <TabsContent value="keys" className={CONTENT_CLASS}>
                  <ApiKeysTab />
                </TabsContent>

                <TabsContent value="security" className={CONTENT_CLASS}>
                  <SecurityTab />
                </TabsContent>

                <TabsContent value="sessions" className={CONTENT_CLASS}>
                  <SessionsTab />
                </TabsContent>
              </div>
            </div>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
