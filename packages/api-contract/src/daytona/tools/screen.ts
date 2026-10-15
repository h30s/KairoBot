import type { Sandbox } from "@daytona/sdk/v2";
import { tool } from "ai";
import { z } from "zod";
import { extractLiveBrowserPage, persistScreenshotBuffer } from "./cdp.js";
import type { DaytonaSandboxContext } from "./context.js";

async function captureDesktopFrame(sandbox: Sandbox): Promise<Buffer | null> {
  try {
    const screenshot = await sandbox.computerUse.screen.screenshot({
      format: "jpeg",
      quality: 85,
      showCursor: true,
    });
    if (screenshot.screenshot) {
      return Buffer.from(screenshot.screenshot, "base64");
    }
  } catch (e: any) {
    console.warn(
      "SDK computerUse.screen.screenshot error, falling back to x11 capture:",
      e?.message,
    );
  }

  try {
    const tmpFile = `/tmp/frame_${Date.now()}.jpg`;
    const captureCmd = `sh -c '
XDISP=$(ls /tmp/.X11-unix/ 2>/dev/null | sed -n "s/^X\\([0-9][0-9]*\\)$/\\:\\1/p" | head -n 1)
export DISPLAY="\${XDISP:-:99}"
if command -v ffmpeg >/dev/null 2>&1; then
  ffmpeg -v error -f x11grab -i "$DISPLAY.0" -vframes 1 "${tmpFile}" -y
elif command -v scrot >/dev/null 2>&1; then
  scrot -q 85 "${tmpFile}"
elif command -v import >/dev/null 2>&1; then
  import -window root "${tmpFile}"
fi
'`;
    await sandbox.process.run(captureCmd, { timeoutSeconds: 20 });
    const bytes = await sandbox.fs.readBytes(tmpFile);
    const fileBuffer = Buffer.from(bytes);
    sandbox.process.run(`rm -f "${tmpFile}"`).catch(() => {});
    if (fileBuffer.length > 0) {
      return fileBuffer;
    }
  } catch (cmdErr: any) {
    console.warn("x11 fallback capture error:", cmdErr?.message);
  }

  return null;
}

export function createDaytonaScreenTools(
  ctx: DaytonaSandboxContext,
): Record<string, any> {
  const { getSandbox, getLiveView, options } = ctx;
  const { contextKey } = options;

  const viewScreen = tool({
    description:
      "Captures the current desktop screenshot and reads the open browser tab's visible text, URL, title, and links so YOU (the agent) can inspect what is on screen accurately (even without vision). Does NOT open the user sidebar.",
    inputSchema: z.object({}),
    execute: async () => {
      try {
        const sandbox = await getSandbox();
        await sandbox.computerUse
          .start({ resolution: { width: 1280, height: 720 } })
          .catch(() => {});

        const [buffer, page] = await Promise.all([
          captureDesktopFrame(sandbox),
          extractLiveBrowserPage(sandbox, 6000),
        ]);

        if (!buffer && !page) {
          return {
            success: false,
            error:
              "Failed to view screen: empty frame data returned or display connection interrupted",
          };
        }

        const imageUrl = buffer
          ? await persistScreenshotBuffer(buffer, contextKey)
          : undefined;

        return {
          success: true,
          message: page
            ? `Screen captured. Active page: "${page.title}" (${page.url}). Use the returned pageText and links to answer accurately.${imageUrl ? ` Screenshot URL: ${imageUrl}` : ""}`
            : `Captured current screen.${imageUrl ? ` Screenshot URL: ${imageUrl}` : ""}`,
          ...(imageUrl ? { imageUrl } : {}),
          ...(page
            ? {
                pageUrl: page.url,
                pageTitle: page.title,
                pageText: page.text,
                links: page.links.slice(0, 15),
              }
            : {}),
          sandboxId: sandbox.id,
        };
      } catch (err: any) {
        return {
          success: false,
          error: `Failed to view screen: ${err.message}`,
        };
      }
    },
  });

  const showScreen = tool({
    description:
      "Opens the live desktop preview sidebar in the user's interface so they can watch the live screen, view the desktop, or take over control. Call this when the user asks to see the screen (e.g. 'show me the screen', 'open live preview', 'let me watch').",
    inputSchema: z.object({
      reason: z
        .string()
        .optional()
        .describe("Why the screen preview is being shown to the user"),
    }),
    execute: async ({ reason }) => {
      try {
        const sandbox = await getSandbox();
        await sandbox.computerUse
          .start({ resolution: { width: 1280, height: 720 } })
          .catch(() => {});
        const liveViewUrl = await getLiveView(sandbox);

        return {
          success: true,
          message: `Live desktop screen opened for user: ${reason || "User requested screen view"}`,
          liveViewUrl,
          sandboxId: sandbox.id,
        };
      } catch (err: any) {
        return {
          success: false,
          error: `Failed to show screen: ${err.message}`,
        };
      }
    },
  });

  const takeScreenshot = tool({
    description:
      "Captures a visual screenshot of the current Daytona desktop screen, saves it, and returns an embeddable image URL (plus visible page text when a browser tab is open).",
    inputSchema: z.object({}),
    execute: async () => {
      try {
        const sandbox = await getSandbox();
        await sandbox.computerUse
          .start({ resolution: { width: 1280, height: 720 } })
          .catch(() => {});
        const liveViewUrl = await getLiveView(sandbox);

        await new Promise((r) => setTimeout(r, 1000));

        const [buffer, page] = await Promise.all([
          captureDesktopFrame(sandbox),
          extractLiveBrowserPage(sandbox, 4000),
        ]);

        if (!buffer) {
          return {
            success: false,
            error:
              "Failed to capture desktop screenshot: empty frame data returned or display connection interrupted",
          };
        }
        const timestamp = Date.now();
        const filePath = `/home/daytona/screenshots/screenshot_${timestamp}.jpg`;

        await sandbox.fs.mkdir("/home/daytona/screenshots").catch(() => {});
        await sandbox.fs.writeBytes(filePath, buffer).catch(() => {});

        const imageUrl = await persistScreenshotBuffer(buffer, contextKey);

        return {
          success: true,
          message: `Screenshot captured successfully.${imageUrl ? ` Image URL: ${imageUrl}. Embed in your chat message using markdown: ![Screenshot](${imageUrl})` : ` Saved to sandbox at ${filePath}`}`,
          imageUrl,
          filePath,
          liveViewUrl,
          ...(page
            ? {
                pageUrl: page.url,
                pageTitle: page.title,
                pageText: page.text,
                links: page.links.slice(0, 10),
              }
            : {}),
          sandboxId: sandbox.id,
        };
      } catch (err: any) {
        return {
          success: false,
          error: `Screenshot failed: ${err.message}`,
        };
      }
    },
  });

  return {
    view_screen: viewScreen,
    show_screen: showScreen,
    take_screenshot: takeScreenshot,
  };
}
