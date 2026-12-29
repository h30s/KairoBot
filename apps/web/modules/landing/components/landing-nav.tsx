"use client";

import { Button } from "@kairobot/ui/components/button";
import { cn } from "@kairobot/ui/lib/utils";
import {
  IconBrain,
  IconBrowser,
  IconCalendarTime,
  IconChevronDown,
  IconCode,
  IconKey,
  IconUsers,
} from "@tabler/icons-react";
import Link from "next/link";
import * as React from "react";
import { Menu, X } from "reicon-react";
import { KairoBotLogo } from "@/components/shared/kairobot-logo";
import { useSession } from "@/lib/auth-client";

const PRODUCT_ITEMS = [
  {
    href: "#capabilities",
    title: "Cloud browser",
    detail: "Daytona Chromium with Redis 2FA takeover",
    icon: IconBrowser,
  },
  {
    href: "#capabilities",
    title: "Multi-agent teams",
    detail: "Discover peers and delegate subtasks safely",
    icon: IconUsers,
  },
  {
    href: "#showcase",
    title: "Live artifacts",
    detail: "Interactive HTML apps, SVGs, and Mermaid",
    icon: IconCode,
  },
  {
    href: "#showcase",
    title: "Autonomous schedules",
    detail: "Create cron routines with /schedule in chat",
    icon: IconCalendarTime,
  },
  {
    href: "#capabilities",
    title: "Persistent memory",
    detail: "Categorized recall scoped per agent",
    icon: IconBrain,
  },
  {
    href: "#capabilities",
    title: "Live SSE & logs",
    detail: "Token streaming, cancellation, and full run audit",
    icon: IconKey,
  },
] as const;

const NAV_LINKS = [
  { href: "#capabilities", label: "Capabilities" },
  { href: "#showcase", label: "Inside KairoBot" },
  { href: "#integrations", label: "Integrations" },
] as const;

