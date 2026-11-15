"use client"

import { Button } from "@kairobot/ui/components/button"
import { Kbd } from "@kairobot/ui/components/kbd"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@kairobot/ui/components/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@kairobot/ui/components/tooltip"
import { useShortcutLabel } from "@kairobot/ui/hooks/use-hotkey"
import { Plus, Search2, SidebarRight2 } from "reicon-react"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@kairobot/ui/hooks/use-mobile"

interface BrandRowProps {
  onOpenCreate: () => void
  onOpenSearch?: () => void
  rowClass: string
}

export function BrandRow({
  onOpenCreate,
  onOpenSearch,
  rowClass,
}: BrandRowProps) {
  const { state, toggleSidebar } = useSidebar()
  const isMobile = useIsMobile()
  const collapsed = state === "collapsed"
  const shortcut = useShortcutLabel("mod+shift+a")

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {!isMobile && collapsed ? (
          <div className="flex flex-col gap-2">
            <SidebarMenuButton
              tooltip={`⌘B Expand sidebar`}
              onClick={toggleSidebar}
              className={cn(rowClass, "p-0")}
            >
              <SidebarRight2 />
            </SidebarMenuButton>
            <SidebarMenuButton
              tooltip="Search & jump to..."
              onClick={onOpenSearch}
              className={cn(rowClass, "p-0")}
            >
              <Search2 />
            </SidebarMenuButton>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <SidebarTrigger
              size="icon-sm"
              className="size-7 shrink-0 rounded-lg p-0 text-sidebar-accent-foreground/50"
            />
            <span className="min-w-0 flex-1 truncate text-sm font-medium tracking-tight">
              KairoBot
            </span>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={onOpenCreate}
                    aria-label="New agent"
                    className="size-7 shrink-0 rounded-lg text-sidebar-accent-foreground/60 hover:text-sidebar-accent-foreground"
                  >
                    <Plus />
                  </Button>
                }
              />
              <TooltipContent side="right" className="flex items-center gap-2">
                New agent
                <Kbd>{shortcut}</Kbd>
              </TooltipContent>
            </Tooltip>
          </div>
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
