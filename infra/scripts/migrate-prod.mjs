import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("[migrate] Thiếu DATABASE_URL");
  process.exit(1);
}

const migrationsFolder = process.env.MIGRATIONS_DIR ?? "/app/apps/web/src/db/migrations";
const client = postgres(url, { prepare: false, max: 1 });
const db = drizzle(client);

try {
  await migrate(db, { migrationsFolder });
  console.log(`[migrate] OK (${migrationsFolder})`);
} finally {
  await client.end();
}
