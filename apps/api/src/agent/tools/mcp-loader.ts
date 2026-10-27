import {
  Client,
  StreamableHTTPClientTransport,
} from "@modelcontextprotocol/client";
import { jsonSchema, tool } from "ai";

export async function loadMcpTools(
  allConfigs: Array<{
    enabled: boolean;
    provider: string;
    toolName: string;
    config: unknown;
  }>,
): Promise<{
  tools: Record<string, any>;
  cleanupTasks: Array<() => Promise<void>>;
}> {
  const tools: Record<string, any> = {};
  const cleanupTasks: Array<() => Promise<void>> = [];

  for (const config of allConfigs) {
    if (!config.enabled || config.provider !== "mcp") continue;

    const mcpConfig = config.config as { url?: string } | null;
    if (!mcpConfig?.url) {
      throw new Error(
        `MCP tool '${config.toolName}' requires a server URL in configuration`,
      );
    }

    const client = new Client({
      name: "kairobot-agent",
      version: "1.0.0",
    });

    const transport = new StreamableHTTPClientTransport(new URL(mcpConfig.url));
    await client.connect(transport);
    cleanupTasks.push(async () => {
      try {
        await client.close();
      } catch {}
    });

    const { tools: mcpToolsList } = await client.listTools();
    const targetMcpTool = mcpToolsList.find((t) => t.name === config.toolName);

    if (targetMcpTool) {
      tools[config.toolName] = tool({
        description: targetMcpTool.description ?? "",
        inputSchema: jsonSchema(targetMcpTool.inputSchema as any),
        execute: async (args: any) => {
          return await client.callTool({
            name: targetMcpTool.name,
            arguments: args,
          });
        },
      });
    }
  }

  return { tools, cleanupTasks };
}
