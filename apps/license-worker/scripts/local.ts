import { mkdirSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { handle } from "../src/index.ts";
import { openLocalDb } from "./sqlite.ts";

// Chạy dịch vụ trung tâm trên máy, dữ liệu nằm trong một tệp SQLite. Bản thật chạy trên Cloudflare.
const token = process.env.ADMIN_API_TOKEN;
if (!token) throw new Error("Thiếu ADMIN_API_TOKEN");
const file = path.resolve(process.env.CENTRAL_DB ?? ".data/trung-tam.sqlite");
const port = Number(process.env.PORT ?? 8787);
mkdirSync(path.dirname(file), { recursive: true });
const env = { DB: openLocalDb(file), ADMIN_API_TOKEN: token };

createServer(async (req, res) => {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  const reply = await handle(
    new Request(`http://localhost:${port}${req.url}`, {
      method: req.method!,
      headers: Object.entries(req.headers).map(([k, v]): [string, string] => [k, String(v)]),
      ...(chunks.length ? { body: Buffer.concat(chunks) } : {}),
    }),
    env,
  );
  res.writeHead(reply.status, Object.fromEntries(reply.headers));
  res.end(await reply.text());
}).listen(port, "127.0.0.1", () => console.log(`Dịch vụ trung tâm: http://localhost:${port}`));
