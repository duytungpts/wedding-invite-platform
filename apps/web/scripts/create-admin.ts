import { readFileSync } from "node:fs";
import { CreateAdminUser } from "@wedding/core";
import { getContainer } from "../src/composition";

// Nạp apps/web/.env.local nếu có (tsx không tự load như next dev)
function loadEnvLocal() {
  try {
    const text = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (match && process.env[match[1]!] === undefined) {
        process.env[match[1]!] = match[2]!;
      }
    }
  } catch {
    // chưa có .env.local — dùng env từ shell
  }
}

async function main() {
  loadEnvLocal();
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.error("Thiếu ADMIN_EMAIL / ADMIN_PASSWORD (đặt trong apps/web/.env.local)");
    process.exit(1);
  }
  const container = getContainer();
  const create = new CreateAdminUser({ users: container.adminUsers, hasher: container.hasher, makeId: () => crypto.randomUUID() });
  const { id } = await create.execute({ agencyId: container.agencyId, email, password });
  console.log(`Đã tạo admin ${email} (id=${id})`);
  await container.sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
