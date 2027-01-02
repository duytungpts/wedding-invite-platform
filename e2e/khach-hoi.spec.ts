import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { ADMIN, CENTRAL_TOKEN, env, PHOTOS } from "./env";

// Khách hỏi từ thiệp (AC23), nhắc khách chưa trả lời (AC24), báo cáo tháng (AC27).
test.describe.configure({ mode: "serial" });

const COUPLE = "Bảo Trâm và Gia Huy";
let id = "";
let slug = "";
let cover = "";
let revision = 1;
const keys: Record<string, string> = {};

const content = (studio: boolean) => ({
  schemaVersion: 1,
  couple: { weddingDate: "2027-08-08", bride: { name: "Bảo Trâm" }, groom: { name: "Gia Huy" } },
  events: [{ label: "Lễ cưới", date: "2027-08-08", time: "11:00", venue: "Nhà hàng Sông Hàn", address: "1 Bạch Đằng, Đà Nẵng" }],
  message: "Mời bạn đến dự.",
  photos: [{ assetId: cover, role: "cover" }],
  style: { mode: "photo" },
  gift: [],
  music: "none",
  show: { countdown: false, wishes: true, studio },
});
const admin = (page: Page) => page.request.post("/api/admin/login", { data: ADMIN });

async function publish(page: Page, studio: boolean) {
  const saved = await page.request.put(`/api/admin/invitations/${id}/draft`, { data: { revision, templateId: "khoi-mau", content: content(studio) } });
  expect(await saved.json()).toMatchObject({ revision: revision + 1 });
  revision++;
  const res = await page.request.post(`/api/admin/invitations/${id}/publish`, { data: { revision } });
  expect(res.ok(), await res.text()).toBe(true);
}

test("để lại số ở cuối thiệp: chưa đồng ý thì không gửi, đồng ý thì studio thấy đúng thiệp nguồn", async ({ page }) => {
  await admin(page);
  const made = await page.request.post("/api/admin/invitations", { data: { brideName: "Bảo Trâm", groomName: "Gia Huy", weddingDate: "2027-08-08", templateId: "khoi-mau" } });
  id = (await made.json()).invitationId;
  const photo = await page.request.post(`/api/admin/invitations/${id}/media`, { multipart: { file: { name: "bia.webp", mimeType: "image/webp", buffer: readFileSync(`${PHOTOS}/vay-bia.webp`) } } });
  cover = (await photo.json()).photo.id;
  await publish(page, true);
  await page.request.post(`/api/admin/invitations/${id}/guests`, { data: { names: "Mai Anh\nBác Hùng\nCô Lan" } });
  await page.goto(`/admin/invitations/${id}/khach`);
  slug = (await page.locator(".url").textContent())!;
  for (const name of ["Mai Anh", "Bác Hùng", "Cô Lan"]) keys[name] = (await page.locator("tr", { hasText: name }).getAttribute("data-guest-key"))!;

  await page.goto("/admin/khach-hoi");
  await expect(page.getByText("Chưa có khách hỏi")).toBeVisible();

  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(`${slug}?k=${keys["Mai Anh"]}`);
  await page.getByRole("button", { name: "Nhờ studio làm thiệp cho tôi" }).click();
  const box = page.getByRole("dialog");
  await expect(box.getByLabel("Tên của bạn")).toHaveValue("Mai Anh");
  const send = box.getByRole("button", { name: "Gửi cho studio" });
  await box.getByLabel("Số điện thoại", { exact: true }).fill("091234");
  await send.click();
  await expect(box.getByRole("status")).toHaveText("Nhập số điện thoại đủ 10 số.");
  await box.getByLabel("Số điện thoại", { exact: true }).fill("0912 345 678");
  await expect(box.getByRole("checkbox")).not.toBeChecked();
  await send.click();
  await expect(box.getByRole("status")).toHaveText("Đánh dấu đồng ý để studio được gọi lại.");
  // Gọi thẳng máy chủ mà không đồng ý cũng không được
  const sneaky = await page.request.post(`/api/invitations/${slug.split("/").pop()}/lead`, { data: { name: "A", phone: "0912345678", agreed: false } });
  expect(sneaky.status()).toBe(400);
  await box.getByRole("checkbox").check();
  await send.click();
  await expect(box.getByRole("status")).toHaveText("Đã gửi. Studio sẽ gọi lại cho bạn.");
  await expect(send).toBeDisabled();

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/admin/khach-hoi");
  const rows = page.getByTestId("leads").locator("tbody tr");
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("Mai Anh");
  await expect(rows).toContainText("0912 345 678");
  await expect(rows).toContainText(`Thiệp ${COUPLE}`);
});

