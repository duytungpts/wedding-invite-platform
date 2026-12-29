import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "serial" });

test("GET /api/health trả 200 ok + trạng thái DB và license", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  const body = (await res.json()) as { ok: boolean; db: string; license: string };
  expect(body.ok).toBe(true);
  expect(body.db).toBe("ok");
  expect(["active", "grace", "lapsed"]).toContain(body.license);
});

test("admin /admin/settings đổi tên thương hiệu & bật thêm mẫu royal → /mau-thiep cập nhật ngay", async ({
  page,
}) => {
  await page.request.post("/api/admin/login", {
    data: { email: "admin@example.com", password: "dev-mat-khau-123456" },
  });

  await page.goto("/admin/settings");
  await expect(page.getByRole("heading", { name: /Cài đặt thương hiệu/ })).toBeVisible();

  const nameInput = page.locator('input[name="name"]');
  const originalName = await nameInput.inputValue();

  // Đổi tên studio + bật thêm mẫu "royal"
  await nameInput.fill("Studio M2b Verified");
  const royalCheckbox = page.locator('input[name="enabledTemplates"][value="royal"]');
  await royalCheckbox.check();
  await page.getByRole("button", { name: "Lưu cài đặt" }).click();
  await expect(page.getByText("Đã lưu cài đặt thương hiệu.")).toBeVisible();

  // Kiểm tra trên trang công khai /mau-thiep
  await page.goto("/mau-thiep");
  await expect(page.getByRole("banner")).toContainText("Studio M2b Verified");
  await expect(page.locator('[data-template-id="royal"]')).toBeVisible();

  // Khôi phục lại cấu hình ban đầu để giữ sạch cho các test khác (Review Focus 4)
  await page.goto("/admin/settings");
  await page.locator('input[name="name"]').fill(originalName || "Studio Thiệp Cưới Demo");
  await page.locator('input[name="enabledTemplates"][value="royal"]').uncheck();
  await page.getByRole("button", { name: "Lưu cài đặt" }).click();
  await expect(page.getByText("Đã lưu cài đặt thương hiệu.")).toBeVisible();

  await page.goto("/mau-thiep");
  await expect(page.locator('[data-template-id="royal"]')).toHaveCount(0);
});
