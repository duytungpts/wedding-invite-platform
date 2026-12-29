import { expect, test } from "@playwright/test";

// 1x1 PNG hợp lệ cho upload test
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

test.describe.configure({ mode: "serial" });

test.use({
  extraHTTPHeaders: {
    "x-forwarded-for": `10.8.${Math.floor(Math.random() * 200) + 2}.${Math.floor(Math.random() * 200) + 2}`,
  },
});

test("site đại lý 5 trang public render đầy đủ, /mau-thiep tôn trọng enabledTemplates (Review Focus 4)", async ({
  page,
}) => {
  for (const path of ["/", "/mau-thiep", "/cap-doi", "/bang-gia", "/lien-he"]) {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
  }

  await page.goto("/mau-thiep");
  const cards = page.locator("[data-template-id]");
  const count = await cards.count();
  expect(count).toBe(5);
  await expect(page.locator('[data-template-id="classic"]')).toBeVisible();
  await expect(page.locator('[data-template-id="vietnam"]')).toBeVisible();
  // Mẫu chưa bật trong enabledTemplates (vd: royal) không được render
  await expect(page.locator('[data-template-id="royal"]')).toHaveCount(0);
});

test("khách gửi form /lien-he → admin thấy trong /admin/site/contact", async ({ page }) => {
  const uniquePhone = `098${Math.floor(1000000 + Math.random() * 8999999)}`;
  await page.goto("/lien-he");
  await page.locator("#lead-name").fill("Trần Minh Anh");
  await page.locator("#lead-phone").fill(uniquePhone);
  await page.locator("#lead-message").fill("Muốn đặt mẫu Cổ điển cho tháng 6");
  await page.getByRole("button", { name: "Gửi yêu cầu tư vấn" }).click();
  await expect(page.getByTestId("contact-success")).toBeVisible();

  await page.request.post("/api/admin/login", {
    data: { email: "admin@example.com", password: "dev-mat-khau-123456" },
  });
  await page.goto("/admin/site/contact");
  await expect(page.getByTestId("contact-leads-table")).toContainText(uniquePhone);
});

test("magic link sai/hết hạn → 404, không lộ UI admin (Review Focus 2)", async ({ page }) => {
  const res = await page.goto("/sua/token-khong-hop-le-123");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("Panel đại lý")).toHaveCount(0);
});

test("admin upload ảnh thật, bật showcase, tạo magic link cặp đôi & render countdown", async ({
  page,
}) => {
  await page.request.post("/api/admin/login", {
    data: { email: "admin@example.com", password: "dev-mat-khau-123456" },
  });
  await page.goto("/admin");
  const classicRow = page
    .locator("tr")
    .filter({ has: page.locator("code", { hasText: /^\/thiep\/minh-huong$/ }) });
  await classicRow.getByRole("link", { name: "Sửa" }).click();

  // Upload PNG thật và chờ upload hoàn tất trước khi bấm Lưu
  await page.getByTestId("media-upload-input").setInputFiles({
    name: "wedding-sample.png",
    mimeType: "image/png",
    buffer: TINY_PNG,
  });
  await expect(page.getByText(/Đã tải lên 1 ảnh/)).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId("uploaded-media-grid")).toBeVisible();

  // Bật showcase + lưu nội dung
  const showcaseBox = page.getByTestId("showcase-checkbox");
  if (!(await showcaseBox.isChecked())) {
    await showcaseBox.check();
  }
  await page.getByRole("button", { name: "Lưu nội dung" }).click();
  await expect(page.getByText("Đã lưu.")).toBeVisible();

  // Trang /cap-doi hiện cặp đôi đã bật showcase
  await page.goto("/cap-doi");
  await expect(page.locator('[data-showcase-slug="minh-huong"]')).toBeVisible();

  // Trang thiệp render countdown + ảnh gallery đã upload
  await page.goto("/thiep/minh-huong");
  await expect(page.getByTestId("countdown-section")).toBeVisible();
  await expect(page.locator('img[src^="/media/"]').first()).toBeVisible();

  // Tạo magic link cặp đôi → mở và sửa lời giới thiệu
  await page.goto("/admin");
  await classicRow.getByRole("link", { name: "Sửa" }).click();
  await page.getByRole("button", { name: "Tạo link sửa cho cặp đôi" }).click();
  const linkAnchor = page.getByTestId("couple-link-output").locator("a");
  await expect(linkAnchor).toBeVisible();
  const coupleHref = await linkAnchor.getAttribute("href");
  expect(coupleHref).toMatch(/^\/sua\//);

  await page.goto(coupleHref!);
  await page.locator('textarea[name="intro"]').fill("Lời chào cập nhật từ cặp đôi M2a");
  await page.getByRole("button", { name: "Lưu thay đổi" }).click();
  await expect(page.getByText("Đã lưu nội dung thiệp thành công!")).toBeVisible();
});
