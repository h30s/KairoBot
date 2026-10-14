import { tool } from "ai";
import { z } from "zod";
import { getMimeTypeForExtension } from "../../lib/mime.js";
import type { DaytonaSandboxContext } from "./context.js";

function toAbsolutePath(inputPath: string): string {
  const trimmed = (inputPath || "").trim();
  if (!trimmed || trimmed === ".") return "/home/daytona";
  if (trimmed.startsWith("/")) return trimmed;
  if (trimmed.startsWith("~/")) return `/home/daytona/${trimmed.slice(2)}`;
  return `/home/daytona/${trimmed.replace(/^\.\//, "")}`;
}

export function createDaytonaFileSystemTools(
  ctx: DaytonaSandboxContext,
): Record<string, any> {
  const { getSandbox, options } = ctx;
  const { agentId } = options;

  const bash = tool({
    description:
      "Executes shell commands in the agent's Daytona sandbox terminal. Returns stdout, stderr, and exit code. Use for installing packages, running scripts, compiling code, checking logs, and managing processes.",
    inputSchema: z.object({
      command: z.string().describe("The shell command to run in the sandbox"),
      cwd: z
        .string()
        .optional()
        .describe("Working directory for command execution"),
      timeoutSeconds: z
        .number()
        .default(60)
        .describe("Execution timeout in seconds"),
    }),
    execute: async ({ command, cwd, timeoutSeconds }) => {
      try {
        const sandbox = await getSandbox();
        const res = await sandbox.process.run(command, {
          ...(cwd ? { cwd: toAbsolutePath(cwd) } : {}),
          timeoutSeconds,
        });

        return {
          success: res.exitCode === 0,
          exitCode: res.exitCode,
          result: res.output,
          sandboxId: sandbox.id,
        };
      } catch (err: any) {
        return {
          success: false,
          error: `Bash command failed: ${err.message}`,
        };
      }
    },
  });

  const readFile = tool({
    description:
      "Reads the content of a file from the Daytona sandbox filesystem.",
    inputSchema: z.object({
      path: z
        .string()
        .describe("Relative or absolute path to the file inside the sandbox"),
    }),
    execute: async ({ path }) => {
      try {
        const sandbox = await getSandbox();
        const absPath = toAbsolutePath(path);
        const bytes = await sandbox.fs.readBytes(absPath);
        const buffer = Buffer.from(bytes);
        const content = buffer.toString("utf-8");

        return {
          success: true,
          path: absPath,
          content,
          sizeBytes: buffer.length,
          sandboxId: sandbox.id,
        };
      } catch (err: any) {
        return {
          success: false,
          error: `Failed to read file '${path}': ${err.message}`,
        };
      }
    },
  });

  const writeFile = tool({
    description:
      "Writes text content to a file in the Daytona sandbox filesystem. Creates parent directories if needed.",
    inputSchema: z.object({
      path: z
        .string()
        .describe(
          "Relative or absolute path of the file to create or overwrite",
        ),
      content: z
        .string()
        .describe("The full text content to write into the file"),
    }),
    execute: async ({ path, content }) => {
      try {
        const sandbox = await getSandbox();
        const absPath = toAbsolutePath(path);
        const parentDir = absPath.slice(0, absPath.lastIndexOf("/"));
        if (parentDir && parentDir !== "/") {
          await sandbox.fs.mkdir(parentDir).catch(() => {});
        }
        const buffer = Buffer.from(content, "utf-8");
        await sandbox.fs.writeBytes(absPath, buffer);

        return {
          success: true,
          message: `Successfully wrote ${buffer.length} bytes to '${absPath}'`,
          path: absPath,
          sandboxId: sandbox.id,
        };
      } catch (err: any) {
        return {
          success: false,
          error: `Failed to write file '${path}': ${err.message}`,
        };
      }
    },
  });

