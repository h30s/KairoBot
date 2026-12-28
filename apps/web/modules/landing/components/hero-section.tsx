"use client";

import { Button } from "@kairobot/ui/components/button";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { HeroSkyBackground } from "./hero-sky-background";
import { HeroWorkspaceDemo } from "./hero-workspace-demo";

export function HeroSection() {
  const { data: session } = useSession();
  const isSignedIn = Boolean(session?.user);

  return (
    <section
      className="relative overflow-hidden border-b border-line pb-14 sm:pb-20 lg:pb-28"
      style={{ paddingTop: "clamp(6.75rem, 11vw, 9.25rem)" }}
    >
      <HeroSkyBackground />

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[740px] text-center">
          <h1 className="min-w-0 text-balance text-[clamp(2rem,5.2vw,4.15rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-ink">
            One workspace for autonomous AI agents.
          </h1>
          <p className="mx-auto mt-4 max-w-[620px] text-pretty text-[15px] leading-[1.6] text-ink-secondary sm:mt-5 sm:text-[18px]">
            Browse in cloud sandboxes, render interactive artifacts, delegate
            subtasks, and schedule recurring runs with your own API keys.
          </p>

          <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            {isSignedIn ? (
              <Button
                render={<Link href="/workspace" />}
                nativeButton={false}
                className="h-10 rounded-[8px] bg-action px-5 text-[14px] font-medium text-action-foreground hover:bg-action/90"
              >
                Open workspace
              </Button>
            ) : (
              <Button
                render={<Link href="/signup" />}
                nativeButton={false}
                className="h-10 rounded-[8px] bg-action px-5 text-[14px] font-medium text-action-foreground hover:bg-action/90"
              >
                Get KairoBot free
              </Button>
            )}
            <a
              href="#capabilities"
              className="inline-flex h-10 items-center justify-center rounded-[8px] border border-line bg-control/85 px-5 text-[14px] font-medium text-ink backdrop-blur-sm transition-colors duration-150 hover:bg-raised-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Explore features
            </a>
          </div>
        </div>

        <div className="mt-9 sm:mt-12 lg:mt-14">
          <HeroWorkspaceDemo />
        </div>
      </div>
    </section>
  );
}
