import { expect, test } from "@playwright/test";
import { ADMIN, PHOTOS } from "./env";

test("năm trang của studio mở được, trang mẫu chỉ hiện mẫu đã bật", async ({ page }) => {
  for (const path of ["/", "/mau-thiep", "/cap-doi", "/bang-gia", "/lien-he"]) {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
  }
  await page.goto("/mau-thiep");
  await expect(page.locator("[data-template-id]")).toHaveCount(1);
  await expect(page.locator('[data-template-id="khoi-mau"]')).toBeVisible();
});

test("xem thiệp mẫu, chọn mẫu rồi để lại số, studio thấy mẫu đã chọn", async ({ page }) => {
  await page.goto("/mau-thiep");
  await page.locator('[data-template-id="khoi-mau"]').click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Khối màu");
  const frame = page.frameLocator('iframe[title="Thiệp mẫu"]');
  await expect(frame.locator(".thiep")).toHaveAttribute("data-ready", "1");
  await expect(frame.locator(".choose")).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Đường dẫn trang" })).toContainText("Khối màu");
  await expect(frame.locator("#card")).toContainText("Hẹn gặp bạn");
  const reply = page.getByRole("button", { name: /^Xác nhận tham dự/ });
  await expect(frame.locator("[data-open=rsvp]")).not.toBeInViewport();
  await reply.click();
  await expect(frame.locator("[data-open=rsvp]")).toBeInViewport();
  await expect(reply).toHaveAttribute("aria-current", "true");
  await page.getByRole("link", { name: "Ngoài biển" }).click();
  await expect(frame.locator('img[src*="bien-bia"]').first()).toBeAttached();
  await page.getByRole("link", { name: "Xem kín màn hình" }).click();
  await expect(page.locator("body")).toContainText("Thu Hà");
  await page.getByLabel("Xem với ảnh").selectOption("bien");
  await expect(page).toHaveURL(/anh=bien/);
  await expect(page.locator('img[src*="bien-bia"]').first()).toBeAttached();
  await page.getByRole("link", { name: "Chọn mẫu này" }).click();
  await page.locator("#lead-name").fill("Trần Minh Anh");
  await page.locator("#lead-phone").fill("0981234567");
  await page.locator("#lead-message").fill("Muốn đặt thiệp cho tháng 6");
  await page.getByLabel("Tôi đồng ý để", { exact: false }).check();
  await page.getByRole("button", { name: "Gửi cho studio" }).click();
  await expect(page.getByText("Đã gửi cho studio")).toBeVisible();
  await page.request.post("/api/admin/login", { data: ADMIN });
  await page.goto("/admin/khach-hoi");
  const row = page.getByTestId("leads").locator("tr", { hasText: "0981234567" });
  await expect(row).toContainText("Website");
  await expect(row).toContainText("chọn mẫu Khối màu");
  await expect(row).toContainText("Muốn đặt thiệp cho tháng 6");
  await row.getByRole("link", { name: "Tạo thiệp" }).click();
  await expect(page.getByRole("radio", { name: "Khối màu" })).toBeChecked();
});

test("ẩn mẫu thì website và thiệp mẫu không còn, vẫn tạo thiệp được", async ({ page }) => {
  await page.request.post("/api/admin/login", { data: ADMIN });
  await page.goto("/admin/templates");
  await page.getByLabel("Hiện trên website").uncheck();
  await expect(page.getByText("Đã ẩn khỏi website.")).toBeVisible();
  expect((await page.goto("/mau-thiep/khoi-mau"))?.status()).toBe(404);
  await page.goto("/mau-thiep");
  await expect(page.locator("[data-template-id]")).toHaveCount(0);
  await page.goto("/admin/invitations/new");
  await expect(page.getByText("Khối màu")).toBeVisible();
  await page.goto("/admin/templates");
  await page.getByLabel("Hiện trên website").check();
  await expect(page.getByText("Mẫu đã hiện trên website.")).toBeVisible();
});

test("đổi tên, màu và logo ở Cài đặt thì website đổi theo", async ({ page }) => {
  await page.request.post("/api/admin/login", { data: ADMIN });
  await page.goto("/admin/settings");
  await expect(page.getByRole("cell", { name: "Pro", exact: true })).toBeVisible();
  await page.getByLabel("Tên studio").fill("Studio Hoa Nắng");
  await page.getByLabel("Màu chính của website").fill("#ffee99");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Màu này quá nhạt")).toBeVisible();
  await page.getByLabel("Màu chính của website").fill("#1f5a3a");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Đã lưu cài đặt.")).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("banner")).toContainText("Studio Hoa Nắng");
  await expect(page.locator("a.btn").first()).toHaveCSS("background-color", "rgb(31, 90, 58)");

  await page.goto("/admin/settings");
  await page.getByTestId("logo-file").setInputFiles(`${PHOTOS}/sen-bia.webp`);
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Đã lưu cài đặt.")).toBeVisible();
  await page.goto("/");
  const logo = page.getByRole("banner").getByRole("img", { name: "Studio Hoa Nắng" });
  await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("điền cách liên hệ ở Cài đặt thì website hiện, số sai thì báo và không lưu", async ({ page }) => {
  await page.request.post("/api/admin/login", { data: ADMIN });
  await page.goto("/lien-he");
  await expect(page.getByRole("contentinfo")).toContainText("Zalo");
  await page.goto("/admin/settings");
  await page.getByLabel("Số điện thoại").fill("123");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Số điện thoại chưa đúng.")).toBeVisible();
  await page.getByLabel("Số điện thoại").fill("0981 234 567");
  await page.getByLabel("Số Zalo").fill("");
  await page.getByLabel("Địa chỉ studio").fill("25 Trần Phú, Hải Phòng");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Đã lưu cài đặt.")).toBeVisible();
  await page.goto("/lien-he");
  await expect(page.locator("main").getByRole("link", { name: "0981 234 567" })).toHaveAttribute("href", "tel:0981234567");
  await expect(page.getByRole("contentinfo")).toContainText("25 Trần Phú, Hải Phòng");
  await expect(page.getByRole("contentinfo")).not.toContainText("Zalo");
});

test("sửa trang chủ, và chỉ giới thiệu cặp đôi đã đồng ý", async ({ page }) => {
  await page.request.post("/api/admin/login", { data: ADMIN });
  await page.goto("/admin/site/home");
  await page.getByLabel("Tiêu đề").fill("Thiệp cưới của hai bạn");
  await page.getByRole("button", { name: "Lưu trang" }).click();
  await expect(page.getByText("Đã lưu. Website hiện nội dung mới.")).toBeVisible();
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Thiệp cưới của hai bạn");

  await page.goto("/cap-doi");
  await expect(page.locator("[data-showcase-id]")).toHaveCount(0);
  await page.goto("/admin/site/couples");
  await page.getByRole("checkbox").first().check();
  await expect(page.getByText("Cặp đôi đã hiện trên website.")).toBeVisible();
  await page.goto("/cap-doi");
  await expect(page.locator("[data-showcase-id]")).toHaveCount(1);
  await expect(page.locator("[data-showcase-id] a")).toHaveCount(0);
});

test("trang kiểm tra sức khỏe báo ổn", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ ok: true, db: "ok" });
});
