import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const seedLinks = readFileSync(path.resolve(__dirname, "../apps/web/.seed-links.txt"), "utf8")
  .split("\n")
  .filter((l) => l.length > 0);
const classicGuestLink = seedLinks.find((l) => l.startsWith("/thiep/minh-huong?g="))!;

// Smoke M1: render 3 template, RSVP qua UI, admin thấy response, guest token giả vẫn ổn.
test.describe.configure({ mode: "serial" });

// IP riêng mỗi lượt chạy suite — không dính rate-limit bucket của các lần chạy trước
test.use({
  extraHTTPHeaders: {
    "x-forwarded-for": `10.7.${Math.floor(Math.random() * 200) + 2}.${Math.floor(Math.random() * 200) + 2}`,
  },
});

for (const slug of ["minh-huong", "minh-huong-modern", "minh-huong-korea"]) {
  test(`render ${slug} với tên cặp + form RSVP`, async ({ page }) => {
    await page.goto(`/thiep/${slug}`);
    await expect(page.getByText("Minh")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Xác nhận tham dự" })).toBeVisible();
  });
}

test("submit RSVP qua UI form → thông báo thành công", async ({ page }) => {
  await page.goto("/thiep/minh-huong");
  await page.getByPlaceholder("Tên của bạn").first().fill("Bác Ba");
  await page.getByRole("button", { name: "Xác nhận tham dự" }).click();
  await expect(page.getByText("Đã gửi, cảm ơn bạn!")).toBeVisible();
});

test("admin đăng nhập → dashboard thấy thiệp → trang RSVP thấy response + summary", async ({ page }) => {
  await page.request.post("/api/admin/login", {
    data: { email: "admin@example.com", password: "dev-mat-khau-123456" },
  });
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Danh sách thiệp" })).toBeVisible();
  await expect(page.getByText("minh-huong", { exact: false }).first()).toBeVisible();

  // mở đúng dòng thiệp classic (không khớp nhầm modern/korea)
  await page.goto("/admin");
  const classicRow = page
    .locator("tr")
    .filter({ has: page.locator("code", { hasText: /^\/thiep\/minh-huong$/ }) });
  await classicRow.getByRole("link", { name: "RSVP" }).click();
  await expect(page.getByText("Sẽ đến").first()).toBeVisible();
  await expect(page.getByText("Bác Ba").first()).toBeVisible();
});

test("guest link → RSVP ghi nhận khách mời, latest-wins đếm 1 (C1)", async ({ page }) => {
  await page.request.post("/api/admin/login", {
    data: { email: "admin@example.com", password: "dev-mat-khau-123456" },
  });
  await page.goto(classicGuestLink);
  await expect(page.getByText("Kính gửi")).toBeVisible();
  await page.getByPlaceholder("Tên của bạn").first().fill("Bác Hùng");
  await page.getByRole("button", { name: "Xác nhận tham dự" }).click();
  await expect(page.getByText("Đã gửi, cảm ơn bạn!")).toBeVisible();
  // gửi lần 2 (double-tap thật): đổi sang không đến — summary phải không đếm kép
  await page.locator("select").selectOption("no");
  await page.getByRole("button", { name: "Xác nhận tham dự" }).click();
  await expect(page.getByText("Đã gửi, cảm ơn bạn!")).toBeVisible();

  await page.goto("/admin");
  const classicRow = page
    .locator("tr")
    .filter({ has: page.locator("code", { hasText: /^\/thiep\/minh-huong$/ }) });
  await classicRow.getByRole("link", { name: "RSVP" }).click();
  const guestRow = page.locator("tr", { hasText: "Bác Hùng" });
  await expect(guestRow).toHaveCount(1); // latest-wins: chỉ 1 row dù gửi 2 lần
  await expect(guestRow).toContainText("khách mời"); // C1: token phải đi kèm RSVP
  await expect(guestRow).toContainText("Vắng"); // giá trị mới nhất thắng
});

test("guest token giả → trang vẫn mở, không hiện lời chào khách mời", async ({ page }) => {
  await page.goto("/thiep/minh-huong?g=token-gia-ma");
  await expect(page.getByRole("heading", { name: "Xác nhận tham dự" })).toBeVisible();
  await expect(page.getByText("Kính gửi")).toHaveCount(0);
});