test("ba khách, một người trả lời: còn hai người cần nhắc, tin nhắn đúng tên và link", async ({ page }) => {
  const rsvp = await page.request.post(`/api/invitations/${slug.split("/").pop()}/rsvp`, { data: { senderName: "Mai Anh", attending: true, partySize: 2, guestKey: keys["Mai Anh"] } });
  expect(rsvp.ok()).toBe(true);
  await admin(page);
  await page.goto(`/admin/invitations/${id}/phan-hoi`);
  await expect(page.getByRole("heading", { name: "Khách chưa trả lời (2)" })).toBeVisible();
  await page.locator("tr", { hasText: "Bác Hùng" }).getByRole("button", { name: "Chép tin nhắn nhắc" }).click();
  await expect(page.getByText("Đã chép tin nhắn cho Bác Hùng.")).toBeVisible();
  const message = await page.evaluate(() => navigator.clipboard.readText());
  expect(message).toContain(`Chào Bác Hùng, ${COUPLE}`);
  expect(message).toContain(`${slug}?k=${keys["Bác Hùng"]}`);
});

test("báo cáo tháng này khớp, tháng khác thì trống", async ({ page }) => {
  await admin(page);
  await page.goto("/admin/bao-cao");
  const row = page.getByTestId("report-cards").locator("tr", { hasText: COUPLE });
  await expect(row).toContainText("Xuất bản trong tháng này");
  await expect(row.locator("td").nth(1)).toHaveText("1");
  await expect(row.locator("td").nth(2)).toHaveText("1");
  await expect(page.getByTestId("report-leads").locator("td")).toHaveText(["Website", "0", "Cuối thiệp cưới", "1"]);
  const total = async (column: number) => (await page.getByTestId("report-cards").locator(`tbody td:nth-child(${column})`).allTextContents()).reduce((a, b) => a + Number(b), 0);
  expect(await page.locator(".stats b").nth(1).textContent()).toBe(String(await total(2)));
  expect(await page.locator(".stats b").nth(2).textContent()).toBe(String(await total(3)));

  await page.getByLabel("Chọn tháng").selectOption({ index: 11 });
  await expect(page.getByText("Chưa có dữ liệu trong tháng này")).toBeVisible();
  await page.goto("/admin/bao-cao?thang=2099-13");
  await expect(page.getByTestId("report-cards")).toBeVisible();
});

test("site bị khóa: khách vẫn để lại số được, studio vẫn xem được khách hỏi và báo cáo", async ({ page }) => {
  const block = (blocked: boolean) =>
    fetch(`${env.LICENSE_WORKER_URL}/v1/admin/agencies/${env.AGENCY_ID}/block`, { method: "POST", headers: { Authorization: `Bearer ${CENTRAL_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ blocked }) });
  await admin(page);
  expect((await block(true)).ok).toBe(true);
  try {
    await page.goto("/admin");
    await expect(async () => {
      await page.reload();
      await expect(page.getByText("Site đã hết hạn", { exact: false })).toBeVisible({ timeout: 500 });
    }).toPass();
    const res = await page.request.post(`/api/invitations/${slug.split("/").pop()}/lead`, { data: { name: "Chị Hoa", phone: "0987654321", agreed: true } });
    expect(res.status()).toBe(200);
    await page.goto("/admin/khach-hoi");
    await expect(page.getByTestId("leads")).toContainText("Chị Hoa");
    await page.goto("/admin/bao-cao");
    await expect(page.getByTestId("report-leads").locator("td").nth(3)).toHaveText("2");
  } finally {
    await block(false);
  }
  await expect(async () => {
    await page.goto("/admin");
    await expect(page.getByText("Site đã hết hạn", { exact: false })).toHaveCount(0, { timeout: 500 });
  }).toPass();
});

test("tắt tên studio thì thiệp không còn nút, máy chủ cũng không nhận", async ({ page }) => {
  await admin(page);
  await publish(page, false);
  await page.goto(slug);
  await expect(page.getByRole("button", { name: "Xác nhận tham dự" })).toBeAttached();
  await expect(page.getByRole("button", { name: "Nhờ studio làm thiệp cho tôi" })).toHaveCount(0);
  const res = await page.request.post(`/api/invitations/${slug.split("/").pop()}/lead`, { data: { name: "A", phone: "0912345678", agreed: true } });
  expect(res.status()).toBe(404);
});
