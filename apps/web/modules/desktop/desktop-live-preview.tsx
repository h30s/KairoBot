"use client"

import { Button } from "@kairobot/ui/components/button"
import { Spinner } from "@kairobot/ui/components/spinner"
import {
  IconExternalLink,
  IconMaximize,
  IconMinimize,
  IconRefresh,
  IconX,
} from "@tabler/icons-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import { Check, Display, Hand, Handshake } from "reicon-react"

export interface HitlPromptData {
  instruction: string
  runId: string
  contextKey?: string
}

interface DesktopLivePreviewProps {
  agentName?: string
  liveViewUrl: string | null
  currentUrl?: string | null
  title?: string | null
  isOpen: boolean
  onClose: () => void
  hitlPrompt?: HitlPromptData | null
  onHitlResponse?: (runId: string, action: "completed" | "skipped") => void
  isSubmittingHitl?: boolean
  className?: string
}

export function DesktopLivePreview({
  agentName,
  liveViewUrl,
  currentUrl,
  title,
  isOpen,
  onClose,
  hitlPrompt,
  onHitlResponse,
  isSubmittingHitl = false,
  className,
}: DesktopLivePreviewProps) {
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  const [iframeKey, setIframeKey] = React.useState(0)
  const [isLoading, setIsLoading] = React.useState(true)
  const prevLiveViewUrlRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (liveViewUrl && liveViewUrl !== prevLiveViewUrlRef.current) {
      prevLiveViewUrlRef.current = liveViewUrl
      setIsLoading(true)
    }
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1500)
    return () => clearTimeout(timer)
  }, [liveViewUrl, iframeKey])

  const iframeSrc = React.useMemo(() => {
    if (!liveViewUrl) return ""
    try {
      const url = new URL(liveViewUrl)
      if (!url.pathname.includes("vnc.html")) {
        url.pathname = url.pathname.replace(/\/$/, "") + "/vnc.html"
      }
      url.searchParams.set("autoconnect", "true")
      url.searchParams.set("resize", "scale")
      url.searchParams.set("reconnect", "true")
      url.searchParams.set("reconnect_delay", "1000")
      return url.toString()
    } catch {
      const base = liveViewUrl.replace(/\/$/, "")
      return base.includes("vnc.html")
        ? `${base}?autoconnect=true&resize=scale&reconnect=true&reconnect_delay=1000`
        : `${base}/vnc.html?autoconnect=true&resize=scale&reconnect=true&reconnect_delay=1000`
    }
  }, [liveViewUrl])

  const reloadIframe = () => {
    setIsLoading(true)
    setIframeKey((prev) => prev + 1)
  }

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col bg-background transition-all duration-200 ease-in-out",
        isFullscreen &&
          "fixed inset-0 z-50 h-screen w-screen border-0 bg-background/95 p-3 backdrop-blur-md",
        className
      )}
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/80 bg-muted/30 px-3 py-1.5 pl-4 select-none">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex shrink-0 items-center gap-2">
            <Display className="size-3" />
            <span className="text-[11px] font-medium tracking-wide capitalize">
              {agentName}&apos;s Desktop View
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={reloadIframe}
            title="Reload live view"
            aria-label="Reload preview"
            className="rounded-full text-muted-foreground hover:text-foreground"
          >
            <IconRefresh className="size-3.5" />
          </Button>

