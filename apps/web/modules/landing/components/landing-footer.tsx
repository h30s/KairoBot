"use client";

import { Button } from "@kairobot/ui/components/button";
import { cn } from "@kairobot/ui/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { KairoBotLogo } from "@/components/shared/kairobot-logo";
import { useSession } from "@/lib/auth-client";
import { FooterAsciiShowcase } from "./footer-ascii-showcase";

const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "Workspace", href: "/workspace" },
      { label: "Inside KairoBot", href: "#showcase" },
      { label: "Capabilities", href: "#capabilities" },
      { label: "Live Artifacts", href: "#showcase" },
      { label: "Schedules", href: "#showcase" },
    ],
  },
  {
    heading: "Platform",
    links: [
      { label: "Integrations", href: "#integrations" },
      { label: "Cloud Browser", href: "#capabilities" },
      { label: "MCP Servers", href: "#integrations" },
      {
        label: "GitHub ↗",
        href: "https://github.com/h30s/KairoBot",
        external: true,
      },
    ],
  },
  {
    heading: "Workflows",
    links: [
      { label: "Multi-Agent Teams", href: "#capabilities" },
      { label: "Human Takeover", href: "#capabilities" },
      { label: "Per-Agent Memory", href: "#capabilities" },
      { label: "Run History", href: "#showcase" },
    ],
  },
  {
    heading: "Integrations",
    links: [
      { label: "Engineering", href: "#integrations" },
      { label: "Productivity", href: "#integrations" },
      { label: "Data & Growth", href: "#integrations" },
      { label: "File Viewers", href: "#capabilities" },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create account", href: "/signup" },
      { label: "Open workspace", href: "/workspace" },
    ],
  },
] as const;

const SOCIAL_LINKS = [
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/h30s/KairoBot",
  },
  {
    id: "twitter",
    label: "X / Twitter",
    href: "#integrations",
  },
  {
    id: "discord",
    label: "Discord",
    href: "#integrations",
  },
  {
    id: "youtube",
    label: "YouTube",
    href: "#integrations",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "#integrations",
  },
] as const;

export function LandingFooter() {
  const { data: session } = useSession();
  const isSignedIn = Boolean(session?.user);

  return (
    <footer className="relative overflow-hidden bg-app">
      <div className="mx-auto max-w-[1380px] px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="flex items-center justify-center sm:justify-start lg:col-span-4 lg:pt-2">
            <FooterAsciiShowcase />
          </div>

          <div className="flex flex-col lg:col-span-8">
            <div className="pb-10">
              <h2 className="text-balance text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-ink">
                Ready to put your agent team to work?
              </h2>
              <p className="mt-2.5 max-w-[560px] text-[15px] leading-[1.6] text-ink-tertiary">
                Build, deploy, and orchestrate autonomous AI agents inside your
                team&apos;s workspace.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {isSignedIn ? (
                  <Button
                    render={<Link href="/workspace" />}
                    nativeButton={false}
                    className="h-10 rounded-full bg-action px-5 text-[13.5px] font-medium text-action-foreground hover:bg-action/90"
                  >
                    Open workspace
                  </Button>
                ) : (
                  <>
                    <Button
                      render={<Link href="/signup" />}
                      nativeButton={false}
                      className="h-10 rounded-full bg-action px-5 text-[13.5px] font-medium text-action-foreground hover:bg-action/90"
                    >
                      Get KairoBot free
                    </Button>
                    <Link
                      href="/login"
                      className="inline-flex h-10 items-center justify-center rounded-full border border-line bg-control px-5 text-[13.5px] font-medium text-ink transition-colors duration-150 hover:bg-raised-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      Log in
                    </Link>
                    <span className="text-[13.5px] text-ink-dim">or</span>
                    <a
                      href="https://github.com/h30s/KairoBot"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[13.5px] font-medium text-[var(--logo-lilac)] transition-opacity hover:opacity-80"
                    >
                      Explore GitHub ↗
                    </a>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-9 sm:grid-cols-3 md:grid-cols-5">
              {FOOTER_COLUMNS.map((column) => (
                <div key={column.heading}>
                  <p className="text-[13px] font-semibold text-ink">
                    {column.heading}
                  </p>
                  <ul className="mt-3.5 space-y-2.5">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        {"external" in link && link.external ? (
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[13px] text-ink-tertiary transition-colors hover:text-ink"
                          >
                            {link.label}
                          </a>
                        ) : link.href.startsWith("/") ? (
                          <Link
                            href={link.href}
                            className="text-[13px] text-ink-tertiary transition-colors hover:text-ink"
                          >
                            {link.label}
                          </Link>
                        ) : (
                          <a
                            href={link.href}
                            className="text-[13px] text-ink-tertiary transition-colors hover:text-ink"
                          >
                            {link.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-line">
        <div className="mx-auto flex max-w-[1380px] flex-col items-start justify-between gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[14.5px] font-semibold tracking-[-0.02em] text-ink"
            >
              <KairoBotLogo className="size-6" />
              <span>KairoBot</span>
            </Link>
            <span className="hidden h-4 w-px bg-line sm:inline-block" />
            <span className="text-[12.5px] text-ink-dim">
              © 2026 KairoBot. All rights reserved.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-[12.5px] text-ink-tertiary">
            <a
              href="#capabilities"
              className="transition-colors hover:text-ink"
            >
              Capabilities
            </a>
            <a href="#showcase" className="transition-colors hover:text-ink">
              Inside KairoBot
            </a>
            <a
              href="#integrations"
              className="transition-colors hover:text-ink"
            >
              Integrations
            </a>
            <Link
              href="/workspace"
              className="transition-colors hover:text-ink"
            >
              Workspace
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map((item) => {
              const isExternal = item.href.startsWith("http");
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noreferrer" : undefined}
                  aria-label={item.label}
                  className={cn(
                    "grid size-8 place-items-center rounded-[8px] border border-line bg-control transition-colors hover:bg-raised-hover",
                  )}
                >
                  <Image
                    src={`/integrations/${item.id}.svg`}
                    alt={item.label}
                    width={16}
                    height={16}
                    className={cn(
                      "size-4 object-contain opacity-80",
                      (item.id === "github" || item.id === "twitter") &&
                        "invert dark:invert-0",
                    )}
                  />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
