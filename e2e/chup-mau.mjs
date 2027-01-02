// Chụp ảnh giới thiệu cho từng mẫu thiệp. Chạy lại khi thêm mẫu hoặc đổi thiết kế mẫu.
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... node e2e/chup-mau.mjs http://localhost:3100 khoi-mau thu-son ...
// Ghi ra: <mẫu>.jpg (phần đầu thiệp, 3:4) và <mẫu>-dai.webp (phần lớn tấm thiệp, để cuộn trong khung).
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const sharp = createRequire(new URL("../apps/web/package.json", import.meta.url))("sharp");
const out = fileURLToPath(new URL("../apps/web/public/templates/", import.meta.url));
const ops = fileURLToPath(new URL("../apps/ops/public/templates/", import.meta.url));
const [site, ...ids] = process.argv.slice(2);
const WIDTH = 390, LENGTH = 3400;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 844 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
const page = await ctx.newPage();
const login = await page.request.post(`${site}/api/admin/login`, { data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } });
if (!login.ok()) throw new Error("Không đăng nhập được");
for (const id of ids) {
  await page.goto(`${site}/xem-mau/${id}`);
  if (!(await page.locator("#card").count())) throw new Error(`Không mở được mẫu ${id}. Mẫu đã mở bán ở trung tâm chưa?`);
  await page.addStyleTag({ content: ".choose,.nhac,[aria-label*=nhạc]{display:none!important}" });
  await page.evaluate(async () => {
    document.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(500);
  const shot = await page.screenshot({ fullPage: true });
  const { height } = await sharp(shot).metadata();
  await sharp(shot).extract({ left: 0, top: 0, width: WIDTH * 2, height: Math.min(LENGTH * 2, height) }).resize({ width: 480 }).webp({ quality: 72 }).toFile(`${out}${id}-dai.webp`);
  const cover = sharp(shot).extract({ left: 0, top: 0, width: WIDTH * 2, height: Math.round((WIDTH * 2 * 4) / 3) });
  await cover.clone().resize({ width: 480 }).jpeg({ quality: 82 }).toFile(`${out}${id}.jpg`);
  await cover.clone().resize({ width: 168 }).jpeg({ quality: 80 }).toFile(`${ops}${id}.jpg`);
  console.log(id, height / 2);
}
await browser.close();
