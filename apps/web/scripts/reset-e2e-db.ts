import postgres from "postgres";

// Xóa rồi tạo lại cơ sở dữ liệu của bài kiểm tra toàn luồng. Chỉ nhận tên kết thúc bằng _e2e.
const url = new URL(process.env.DATABASE_URL!);
const name = url.pathname.slice(1);
if (!/^[a-z0-9_]+_e2e$/.test(name)) throw new Error(`Không xóa cơ sở dữ liệu "${name}"`);
url.pathname = "/postgres";
const sql = postgres(url.href, { max: 1 });
await sql.unsafe(`drop database if exists ${name} with (force)`);
await sql.unsafe(`create database ${name}`);
await sql.end();
