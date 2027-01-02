import { randomBytes } from "node:crypto";
import { AgencyProfile, BrandTokens, CreateAdminUser } from "@wedding/core";
import { getContainer } from "../src/composition";

// Bước cuối khi tạo site: tên studio, tài khoản quản trị. Do infra/scripts/site.sh gọi.
// Chạy lại không đổi thông tin đã có.
const { SITE_NAME: name, ADMIN_EMAIL: email, SITE_DOMAIN: domain } = process.env;
if (!name || !email) throw new Error("Thiếu SITE_NAME hoặc ADMIN_EMAIL");

const c = getContainer();
if (!(await c.agencyProfile.get()).name) {
  await c.agencyProfile.save(
    AgencyProfile.from({
      agencyId: c.agencyId,
      name,
      logoKey: null,
      brand: BrandTokens.from("#a63d5f", "#221b1e"),
      hiddenTemplates: [],
      domain: domain ?? null,
    }),
  );
}
if (await c.adminUsers.findByEmail(email)) {
  console.log(`Tài khoản ${email} đã có, giữ nguyên.`);
} else {
  const password = randomBytes(12).toString("base64url");
  await new CreateAdminUser({ users: c.adminUsers, hasher: c.hasher, makeId: () => crypto.randomUUID() }).execute({ agencyId: c.agencyId, email, password });
  console.log(`Tài khoản quản trị: ${email}\nMật khẩu (chỉ hiện một lần): ${password}`);
}
await c.sql.end();
