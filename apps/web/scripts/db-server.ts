import EmbeddedPostgres from "embedded-postgres";
import postgres from "postgres";

// Bootstrap Postgres nhúng cho dev + contract test (không cần Docker/quyền admin).
// Data nằm ở apps/web/.pgdata (git-ignored). Cổng 5433 tránh đụng PG hệ thống nếu có.

async function main() {
  const pg = new EmbeddedPostgres({
    databaseDir: ".pgdata",
    user: "wedding",
    password: "wedding",
    port: 5433,
    persistent: true,
    // Windows mặc định WIN1252 — ép UTF8 để tiếng Việt vào được DB
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
  });

  try {
    await pg.initialise();
  } catch {
    // datadir đã initialise từ lần chạy trước — bỏ qua
  }
  await pg.start();

  // Tạo app databases qua DB hệ thống `postgres` (getPgClient mặc định nối DB theo user → không dùng).
  const admin = postgres("postgres://wedding:wedding@localhost:5433/postgres", {
    prepare: false,
    max: 1,
    onnotice: () => {},
  });
  for (const db of ["wedding", "wedding_test"]) {
    const rows = await admin`select 1 from pg_database where datname = ${db}`;
    if (rows.length === 0) {
      await admin.unsafe(`CREATE DATABASE ${db}`);
      console.log(`Đã tạo database ${db}`);
    }
  }
  await admin.end();

  console.log("Embedded Postgres đang chạy tại postgres://localhost:5433 (wedding, wedding_test). Ctrl+C để dừng.");
  setInterval(() => {}, 1 << 30);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
