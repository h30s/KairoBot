"use client"

import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { Button } from "@kairobot/ui/components/button"
import { cn } from "cn"
import * as React from "react"
import { ChevronLeft, X as XIcon } from "reicon-react"
import { SheetResizeHandle } from "@kairobot/ui/components/sheet-resize-handle"

const SHEET_HISTORY_KEY = "__sheetOpen"

type HistoryEntry = { id: string; close: () => void }

const historyStack: HistoryEntry[] = []
let skipPops = 0
let listening = false

function handlePopState() {
  if (skipPops > 0) {
    skipPops--
    return
  }
  historyStack.pop()?.close()
}

function acquireHistoryEntry(id: string, close: () => void) {
  if (!listening) {
    window.addEventListener("popstate", handlePopState)
    listening = true
  }
  historyStack.push({ id, close })
  window.history.pushState(
    { ...window.history.state, [SHEET_HISTORY_KEY]: id },
    ""
  )
}

function releaseHistoryEntry(id: string) {
  const index = historyStack.findIndex((entry) => entry.id === id)
  if (index === -1) return

  const wasTop = index === historyStack.length - 1
  historyStack.splice(index, 1)

  if (wasTop && window.history.state?.[SHEET_HISTORY_KEY] === id) {
    skipPops++
    window.history.back()
  }
}

function useCloseOnBack(open: boolean, enabled: boolean, close: () => void) {
  const id = React.useId()
  const closeRef = React.useRef(close)

  React.useEffect(() => {
    closeRef.current = close
  })

  React.useEffect(() => {
    if (!enabled || !open) return
    acquireHistoryEntry(id, () => closeRef.current())
    return () => releaseHistoryEntry(id)
  }, [enabled, open, id])
}

type SheetVariant = "floating" | "sidebar"
type SheetSide = "top" | "right" | "bottom" | "left"

const DESKTOP_QUERY = "(min-width: 48rem)"

function subscribeDesktop(callback: () => void) {
  const mql = window.matchMedia(DESKTOP_QUERY)
  mql.addEventListener("change", callback)
  return () => mql.removeEventListener("change", callback)
}

function useIsDesktop() {
  return React.useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false
  )
}

const SheetContext = React.createContext<{
  variant: SheetVariant
  open: boolean
}>({
  variant: "floating",
  open: false,
})

const SheetProviderContext = React.createContext<{
  setSidebarSide: (side: "left" | "right" | null) => void
  sidebarWidth: string
  setSidebarWidth: (width: string) => void
} | null>(null)

const SheetWidthContext = React.createContext("20rem")

function SheetProvider({
  width = "20rem",
  className,
  style,
  ...props
}: React.ComponentProps<"div"> & { width?: string }) {
  const [side, setSide] = React.useState<"left" | "right" | null>(null)
  const [sidebarWidth, setSidebarWidth] = React.useState(width)

  React.useEffect(() => {
    setSidebarWidth(width)
  }, [width])

  const value = React.useMemo(
    () => ({
      setSidebarSide: setSide,
      sidebarWidth,
      setSidebarWidth,
    }),
    [sidebarWidth]
  )

  return (
    <SheetProviderContext.Provider value={value}>
      <SheetWidthContext.Provider value={sidebarWidth}>
        <div
          data-slot="sheet-provider"
          data-sidebar-side={side ?? undefined}
          style={
            {
              "--sheet-width": sidebarWidth,
              ...style,
            } as React.CSSProperties
          }
          className={cn(
            "transition-[padding] duration-100 ease-[cubic-bezier(0.32,0.72,0,1)] md:data-[sidebar-side=left]:pl-[calc(var(--sheet-width)+1.5rem)] md:data-[sidebar-side=right]:pr-[calc(var(--sheet-width)+0.7rem)]",
            className
          )}
          {...props}
        />
      </SheetWidthContext.Provider>
    </SheetProviderContext.Provider>
  )
}

type SheetRootProps = SheetPrimitive.Root.Props & {
  variant?: SheetVariant
  closeOnBack?: boolean
}

function Sheet({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  variant: variantProp = "floating",
  closeOnBack,
  ...props
}: SheetRootProps) {
  const isDesktop = useIsDesktop()
  const variant: SheetVariant =
    variantProp === "sidebar" && isDesktop ? "sidebar" : "floating"

  const [openState, setOpenState] = React.useState(defaultOpen)
  const isControlled = openProp !== undefined
  const open = isControlled ? openProp : openState

  const handleOpenChange = React.useCallback<
    NonNullable<SheetPrimitive.Root.Props["onOpenChange"]>
  >(
    (next, eventDetails) => {
      if (!isControlled) setOpenState(next)
      onOpenChange?.(next, eventDetails)
    },
    [isControlled, onOpenChange]
  )

  useCloseOnBack(open, closeOnBack ?? variant === "floating", () => {
    if (!isControlled) setOpenState(false)
    onOpenChange?.(
      false,
      undefined as unknown as Parameters<
        NonNullable<SheetPrimitive.Root.Props["onOpenChange"]>
      >[1]
    )
  })

