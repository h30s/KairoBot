import type * as React from "react";
import {
  Devices as IconDevices,
  Key as IconKey,
  Palette as IconPalette,
  Plug2 as IconPlug,
  Settings as IconSettings,
  Shield as IconShield,
  Sparkle as IconSparkle,
  User as IconUser,
} from "reicon-react";

export type SettingsTab =
  | "general"
  | "setup"
  | "appearance"
  | "connections"
  | "account"
  | "keys"
  | "security"
  | "sessions";

export interface SettingsNavItem {
  id: SettingsTab;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface SettingsNavGroup {
  label: string;
  items: SettingsNavItem[];
}

const GENERAL_ITEM: SettingsNavItem = {
  id: "general",
  label: "General",
  description: "How the workspace behaves while you work.",
  icon: IconSettings,
};

export const NAV_GROUPS: SettingsNavGroup[] = [
  {
    label: "Workspace",
    items: [
      GENERAL_ITEM,
      {
        id: "setup",
        label: "Setup guide",
        description: "Connect your own AI, Daytona, and Composio keys.",
        icon: IconSparkle,
      },
      {
        id: "appearance",
        label: "Appearance",
        description: "Pick the theme that fits your screen.",
        icon: IconPalette,
      },
      {
        id: "connections",
        label: "Connections",
        description: "Let agents act in the apps you already use.",
        icon: IconPlug,
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        id: "account",
        label: "Profile",
        description: "Your name and the email you sign in with.",
        icon: IconUser,
      },
      {
        id: "keys",
        label: "API keys",
        description:
          "Use any provider or custom OpenAI-compatible endpoint. Each config is verified live before saving and keys are encrypted.",
        icon: IconKey,
      },
      {
        id: "security",
        label: "Password",
        description: "Change your password and sign out other browsers.",
        icon: IconShield,
      },
      {
        id: "sessions",
        label: "Devices",
        description: "Every browser that is signed in to your account.",
        icon: IconDevices,
      },
    ],
  },
];

export const NAV_ITEMS: SettingsNavItem[] = NAV_GROUPS.flatMap(
  (group) => group.items,
);

export function getNavItem(id: SettingsTab): SettingsNavItem {
  return NAV_ITEMS.find((item) => item.id === id) ?? GENERAL_ITEM;
}
