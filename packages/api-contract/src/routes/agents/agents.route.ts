import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { isUuid } from "../../lib/validation.js";
import { authMiddleware } from "../../middleware/auth.js";
import { handleAgentFiles } from "./agents.files.js";
import {
  createAgent,
  createAgentRun,
  deleteAgent,
  getAgent,
  getAgentSummary,
  getAgentTools,
  listAgents,
  listAvailableModels,
  toggleAgentTool,
  updateAgent,
} from "./agents.logic.js";
import {
  configureToolSchema,
  createAgentRunSchema,
  createAgentSchema,
  updateAgentSchema,
} from "./agents.schema.js";
import { handleAgentStream, handleUserAgentsStream } from "./agents.stream.js";

type Env = {
  Variables: {
    user: { id: string };
  };
};

export const agentsRoute = new Hono<Env>()
  .use("*", authMiddleware)

  .get("/:id/summary", async (c) => {
    const user = c.get("user");
    const id = c.req.param("id");
    if (!isUuid(id)) {
      return c.json({ error: "Invalid agent ID" }, 400);
    }
    const summary = await getAgentSummary(id, user.id);
    if (!summary) {
      return c.json({ error: "Agent not found" }, 404);
    }
    return c.json({ agent: summary });
  })

  .get("/models", async (c) => {
    const user = c.get("user");
    const result = await listAvailableModels(user.id);
    return c.json(result);
  })
  .get("/", async (c) => {
    const user = c.get("user");
    const result = await listAgents(user.id);
    return c.json(result);
  })

  .get("/stream", handleUserAgentsStream)

  .get("/:id", async (c) => {
    const user = c.get("user");
    const id = c.req.param("id");
    if (!isUuid(id)) {
      return c.json({ error: "Invalid agent ID" }, 400);
    }
    const result = await getAgent(id, user.id);
    if (!result) {
      return c.json({ error: "Agent not found" }, 404);
    }
    return c.json(result);
  })
  .patch("/:id", zValidator("json", updateAgentSchema), async (c) => {
    const user = c.get("user");
    const id = c.req.param("id");
    if (!isUuid(id)) {
      return c.json({ error: "Invalid agent ID" }, 400);
    }
    const data = c.req.valid("json");
    const result = await updateAgent(id, user.id, data);
    if (!result) {
      return c.json({ error: "Agent not found" }, 404);
    }
    return c.json(result);
  })
  .get("/:id/tools", async (c) => {
    const user = c.get("user");
