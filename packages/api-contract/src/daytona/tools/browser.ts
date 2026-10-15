import { tool } from "ai";
import { z } from "zod";
import {
  setPendingHumanInteraction,
  waitForHumanInteractionResponse,
} from "../hitl.js";
import { clearActiveDesktopSessionInfo } from "../sandbox.js";
import { ensureAndLaunchBrowser } from "./browser-launch.js";
import { extractLiveBrowserPage, navigateExistingCdpTab } from "./cdp.js";
import type { DaytonaSandboxContext } from "./context.js";

export function createDaytonaBrowserTools(
  ctx: DaytonaSandboxContext,
): Record<string, any> {
  const { getSandbox, getLiveView, options } = ctx;
  const { contextKey } = options;

  const browserNavigate = tool({
    description:
      "Navigates the live desktop browser in the Daytona sandbox to any web URL, waits for it to load, and returns the live view URL plus extracted page text and top links. ALWAYS use this tool whenever the user asks to go to, open, visit, browse, or view any website or URL.",
    inputSchema: z.object({
      url: z.string().url().describe("The web URL to open"),
    }),
    execute: async ({ url }) => {
      try {
        const sandbox = await getSandbox();
        await sandbox.computerUse
          .start({ resolution: { width: 1280, height: 720 } })
          .catch(() => {});

        const liveViewUrl = await getLiveView(sandbox);
        const navigatedViaCdp = await navigateExistingCdpTab(sandbox, url);

        if (!navigatedViaCdp) {
          const launched = await ensureAndLaunchBrowser(sandbox, url);
          if (!launched.ok) {
            return {
              success: false,
              error: launched.error,
              liveViewUrl,
              sandboxId: sandbox.id,
            };
          }
        }

        let activeTitle = url;
        let pageContent = null;
        for (let attempt = 0; attempt < 6; attempt++) {
          await new Promise((r) => setTimeout(r, 1100));
          const extracted = await extractLiveBrowserPage(sandbox, 6000);
          if (extracted && extracted.text.trim().length > 80) {
            pageContent = extracted;
            activeTitle = extracted.title || activeTitle;
            break;
          }
          if (extracted?.title) {
            activeTitle = extracted.title;
            pageContent = extracted;
          }
        }

        if (!pageContent) {
          const windows = await sandbox.computerUse.display
            .windows()
            .catch(() => ({ windows: [] }));
          const browserWin = windows.windows?.find((w) =>
            /chrom|firefox|youtube|http|google/i.test(w.title || ""),
          );
          if (browserWin?.title) {
            activeTitle = browserWin.title;
          }
        }

        return {
          success: true,
          status: 200,
          title: activeTitle,
          url: pageContent?.url || url,
          liveViewUrl,
          sandboxId: sandbox.id,
          ...(pageContent
            ? {
                pageText: pageContent.text,
                links: pageContent.links.slice(0, 15),
              }
            : {}),
        };
      } catch (err: any) {
        return {
          success: false,
          error: `Navigation failed: ${err.message}`,
        };
      }
    },
  });

  const browserExtractContent = tool({
    description:
      "Reads the real visible text, title, URL, and clickable links from the open browser page (via Chrome DevTools Protocol), with X11/accessibility tree fallback.",
    inputSchema: z.object({
      maxChars: z
        .number()
        .default(12000)
        .describe("Maximum character length"),
    }),
    execute: async ({ maxChars }) => {
      try {
        const sandbox = await getSandbox();
        await sandbox.computerUse
          .start({ resolution: { width: 1280, height: 720 } })
          .catch(() => {});

        const page = await extractLiveBrowserPage(sandbox, maxChars);
        if (page && (page.text.trim().length > 0 || page.links.length > 0)) {
          const linksText = page.links
            .map((l) => `- ${l.text}: ${l.href}`)
            .join("\n");
          let summary = `URL: ${page.url}\nTitle: ${page.title}\n\nVisible Page Text:\n${page.text}`;
          if (linksText) {
            summary += `\n\nLinks:\n${linksText}`;
          }
          if (summary.length > maxChars) {
            summary = `${summary.slice(0, maxChars)}\n...[truncated]`;
          }
          return {
            success: true,
            url: page.url,
            title: page.title,
            content: summary,
            links: page.links,
            sandboxId: sandbox.id,
          };
        }

        const [windows, tree] = await Promise.all([
          sandbox.computerUse.display.windows().catch(() => ({ windows: [] })),
          sandbox.computerUse.a11y
            .tree({ scope: "all", maxDepth: 3 })
            .catch(() => null),
        ]);

        let summary = `Open Windows:\n${JSON.stringify(windows, null, 2)}\n\nAccessibility Tree:\n${JSON.stringify(tree, null, 2)}`;
        if (summary.length > maxChars) {
          summary = `${summary.slice(0, maxChars)}\n...[truncated]`;
        }

        return {
          success: true,
          content: summary,
          sandboxId: sandbox.id,
        };
      } catch (err: any) {
        return {
          success: false,
          error: `Extract content failed: ${err.message}`,
        };
      }
    },
  });

  const browserWaitForUser = tool({
    description:
      "Pauses execution and opens the live desktop preview for the user to complete a manual action (such as logging in, solving a CAPTCHA, or approving 2FA). Returns when the user clicks 'I'm Done'.",
    inputSchema: z.object({
      instruction: z
        .string()
        .describe(
          "Clear instructions explaining what action the user must take on the screen",
        ),
      timeoutSeconds: z
        .number()
        .default(120)
        .describe("Maximum seconds to wait (up to 300s)"),
    }),
    execute: async ({ instruction, timeoutSeconds }) => {
      try {
        const sandbox = await getSandbox();
        const liveViewUrl = await getLiveView(sandbox);
        const timeoutMs = Math.min(Math.max(timeoutSeconds, 10), 300) * 1000;

        const requestId = `hitl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        await setPendingHumanInteraction(contextKey, {
          id: requestId,
          contextKey,
          instruction,
          liveViewUrl,
          createdAt: Date.now(),
          timeoutSeconds,
        });

        const hitlRes = await waitForHumanInteractionResponse(
          contextKey,
          timeoutMs,
        );

        const resolutionNote =
          hitlRes?.action === "skipped"
            ? "User skipped interaction."
            : hitlRes
              ? `User confirmed completion in UI${hitlRes.notes ? `: ${hitlRes.notes}` : "."}`
              : "Wait timeout elapsed; continuing.";

        return {
          success: true,
          message: `User interaction step completed: "${instruction}". ${resolutionNote}`,
          sandboxId: sandbox.id,
          liveViewUrl,
        };
      } catch (err: any) {
        return {
          success: false,
          error: `Wait for user interaction failed: ${err.message}`,
        };
      }
    },
  });

  const browserClose = tool({
    description:
      "Stops desktop computer use processes in the sandbox and ends the live VNC/desktop session. Call this when you are finished using the desktop screen or when the user asks to close/stop the desktop.",
    inputSchema: z.object({}),
    execute: async () => {
      try {
        const sandbox = await getSandbox();
        await clearActiveDesktopSessionInfo(contextKey).catch(() => {});
        await sandbox.computerUse.stop().catch(() => {});
        return {
          success: true,
          message:
            "Daytona desktop processes stopped and session closed successfully",
        };
      } catch (err: any) {
        await clearActiveDesktopSessionInfo(contextKey).catch(() => {});
        return {
          success: false,
          error: `Failed to stop desktop processes: ${err.message}`,
        };
      }
    },
  });

  return {
    browser_navigate: browserNavigate,
    browser_extract_content: browserExtractContent,
    browser_wait_for_user: browserWaitForUser,
    browser_close: browserClose,
  };
}
