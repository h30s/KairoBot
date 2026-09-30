"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@kairobot/ui/components/dialog"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@kairobot/ui/components/input-group"
import { Command as CommandPrimitive } from "cmdk"
import { cn } from "cn"
import { CheckIcon, SearchIcon } from "lucide-react"
import type * as React from "react"

function Command({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-xl! bg-popover p-1 text-popover-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent
        className={cn(
          "top-[18%] h-[min(520px,calc(100dvh-160px))]! w-full max-w-[min(640px,calc(100vw-32px))] translate-y-0 overflow-hidden rounded-[18px]! bg-control p-0 shadow-[var(--shadow-xl)] ring-1 ring-white/10 transition-none! sm:max-w-[640px]",
          className
        )}
        showCloseButton={showCloseButton}
      >
        <Command className="rounded-[18px]! bg-control p-0 [&_[data-slot=command-input-wrapper]]:border-b [&_[data-slot=command-input-wrapper]]:border-line">
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="px-3 py-2">
      <InputGroup className="h-9! rounded-none! border-0 bg-transparent shadow-none! ring-0 *:data-[slot=input-group-addon]:pl-0!">
        <InputGroupInput
          data-slot="command-input"
          className={cn(
            "w-full text-[15px] text-ink outline-hidden placeholder:text-ink-tertiary disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="size-4 shrink-0 text-ink-tertiary" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

