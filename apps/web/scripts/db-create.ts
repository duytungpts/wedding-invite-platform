import postgres from "postgres";

// Tạo database wedding + wedding_test trên server Postgres đang chạy (cổng 5433).
// Kết nối vào DB hệ thống `postgres` để chạy CREATE DATABASE.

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
  } else {
    console.log(`Database ${db} đã có sẵn`);
  }
}

await admin.end();
console.log("Xong.");
