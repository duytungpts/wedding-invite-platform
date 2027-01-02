import { expect, test, type Page } from "@playwright/test";
import { startCentral, stopCentral } from "./central";
import { ADMIN, env, OPS_PORT, OPS_TOKEN } from "./env";

// Chạy đầu tiên: đại lý bắt đầu ở gói Basic, mẫu Khối màu cần gói Pro. Cuối tệp đại lý ở gói Pro.
const OPS = `http://localhost:${OPS_PORT}`;
const AGENCY = `${OPS}/agencies/${env.AGENCY_ID}`;
const newCard = { brideName: "Lan", groomName: "Huy", weddingDate: "2027-09-09", templateId: "khoi-mau" };

async function loginOps(page: Page) {
  await page.goto(`${OPS}/login`);
  await page.getByLabel("Mã quản trị").fill(OPS_TOKEN);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page.getByRole("heading", { name: "Đại lý", exact: true })).toBeVisible();
}

const shownOnSite = async (page: Page) => {
  await page.goto("/mau-thiep");
  return page.locator('[data-template-id="khoi-mau"]').count();
};

test("chưa đăng nhập thì không vào được site chính", async ({ page }) => {
  await page.goto(AGENCY);
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Mã quản trị").fill("sai-ma");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page.getByText("Mã quản trị chưa đúng.")).toBeVisible();
});

test("gói Basic không thấy và không tạo được mẫu của gói Pro", async ({ page }) => {
  await expect.poll(() => shownOnSite(page)).toBe(0);
  expect((await page.goto("/mau-thiep/khoi-mau"))?.status()).toBe(404);
  await page.request.post("/api/admin/login", { data: ADMIN });
  expect((await page.request.post("/api/admin/invitations", { data: newCard })).status()).toBe(403);
});

test("bàn giao site chỉ khi kiểm tra đạt", async ({ page }) => {
  await loginOps(page);
  await page.getByRole("link", { name: "Thêm đại lý" }).click();
  await page.getByLabel("Tên đại lý").fill("Studio Mới");
  await page.getByLabel("Tên miền").fill("studiomoi.invalid");
  await page.getByLabel("Email quản trị của đại lý").fill("moi@example.com");
  await page.getByRole("button", { name: "Tạo hồ sơ" }).click();
  await expect(page.getByRole("heading", { name: "Studio Mới" })).toBeVisible();
  await expect(page.locator(".cmd")).toContainText("site.sh create");
  await page.getByRole("button", { name: /đánh dấu bàn giao/ }).click();
  await expect(page.getByText("Site chưa sẵn sàng nên chưa đánh dấu bàn giao.")).toBeVisible({ timeout: 15_000 });

  await page.goto(AGENCY);
  await page.getByRole("button", { name: "Kiểm tra site" }).click();
  await expect(page.locator(".checks .ok")).toHaveCount(3);
  await page.getByRole("button", { name: /đánh dấu bàn giao/ }).click();
  await expect(page.getByRole("heading", { name: "Tạo site" })).toHaveCount(0);
});

test("trung tâm mất kết nối: báo lỗi, thử lại được, nâng gói thì site có mẫu mới", async ({ page }) => {
  await loginOps(page);
  await page.goto(AGENCY);
  stopCentral();
  await page.getByLabel("Đổi gói").selectOption("pro");
  await page.getByRole("button", { name: "Lưu gói" }).click();
  await expect(page.getByText("Không kết nối được dịch vụ trung tâm nên chưa lưu.")).toBeVisible();
  await startCentral();
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.getByText("Gói hiện tại là Pro.")).toBeVisible();
  await expect.poll(() => shownOnSite(page)).toBe(1);

  // Đã có quyền rồi thì mất kết nối không làm mất mẫu
  stopCentral();
  await page.waitForTimeout(2500);
  expect(await shownOnSite(page)).toBe(1);
  await page.goto(`${OPS}/`);
  await expect(page.getByText("Không kết nối được dịch vụ trung tâm")).toBeVisible();
  await startCentral();
});

test("khóa site: không tạo được thiệp, website vẫn mở; mở lại thì dùng tiếp", async ({ page }) => {
  await loginOps(page);
  await page.goto(AGENCY);
  page.on("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Khóa site" }).click();
  await expect(page.getByText("Đã khóa.")).toBeVisible();
  await page.request.post("/api/admin/login", { data: ADMIN });
  await expect.poll(async () => (await page.request.post("/api/admin/invitations", { data: newCard })).status()).toBe(403);
  expect((await page.request.get("/")).status()).toBe(200);
  await page.getByRole("button", { name: "Mở lại site" }).click();
  await expect(page.getByText("Đã mở lại.")).toBeVisible();
  await expect.poll(async () => (await page.request.put("/api/admin/templates/khoi-mau", { data: { visible: true } })).status()).toBe(200);
});

test("hạ gói chờ đến kỳ gia hạn", async ({ page }) => {
  await loginOps(page);
  await page.goto(AGENCY);
  await page.getByLabel("Đổi gói").selectOption("basic");
  await page.getByRole("button", { name: "Lưu gói" }).click();
  await expect(page.getByText("Sẽ chuyển xuống Basic khi gia hạn.")).toBeVisible();
  await page.waitForTimeout(1500);
  expect(await shownOnSite(page)).toBe(1);
  await page.goto(AGENCY);
  await page.getByLabel("Đổi gói").selectOption("pro");
  await page.getByRole("button", { name: "Lưu gói" }).click();
  await expect(page.getByText("Gói hiện tại là Pro.")).toBeVisible();
});
