import type { Metadata } from "next";
import { LandingPage } from "@/modules/landing/components/landing-page";

export const metadata: Metadata = {
  title: {
    absolute: "KairoBot — Autonomous AI Agent Workspace",
  },
  description:
    "Run a team of AI agents with cloud browsers, human-in-the-loop takeover, live sandboxed artifacts, multi-agent delegation, schedules, and your own API keys.",
};

export default function HomePage() {
  return <LandingPage />;
}
