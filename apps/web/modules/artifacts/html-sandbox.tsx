"use client"

import * as React from "react"
import { useIframeTheme } from "./sandboxes-common"
import { withDesignSystem } from "./theme"

export interface HtmlSandboxProps {
  code: string
  className?: string
  fitContent?: boolean
  initialWidth?: number
  maxWidth?: number
  isStreaming?: boolean
}

export function HtmlSandbox({
  code,
  className,
  fitContent = false,
  initialWidth = 760,
  maxWidth = 820,
  isStreaming = false,
}: HtmlSandboxProps) {
  const theme = useIframeTheme()

  const [debouncedCode, setDebouncedCode] = React.useState(code)

  React.useEffect(() => {
    if (!isStreaming) {
      setDebouncedCode(code)
      return
    }

    const timer = setTimeout(() => {
      setDebouncedCode(code)
    }, 400)

    return () => clearTimeout(timer)
  }, [code, isStreaming])

  const activeCode = isStreaming ? debouncedCode : code

  const srcDoc = React.useMemo(() => {
    const document = withDesignSystem(activeCode, theme)

    if (!fitContent) {
      return document
    }

    const reset = `
      <style>
        html,
        body {
          margin: 0 !important;
          padding: 0 !important;
        }

        html {
          width: 100%;
        }

        body {
          width: 100%;
          max-width: 100%;
          overflow-x: hidden;
          box-sizing: border-box;
        }

        *,
        *::before,
        *::after {
          box-sizing: border-box;
        }
      </style>
    `

    const measurementScript = `
      <script>
        (() => {
          const sendSize = () => {
            const body = document.body
            const html = document.documentElement

            if (!body || !html) return

            const width = Math.max(
              body.scrollWidth,
              body.offsetWidth,
              html.scrollWidth,
              html.offsetWidth
            )

            const height = Math.max(
              body.scrollHeight,
              body.offsetHeight,
              html.scrollHeight,
              html.offsetHeight
            )

            window.parent.postMessage(
              {
                type: "kairobot-artifact-size",
                width,
                height
              },
              "*"
            )
          }

          window.addEventListener("load", () => {
            requestAnimationFrame(sendSize)
          })

          if (typeof ResizeObserver !== "undefined") {
            const observer = new ResizeObserver(() => {
              requestAnimationFrame(sendSize)
            })

            observer.observe(document.documentElement)

            if (document.body) {
              observer.observe(document.body)
            }
          }

          requestAnimationFrame(sendSize)
          setTimeout(sendSize, 100)
          setTimeout(sendSize, 500)
        })()
      </script>
    `

    let result = document

    if (result.includes("</head>")) {
      result = result.replace("</head>", `${reset}</head>`)
    } else {
      result = `${reset}${result}`
    }

    if (result.includes("</body>")) {
      result = result.replace("</body>", `${measurementScript}</body>`)
    } else {
      result += measurementScript
    }

    return result
  }, [activeCode, theme, fitContent])

