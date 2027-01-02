import { CreateAdminUser } from "@wedding/core";
import { getContainer } from "../src/composition";
import { loadEnvLocal } from "./load-env";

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