export function LandingNav() {
  const { data: session } = useSession();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [productOpen, setProductOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    if (!productOpen && !mobileOpen) return;
    const onClickOutside = (event: MouseEvent) => {
      if (
        productOpen &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setProductOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProductOpen(false);
        setMobileOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      } else {
        setProductOpen(false);
      }
    };
    window.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [productOpen, mobileOpen]);

  const isSignedIn = Boolean(session?.user);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-5 sm:px-8">
      <div className="pointer-events-auto relative flex max-w-full flex-col items-center">
        <div
          className={cn(
            "relative flex h-[54px] max-w-[calc(100vw-44px)] items-center gap-3 rounded-b-[22px] px-4 transition-[background-color,box-shadow] duration-250 sm:h-[58px] sm:max-w-[calc(100vw-72px)] sm:gap-5 sm:rounded-b-[26px] sm:px-6 lg:px-7",
            scrolled || mobileOpen
              ? "bg-app shadow-[0_18px_48px_-14px_rgba(0,0,0,0.6)] ring-1 ring-inset ring-line"
              : "bg-white shadow-[0_16px_42px_-16px_rgba(32,20,72,0.16)] dark:bg-[#090b13] dark:shadow-[0_18px_48px_-14px_rgba(0,0,0,0.55)]",
          )}
          style={{
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
            boxShadow:
              scrolled || mobileOpen
                ? undefined
                : "inset 0 -1px 0 color-mix(in oklab, var(--ink) 8%, transparent)",
          }}
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 -left-[19px] size-[20px] transition-colors duration-250 sm:-left-[31px] sm:size-[32px]",
              scrolled || mobileOpen
                ? "fill-app"
                : "fill-white dark:fill-[#090b13]",
            )}
          >
            <path d="M32 0H0C14 0 21 5.5 25.5 14C28.8 20.3 30.8 26.5 32 32V0Z" />
          </svg>

          <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 -right-[19px] size-[20px] transition-colors duration-250 sm:-right-[31px] sm:size-[32px]",
              scrolled || mobileOpen
                ? "fill-app"
                : "fill-white dark:fill-[#090b13]",
            )}
          >
            <path d="M0 0H32C18 0 11 5.5 6.5 14C3.2 20.3 1.2 26.5 0 32V0Z" />
          </svg>

          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 right-[18px] left-[18px] h-px sm:right-[26px] sm:left-[26px]",
              scrolled || mobileOpen ? "bg-app" : "bg-white dark:bg-[#090b13]",
            )}
          />

          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 rounded-full py-1 pr-1 text-[14.5px] font-semibold tracking-[-0.02em] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-2.5 sm:pr-1.5 sm:text-[15px]"
          >
            <KairoBotLogo className="size-6 sm:size-7" />
            <span>KairoBot</span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 lg:flex"
          >
            <div ref={menuRef} className="relative">
              <button
                type="button"
                aria-expanded={productOpen}
                onClick={() => setProductOpen((prev) => !prev)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[14px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  productOpen
                    ? "bg-ink/[0.08] text-ink"
                    : "text-ink-secondary hover:bg-ink/[0.06] hover:text-ink",
                )}
              >
                <span>Product</span>
                <IconChevronDown
                  className={cn(
                    "size-3.5 text-ink-tertiary transition-transform duration-150",
                    productOpen && "rotate-180",
                  )}
                />
              </button>

              {productOpen && (
                <div className="absolute top-full left-1/2 z-50 mt-3 w-[min(480px,calc(100vw-2rem))] -translate-x-1/2 rounded-[18px] border border-line bg-menu/98 p-2 shadow-[var(--shadow-2xl)] backdrop-blur-xl">
                  <div className="grid grid-cols-2 gap-1">
                    {PRODUCT_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <a
                          key={item.title}
                          href={item.href}
                          onClick={() => setProductOpen(false)}
                          className="flex items-start gap-3 rounded-[12px] p-2.5 transition-colors duration-150 hover:bg-menu-hover focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-[8px] border border-line bg-panel text-ink-secondary">
                            <Icon className="size-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[13px] font-medium text-ink">
                              {item.title}
                            </span>
                            <span className="mt-0.5 block text-[11.5px] leading-[15px] text-ink-tertiary">
                              {item.detail}
                            </span>
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {NAV_LINKS.filter((item) => item.href !== "#capabilities").map(
              (item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3 py-1.5 text-[14px] font-medium whitespace-nowrap text-ink-secondary transition-colors duration-150 hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>

          <div className="hidden h-4 w-px bg-line lg:block" />

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 sm:flex">
              {isSignedIn ? (
                <Button
                  render={<Link href="/workspace" />}
                  nativeButton={false}
                  className="h-9 rounded-full bg-action px-4 text-[13.5px] font-medium text-action-foreground hover:bg-action/90"
                >
                  Open workspace
                </Button>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-full px-3 py-1.5 text-[14px] font-medium whitespace-nowrap text-ink-secondary transition-colors duration-150 hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    Log in
                  </Link>
                  <Button
                    render={<Link href="/signup" />}
                    nativeButton={false}
                    className="h-9 rounded-full bg-action px-4 text-[13.5px] font-medium whitespace-nowrap text-action-foreground hover:bg-action/90"
                  >
                    Get KairoBot free
                  </Button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="grid size-8 place-items-center rounded-full text-ink-secondary transition-colors duration-150 hover:bg-ink/[0.07] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
            >
              {mobileOpen ? (
                <X className="size-4" />
              ) : (
                <Menu className="size-4" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mt-2 w-[min(92vw,360px)] rounded-[18px] border border-line bg-menu/98 p-3 shadow-[var(--shadow-2xl)] backdrop-blur-xl lg:hidden">
            <div className="grid grid-cols-1 gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-ink-secondary hover:bg-menu-hover hover:text-ink"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3 sm:hidden">
              {isSignedIn ? (
                <Button
                  render={<Link href="/workspace" />}
                  nativeButton={false}
                  className="h-10 w-full rounded-full bg-action text-[13.5px] font-medium text-action-foreground hover:bg-action/90"
                >
                  Open workspace
                </Button>
              ) : (
                <>
                  <Button
                    render={<Link href="/signup" />}
                    nativeButton={false}
                    className="h-10 w-full rounded-full bg-action text-[13.5px] font-medium text-action-foreground hover:bg-action/90"
                  >
                    Get KairoBot free
                  </Button>
                  <Link
                    href="/login"
                    className="flex h-10 w-full items-center justify-center rounded-full border border-line bg-control text-[13.5px] font-medium text-ink transition-colors hover:bg-raised-hover"
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
