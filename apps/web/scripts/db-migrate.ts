import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

// Áp migration SQL sinh bởi `drizzle-kit generate` vào DB chỉ định.
// Dùng thay cho `drizzle-kit push` (push bị lỗi silent trên môi trường hiện tại).

const url = process.env.DATABASE_URL ?? "postgres://wedding:wedding@localhost:5433/wedding";
const client = postgres(url, { prepare: false, max: 1 });
const db = drizzle(client);

try {
  await migrate(db, { migrationsFolder: "./src/db/migrations" });
  console.log(`Migrate OK → ${url}`);
} finally {
  await client.end();
}
