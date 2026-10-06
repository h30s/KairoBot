"use client"

import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { Button } from "@kairobot/ui/components/button"
import { cn } from "cn"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"
import type * as React from "react"

const toast = ToastPrimitive.createToastManager()

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />
}

function ToastViewport({ className, ...props }: ToastPrimitive.Viewport.Props) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "pointer-events-none fixed inset-x-4 top-4 z-[200] mx-auto flex w-auto max-w-[440px] flex-col items-center gap-2 outline-none",
        className
      )}
      {...props}
    />
  )
}

function Toast({ className, ...props }: ToastPrimitive.Root.Props) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      className={cn(
        "group/toast pointer-events-auto relative w-full max-w-[420px] origin-top rounded-[16px] bg-[#1f1f21]/95 text-ink shadow-[0_14px_40px_rgba(0,0,0,0.55)] ring-1 ring-white/12 backdrop-blur-xl will-change-transform outline-none select-none focus-visible:ring-1 focus-visible:ring-ink-dim",
        "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "data-starting-style:-translate-y-4 data-starting-style:scale-95 data-starting-style:opacity-0",
        "data-ending-style:-translate-y-3 data-ending-style:scale-95 data-ending-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "flex items-center gap-3 overflow-hidden py-2.5 pr-2.5 pl-3.5",
        className
      )}
      {...props}
    />
  )
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("truncate text-[13px] leading-4 font-medium text-ink", className)}
      {...props}
    />
  )
}

function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("truncate text-[12px] leading-4 text-ink-tertiary", className)}
      {...props}
    />
  )
}

function ToastAction({
  className,
  render = <Button variant="outline" size="sm" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("shrink-0", className)}
      {...props}
    />
  )
}

function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-sm" />,
  ...props
}: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      className={cn(
        "relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground",
        className
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </ToastPrimitive.Close>
  )
}

function ToastIcon({ type }: { type: string | undefined }) {
  let icon: React.ReactNode = null

  if (type === "info") {
    icon = (
      <span
        className="block size-2.5 rounded-full bg-brand shadow-[0_0_8px_rgba(0,124,247,0.7)]"
        aria-hidden="true"
      />
    )
  }

  if (type === "success") {
    icon = (
      <span
        className="block size-2.5 rounded-full bg-success shadow-[0_0_8px_rgba(49,207,118,0.7)]"
        aria-hidden="true"
      />
    )
  }

  if (type === "warning") {
    icon = (
      <span
        className="block size-2.5 rounded-full bg-warning shadow-[0_0_8px_rgba(255,148,18,0.7)]"
        aria-hidden="true"
      />
    )
  }

  if (type === "error") {
    icon = <OctagonXIcon className="size-3.5 text-danger" aria-hidden="true" />
  }

  if (type === "loading") {
    icon = <Loader2Icon className="animate-spin" aria-hidden="true" />
  }

  if (!icon) {
    return null
  }

  return (
    <span
      data-slot="toast-icon"
      className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  )
}

type CustomToastData = {
  details?: string
  agentLabel?: string
  onOpen?: () => void
}

function ToastList() {
  const manager = ToastPrimitive.useToastManager()
  const { toasts } = manager

  return toasts.map((toastItem) => {
    const meta = (toastItem.data ?? {}) as CustomToastData
    const isClickable = typeof meta.onOpen === "function"
    const hasExtra = Boolean(meta.details || meta.agentLabel || isClickable)

    const handleOpen = () => {
      if (!isClickable) return
      meta.onOpen?.()
      manager.close(toastItem.id)
    }

    return (
      <Toast
        key={toastItem.id}
        toast={toastItem}
        onClick={isClickable ? handleOpen : undefined}
        onKeyDown={
          isClickable
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  handleOpen()
                }
              }
            : undefined
        }
        role={isClickable ? "button" : undefined}
        tabIndex={isClickable ? 0 : undefined}
        className={cn(
          isClickable &&
            "cursor-pointer hover:bg-[#262629]/95 hover:ring-white/20",
        )}
      >
        <ToastContent className="items-start">
          <div className="pt-1.5">
            <ToastIcon type={toastItem.type} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <ToastTitle />
            {toastItem.description && <ToastDescription />}

            {hasExtra && (
              <div className="grid grid-rows-[0fr] transition-[grid-template-rows,opacity] duration-200 ease-out group-hover/toast:grid-rows-[1fr] group-hover/toast:opacity-100 group-focus-within/toast:grid-rows-[1fr] group-focus-within/toast:opacity-100 opacity-0">
                <div className="overflow-hidden">
                  <div className="mt-1.5 space-y-1.5 border-t border-white/[0.08] pt-1.5">
                    {meta.details && (
                      <p className="line-clamp-3 text-[11.5px] leading-[16px] text-ink-secondary">
                        {meta.details}
                      </p>
                    )}
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate text-ink-tertiary">
                        {meta.agentLabel || ""}
                      </span>
                      {isClickable && (
                        <span className="shrink-0 font-medium text-ink">
                          Open chat →
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          {toastItem.actionProps && <ToastAction />}
          <ToastClose
            onClick={(e) => e.stopPropagation()}
            className="size-6 rounded-full hover:bg-ink/[0.08]"
          />
        </ToastContent>
      </Toast>
    )
  })
}

function Toaster({
  children,
  toastManager = toast,
  timeout = 6500,
  limit = 2,
  ...props
}: ToastPrimitive.Provider.Props) {
  return (
    <ToastProvider
      toastManager={toastManager}
      timeout={timeout}
      limit={limit}
      {...props}
    >
      {children}
      <ToastPortal>
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}

const createToastManager = ToastPrimitive.createToastManager
const useToastManager = ToastPrimitive.useToastManager

export {
  createToastManager,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  Toaster,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  toast,
  useToastManager,
}
