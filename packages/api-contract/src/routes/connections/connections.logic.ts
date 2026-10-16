import { Composio } from "@composio/core";
import { connections, db } from "@kairobot/db";
import { and, desc, eq, ne } from "drizzle-orm";
import { getEffectiveComposioConfig } from "../api-keys/tool-keys.js";

export async function listConnections(userId: string) {
  const userConnections = await db
    .select()
    .from(connections)
    .where(
      and(eq(connections.userId, userId), ne(connections.provider, "composio")),
    )
    .orderBy(desc(connections.createdAt));

  const { apiKey } = await getEffectiveComposioConfig(userId);
  if (apiKey && userConnections.length > 0) {
    const composio = new Composio({ apiKey });
    try {
      const composioAccounts = await composio.connectedAccounts.list({
        userIds: [userId],
      });
      const activeAccountIds = new Set(
        (composioAccounts.items ?? [])
          .filter((a: any) => a.status === "ACTIVE")
          .map((a: any) => a.id),
      );

      for (const conn of userConnections) {
        const isActive = activeAccountIds.has(conn.externalAccountId);
        const shouldBeStatus = isActive ? "active" : "disconnected";

        if (conn.status !== shouldBeStatus) {
          await db
            .update(connections)
            .set({ status: shouldBeStatus, updatedAt: new Date() })
            .where(eq(connections.id, conn.id));
          (conn as any).status = shouldBeStatus;
        }
      }
    } catch {
    }
  }

  return { connections: userConnections };
}

export async function getConnection(id: string, userId: string) {
  const [connection] = await db
    .select()
    .from(connections)
    .where(and(eq(connections.id, id), eq(connections.userId, userId)));

  if (!connection) {
    return null;
  }

  return { connection };
}

export async function createConnection(
  userId: string,
  data: { provider: string; externalAccountId: string; metadata?: any },
) {
  const [connection] = await db
    .insert(connections)
    .values({
      userId,
      provider: data.provider,
      externalAccountId: data.externalAccountId,
      status: "active",
      metadata: data.metadata ?? null,
    })
    .onConflictDoUpdate({
      target: [
        connections.userId,
        connections.provider,
        connections.externalAccountId,
      ],
      set: {
        status: "active",
        metadata: data.metadata ?? null,
        updatedAt: new Date(),
      },
    })
    .returning();

  return { connection };
}

export async function deleteConnection(id: string, userId: string) {
  const [deleted] = await db
    .delete(connections)
    .where(and(eq(connections.id, id), eq(connections.userId, userId)))
    .returning();

  if (!deleted) {
    return null;
  }

  return { connection: deleted };
}

export async function initiateConnection(userId: string, appName: string) {
  const { apiKey } = await getEffectiveComposioConfig(userId);
  if (!apiKey) {
    throw new Error(
      "Composio API key is required for connecting apps. Open Settings → Setup guide to add your free Composio Platform key (ak_…).",
    );
  }

