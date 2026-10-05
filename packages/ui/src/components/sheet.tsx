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

  const ctx = React.useMemo(() => ({ variant, open }), [variant, open])

  return (
    <SheetContext.Provider value={ctx}>
      <SheetPrimitive.Root
        data-slot="sheet"
        modal={variant === "floating"}
        disablePointerDismissal={variant === "sidebar"}
        open={open}
        onOpenChange={handleOpenChange}
        {...props}
      />
    </SheetContext.Provider>
  )
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-[2px]",
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  alwaysDark = false,
  resizable = true,
  minWidth,
  maxWidth,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: SheetSide
  showCloseButton?: boolean
  alwaysDark?: boolean
  resizable?: boolean
  minWidth?: number
  maxWidth?: number
}) {
  const { variant, open } = React.useContext(SheetContext)
  const provider = React.useContext(SheetProviderContext)
  const width = React.useContext(SheetWidthContext)

  const sidebarSide =
    variant === "sidebar" && (side === "left" || side === "right") ? side : null

  React.useEffect(() => {
    if (!provider || !sidebarSide || !open) return
    provider.setSidebarSide(sidebarSide)
    return () => provider.setSidebarSide(null)
  }, [provider, sidebarSide, open])

  const handleResize = React.useCallback(
    (newWidthPx: number) => {
      provider?.setSidebarWidth(`${newWidthPx}px`)
    },
    [provider]
  )

  return (
    <SheetPortal className={cn(alwaysDark && "dark")}>
      {!sidebarSide && <SheetOverlay />}
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        data-variant={sidebarSide ? "sidebar" : "floating"}
        style={sidebarSide ? { width, maxWidth: "none" } : undefined}
        className={cn(
          "fixed z-50 flex flex-col gap-4 border border-line bg-app bg-clip-padding text-sm text-ink shadow-[var(--shadow-xl)]",

          "data-[side=bottom]:inset-x-3 data-[side=bottom]:bottom-3 data-[side=bottom]:max-h-[85dvh] data-[side=bottom]:rounded-[24px]",
          "data-[side=top]:inset-x-3 data-[side=top]:top-3 data-[side=top]:max-h-[85dvh] data-[side=top]:rounded-[24px]",
          "data-[side=left]:inset-y-3 data-[side=left]:left-3 data-[side=left]:rounded-[24px]",
          "data-[side=right]:inset-y-3 data-[side=right]:right-3 data-[side=right]:rounded-[24px]",

          sidebarSide
            ? [
                "max-w-none! transition-[translate] duration-100 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform",
                "data-[side=left]:data-ending-style:-translate-x-[calc(100%+0.75rem)] data-[side=left]:data-starting-style:-translate-x-[calc(100%+0.75rem)]",
                "data-[side=right]:data-ending-style:translate-x-[calc(100%+0.75rem)] data-[side=right]:data-starting-style:translate-x-[calc(100%+0.75rem)]",
              ]
            : [
                "transition duration-100 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0",
                "data-[side=bottom]:data-ending-style:translate-y-4 data-[side=bottom]:data-starting-style:translate-y-4",
                "data-[side=top]:data-ending-style:-translate-y-4 data-[side=top]:data-starting-style:-translate-y-4",
                "data-[side=left]:max-w-sm data-[side=left]:data-ending-style:-translate-x-4 data-[side=left]:data-starting-style:-translate-x-4",
                "data-[side=right]:max-w-[95%] data-[side=right]:data-ending-style:translate-x-4 data-[side=right]:data-starting-style:translate-x-4 sm:data-[side=right]:max-w-sm",
              ],

          className
        )}
        {...props}
      >
        {sidebarSide && resizable && (
          <SheetResizeHandle
            side={sidebarSide}
            onResize={handleResize}
            minWidth={minWidth}
            maxWidth={maxWidth}
          />
        )}
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button
                className="absolute top-3.5 right-3.5 size-7 rounded-full text-ink-tertiary hover:bg-ink/[0.08] hover:text-ink"
                size="icon-xs"
                variant="ghost"
              />
            }
          >
            <XIcon className="size-3.5" />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-heading font-medium text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetProvider,
  SheetTitle,
  SheetTrigger,
}
