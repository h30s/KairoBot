"use client"

import * as React from "react"
import type { MessageItem } from "../types"

interface UseConversationScrollOptions {
  messages: MessageItem[]
  isLoading: boolean
  hasOlderMessages: boolean
  isLoadingOlder: boolean
  onLoadOlderMessages?: () => void
}

export function useConversationScroll({
  messages,
  isLoading,
  hasOlderMessages,
  isLoadingOlder,
  onLoadOlderMessages,
}: UseConversationScrollOptions) {
  const topSentinelRef = React.useRef<HTMLDivElement>(null)
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const isFetchingOlderRef = React.useRef(false)
  const prevScrollHeightRef = React.useRef<number | null>(null)
  const prevScrollTopRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    isFetchingOlderRef.current = isLoadingOlder
  }, [isLoadingOlder])

  const triggerLoadOlder = React.useCallback(() => {
    if (
      !hasOlderMessages ||
      isLoadingOlder ||
      isFetchingOlderRef.current ||
      !onLoadOlderMessages
    ) {
      return
    }

    const viewport =
      viewportRef.current ||
      topSentinelRef.current?.closest<HTMLElement>(
        "[data-slot='message-scroller-viewport']"
      )

    if (viewport) {
      prevScrollHeightRef.current = viewport.scrollHeight
      prevScrollTopRef.current = viewport.scrollTop
    }

    isFetchingOlderRef.current = true
    onLoadOlderMessages()
  }, [hasOlderMessages, isLoadingOlder, onLoadOlderMessages])

  React.useLayoutEffect(() => {
    if (prevScrollHeightRef.current !== null && !isLoadingOlder) {
      const viewport =
        viewportRef.current ||
        topSentinelRef.current?.closest<HTMLElement>(
          "[data-slot='message-scroller-viewport']"
        )

      if (viewport) {
        const heightDiff = viewport.scrollHeight - prevScrollHeightRef.current
        if (heightDiff > 0 && prevScrollTopRef.current !== null) {
          viewport.scrollTop = prevScrollTopRef.current + heightDiff
        }
      }
      prevScrollHeightRef.current = null
      prevScrollTopRef.current = null
    }
  }, [messages.length, isLoadingOlder])

  React.useEffect(() => {
    if (!hasOlderMessages || isLoadingOlder || !onLoadOlderMessages) return

    const sentinel = topSentinelRef.current
    if (!sentinel) return

    const scrollContainer =
      sentinel.closest<HTMLElement>(
        "[data-slot='message-scroller-viewport']"
      ) || sentinel.parentElement

    if (!scrollContainer) return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (
          entry?.isIntersecting &&
          scrollContainer.scrollTop <= 80 &&
          scrollContainer.scrollHeight > scrollContainer.clientHeight
        ) {
          triggerLoadOlder()
        }
      },
      {
        root: scrollContainer,
        rootMargin: "100px 0px 0px 0px",
        threshold: 0.1,
      }
    )

    observer.observe(sentinel)

    return () => {
      observer.disconnect()
    }
  }, [hasOlderMessages, isLoadingOlder, onLoadOlderMessages, triggerLoadOlder])

