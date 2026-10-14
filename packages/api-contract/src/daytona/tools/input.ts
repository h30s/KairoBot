import { tool } from "ai";
import { z } from "zod";
import type { DaytonaSandboxContext } from "./context.js";

export function createDaytonaInputTools(
  ctx: DaytonaSandboxContext,
): Record<string, any> {
  const { getSandbox, getLiveView } = ctx;

  const mouseClick = tool({
    description:
      "Clicks the mouse at specified desktop screen coordinates (x, y) or clicks an accessibility element in the Daytona desktop.",
    inputSchema: z.object({
      x: z.number().optional().describe("X screen coordinate (e.g. 0 to 1280)"),
      y: z.number().optional().describe("Y screen coordinate (e.g. 0 to 720)"),
      button: z
        .enum(["left", "right", "middle"])
        .default("left")
        .describe("Mouse button to click"),
      doubleClick: z
        .boolean()
        .default(false)
        .describe("Perform a double click"),
      elementName: z
        .string()
        .optional()
        .describe(
          "Accessible UI element name to find and click via AT-SPI accessibility tree",
        ),
    }),
    execute: async ({ x, y, button, doubleClick, elementName }) => {
      try {
        const sandbox = await getSandbox();
        await sandbox.computerUse
          .start({ resolution: { width: 1280, height: 720 } })
          .catch(() => {});

        const liveViewUrl = await getLiveView(sandbox);

        if (x !== undefined && y !== undefined) {
          await sandbox.computerUse.mouse.click({
            x,
            y,
            button,
            double: doubleClick,
          });
          return {
            success: true,
            message: `Mouse ${doubleClick ? "double-" : ""}${button}-clicked at (${x}, ${y})`,
            liveViewUrl,
            sandboxId: sandbox.id,
          };
        }

        if (elementName) {
          const nodes = await sandbox.computerUse.a11y.find({
            scope: "all",
            name: elementName,
            nameMatch: "substring",
            limit: 1,
          });
          const node = nodes.matches?.[0];
          if (node?.id) {
            await sandbox.computerUse.a11y.invoke({
              id: node.id,
              action: "click",
            });
            return {
              success: true,
              message: `Clicked accessibility element '${elementName}' (ID: ${node.id})`,
              liveViewUrl,
              sandboxId: sandbox.id,
            };
          }
          return {
            success: false,
            error: `Element '${elementName}' not found in desktop accessibility tree`,
            liveViewUrl,
          };
        }

        return {
          success: false,
          error: "Either coordinates (x, y) or elementName must be specified",
        };
      } catch (err: any) {
        return {
          success: false,
          error: `Mouse click failed: ${err.message}`,
        };
      }
    },
  });

