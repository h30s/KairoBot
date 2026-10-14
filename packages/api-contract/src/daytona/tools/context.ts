import type { Sandbox } from "@daytona/sdk/v2";
import {
  ensureDesktopLiveView,
  getAgentSandbox,
  setActiveDesktopSessionInfo,
} from "../sandbox.js";

export interface CreateDaytonaToolsOptions {
  sandboxId?: string | null;
  agentId?: string;
  agentName?: string;
  userId?: string;
  contextKey: string;
}

export interface DaytonaSandboxContext {
  getSandbox: () => Promise<Sandbox>;
  getLiveView: (sandbox: Sandbox) => Promise<string | undefined>;
  options: CreateDaytonaToolsOptions;
}

export function createDaytonaSandboxContext(
  options: CreateDaytonaToolsOptions,
): DaytonaSandboxContext {
  const {
    sandboxId: initialSandboxId,
    agentId,
    agentName,
    userId,
    contextKey,
  } = options;
  let currentSandboxId = initialSandboxId;

  async function getSandbox(): Promise<Sandbox> {
    if (currentSandboxId) {
      const existingSandbox = await getAgentSandbox(currentSandboxId, userId);
      if (existingSandbox) {
        return existingSandbox;
      }
      console.warn(
        `Daytona sandbox '${currentSandboxId}' not found or unreachable. Attempting auto-recreation...`,
      );
    }

    const effectiveName = agentName || "agent";
    const { createAgentSandboxResult } = await import("../sandbox.js");
    const { sandboxId: newSandboxId, error: createError } =
      await createAgentSandboxResult(effectiveName, userId);

    if (!newSandboxId) {
      throw new Error(
        createError ||
          "Daytona sandbox is not available. Please check your Daytona configuration.",
      );
    }

    currentSandboxId = newSandboxId;

    if (agentId) {
      try {
        const { db, agents } = await import("@kairobot/db");
        const { eq } = await import("drizzle-orm");
        await db
          .update(agents)
          .set({ sandboxId: newSandboxId })
          .where(eq(agents.id, agentId));
      } catch (dbErr) {
        console.warn(
          "Failed to update agent with new Daytona sandbox ID:",
          dbErr,
        );
      }
    }

    const newSandbox = await getAgentSandbox(newSandboxId, userId);
    if (!newSandbox) {
      throw new Error(
        `Failed to connect to newly created Daytona sandbox '${newSandboxId}'.`,
      );
    }

    return newSandbox;
  }

  async function getLiveView(sandbox: Sandbox): Promise<string | undefined> {
    const liveViewUrl = await ensureDesktopLiveView(sandbox);
    if (liveViewUrl) {
      await setActiveDesktopSessionInfo(contextKey, {
        sandboxId: sandbox.id,
        vncUrl: liveViewUrl,
        liveViewUrl,
        liveDebuggerFullscreenUrl: liveViewUrl,
      });
    }
    return liveViewUrl ?? undefined;
  }

  return {
    getSandbox,
    getLiveView,
    options,
  };
}
