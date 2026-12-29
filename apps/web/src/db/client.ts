import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let singleton: ReturnType<typeof createDb> | null = null;

function createDb(url: string) {
  const client = postgres(url, { prepare: false });
  return { sql: client, db: drizzle(client, { schema }) };
}

export function getDb(url?: string) {
  const databaseUrl = url ?? process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("Thiếu DATABASE_URL");
  }
  if (!singleton) {
    singleton = createDb(databaseUrl);
  }
  return singleton;
}

export type Db = ReturnType<typeof getDb>["db"];
