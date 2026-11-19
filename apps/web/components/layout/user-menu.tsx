"use client"

import { Blobatar } from "@kairobot/ui/components/ui/blobatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@kairobot/ui/components/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@kairobot/ui/components/sidebar"
import { useTheme } from "next-themes"
import * as React from "react"
import {
  Check,
  ChevronDown,
  Devices,
  Logout,
  Moon3,
  Plug2,
  Setting,
  Sun2,
  TimeFwd,
} from "reicon-react"
import { AllSchedulesDialog } from "@/modules/schedules/components/all-schedules-dialog"
import { SettingsSheet } from "./settings-sheet"

interface UserMenuProps {
  name: string
  email?: string
  initials: string
  onSettings?: () => void
  onConnections?: () => void
  onSignOut: () => void
}

export function UserMenu({
  name,
  email,
  initials,
  onSettings,
  onConnections,
  onSignOut,
}: UserMenuProps) {
  const { isMobile } = useSidebar()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const [schedulesOpen, setSchedulesOpen] = React.useState(false)

  const handleSettingsClick = () => {
    if (onSettings) {
      onSettings()
    } else {
      setSettingsOpen(true)
    }
  }

  return (
    <SidebarMenu className="min-w-0 flex-1 gap-1 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-2">
      <SidebarMenuItem>
        <SidebarMenuButton onClick={() => setSchedulesOpen(true)}>
          <TimeFwd />
          Schedules
        </SidebarMenuButton>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                className="h-9 w-full group-data-[collapsible=icon]:rounded-full"
                size="lg"
              />
            }
          >
            <Blobatar
              className="size-6! rounded-[7px]! group-data-[collapsible=icon]:size-8!"
              name={name}
            />

