import type { Metadata, Viewport } from "next"
import { Inter, Geist_Mono } from "next/font/google"

import "@kairobot/ui/globals.css"
import "@kairobot/ui/styles/typeset.css"
import { cn } from "@kairobot/ui/lib/utils"
import { Toaster } from "@kairobot/ui/components/toast"
import { ThemeProvider } from "@/providers/theme-provider"
import { SheetProvider } from "@kairobot/ui/components/sheet"

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F6FE" },
    { media: "(prefers-color-scheme: dark)", color: "#080716" },
  ],
}

export const metadata: Metadata = {
  title: {
    default: "KairoBot — AI Agent Workspace",
    template: "%s | KairoBot",
  },
  description:
    "Run a team of AI agents in one workspace with multi-tool execution, streaming, and visual artifact rendering.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      {
        url: "/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/favicon-48x48.png",
        sizes: "48x48",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/favicon-dark-16x16.png",
        sizes: "16x16",
        type: "image/png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/favicon-dark-32x32.png",
        sizes: "32x32",
        type: "image/png",
        media: "(prefers-color-scheme: dark)",
      },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "mask-icon",
        url: "/logo-mark-mono-white.svg",
        color: "#4D20D0",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "KairoBot",
    statusBarStyle: "black-translucent",
  },
}

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        inter.variable
      )}
    >
      <body>
        <ThemeProvider>
          <SheetProvider width="40rem">{children}</SheetProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
