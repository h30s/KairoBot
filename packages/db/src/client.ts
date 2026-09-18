import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schemas/index.js";

function getDatabaseUrl(): string {
  return (
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/kairobot"
  );
}

const client = postgres(getDatabaseUrl(), { prepare: false });

export const db = drizzle(client, { schema });
export type Database = typeof db;
