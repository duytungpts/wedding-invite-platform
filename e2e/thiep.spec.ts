import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { ADMIN, PHOTOS } from "./env";

// Toàn bộ việc của studio: tạo thiệp, tải ảnh, gửi cặp đôi soát, xuất bản, gửi ba khách, nhận trả lời.
test.describe.configure({ mode: "serial" });

const photo = (name: string) => path.join(PHOTOS, `${name}.webp`);
const PHOTO_NAMES = ["vay-bia", "vay-dau", "vay-re", "vay-ngang", "vay-tran", "vay-om"];

let editor = "";
let review = "";
let slug = "";
const guests: Record<string, string> = {};

async function login(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Mật khẩu").fill(ADMIN.password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page.getByRole("heading", { name: "Thiệp cưới" })).toBeVisible();
}
const saved = (page: Page) => expect(page.getByTestId("save-state")).toHaveText(/^Đã lưu/, { timeout: 15_000 });

test("chưa đăng nhập thì không vào được phần quản trị", async ({ page, request }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  const res = await request.post("/api/admin/invitations", { data: { brideName: "A", groomName: "B", weddingDate: "2027-05-16", templateId: "khoi-mau" } });
  expect(res.status()).toBe(401);
});

test("studio tạo thiệp, tải ảnh, xem trước đổi theo", async ({ page }) => {
  await login(page);
  await page.getByRole("link", { name: "Tạo thiệp" }).click();
  await page.getByRole("button", { name: "Tạo bản nháp" }).click();
  await expect(page.getByText("Nhập tên cô dâu.")).toBeVisible();
  await page.getByLabel("Tên cô dâu").fill("Ngọc Ánh");
  await page.getByLabel("Tên chú rể").fill("Đăng Khoa");
  await page.getByLabel("Ngày cưới").fill("2027-05-16");
  await page.getByRole("button", { name: "Tạo bản nháp" }).click();
  await expect(page.getByRole("heading", { name: "Ngọc Ánh và Đăng Khoa" })).toBeVisible();
  editor = new URL(page.url()).pathname;

  await page.getByRole("button", { name: "Xuất bản" }).click();
  await expect(page.getByText(/để xuất bản\.$/).first()).toBeVisible();

  await page.getByTestId("photo-files").setInputFiles(PHOTO_NAMES.map(photo));
  await expect(page.getByText("Đã thêm 6 ảnh.", { exact: false })).toBeVisible({ timeout: 40_000 });
  await expect(page.getByRole("heading", { name: "Album (5)" })).toBeVisible();

  await page.getByRole("button", { name: "Ảnh 1", exact: true }).click();
  await page.getByRole("button", { name: "Cô dâu", exact: true }).last().click();
  await expect(page.getByRole("heading", { name: "Album (4)" })).toBeVisible();

  await page.getByLabel("Địa điểm").fill("Nhà hàng Biển Xanh");
  await page.getByLabel("Địa chỉ chỉ đường").fill("12 Lạch Tray, Hải Phòng");
  await page.getByLabel("Giờ").fill("17:30");
  const label = page.getByLabel("Tên lễ");
  if (!(await label.inputValue())) await label.fill("Lễ thành hôn");
  await page.getByLabel("Cho phép gửi mừng cưới").check();
  await page.getByLabel("Ngân hàng").fill("Ngân hàng thử");
  await page.getByLabel("Số tài khoản").fill("0123456789");
  await page.getByLabel("Tên chủ tài khoản").fill("LE DANG KHOA");
  await saved(page);
  await expect(page.frameLocator("iframe").getByText("Nhà hàng Biển Xanh").first()).toBeAttached();
});

test("cặp đôi soát bản nháp bằng link xem thử", async ({ page, browser }) => {
  await login(page);
  await page.goto(editor);
  await page.getByRole("button", { name: "Chép link xem thử" }).click();
  review = (await page.getByTestId("review-path").textContent())!;

  const couple = await browser.newPage();
  await couple.goto(review);
  await expect(couple.getByText("Bản xem thử, chưa gửi khách.", { exact: false })).toBeVisible();
  await couple.getByRole("button", { name: "Xác nhận tham dự" }).click();
  await expect(couple.getByRole("button", { name: "Gửi câu trả lời" })).toBeDisabled();
  await couple.close();
});

test("xuất bản rồi lấy link riêng cho ba khách", async ({ page }) => {
  await login(page);
  await page.goto(editor);
  await page.getByRole("button", { name: "Xuất bản" }).click();
  await expect(page.getByText("Đã xuất bản. Chép link", { exact: false })).toBeVisible({ timeout: 20_000 });
  await page.getByLabel("Tên khách").fill("Mai Anh\nBác Hùng\n\nCô Lan\nMai Anh");
  await page.getByRole("button", { name: "Thêm khách", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Khách mời (3)" })).toBeVisible();
  slug = (await page.locator(".url").textContent())!;
  expect(slug).toMatch(/^\/thiep\/ngoc-anh-dang-khoa-[a-z0-9]{4}$/);
  for (const name of ["Mai Anh", "Bác Hùng", "Cô Lan"]) {
    guests[name] = `${slug}?k=${await page.locator("tr", { hasText: name }).getAttribute("data-guest-key")}`;
  }
  await page.getByRole("button", { name: "Chép tất cả link" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.split("\n")).toHaveLength(3);
});

test("ba khách mở thiệp và trả lời", async ({ page }) => {
  for (const [name, coming] of [["Mai Anh", true], ["Bác Hùng", true], ["Cô Lan", false]] as const) {
    await page.goto(guests[name]!);
    await expect(page.getByText(name).first()).toBeAttached();
    expect(await page.content()).not.toContain("0123456789");
    await page.getByRole("button", { name: "Xác nhận tham dự" }).click();
    if (coming) await page.getByLabel("Số người đến, tính cả bạn").selectOption("2");
    else await page.getByLabel("Không đến được").check();
    if (name === "Mai Anh") await page.getByLabel("Lời chúc, không bắt buộc").fill("Chúc hai bạn trăm năm hạnh phúc");
    await page.getByRole("button", { name: "Gửi câu trả lời" }).click();
    await expect(page.getByText(/^Đã gửi\./)).toBeVisible();
    await page.getByRole("button", { name: "Đóng" }).click();
  }
  // Khách đổi ý: chỉ câu trả lời cuối được tính
  await page.goto(guests["Bác Hùng"]!);
  await page.getByRole("button", { name: "Xác nhận tham dự" }).click();
  await expect(page.getByText("Bạn đã nhận lời, 2 người.")).toBeVisible();
  await page.getByLabel("Số người đến, tính cả bạn").selectOption("3");
  await page.getByRole("button", { name: "Gửi lại câu trả lời" }).click();
  await expect(page.getByText("Đã gửi. Hẹn gặp 3 người", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Đóng" }).click();

  await page.getByRole("button", { name: "Gửi mừng cưới" }).click();
  await expect(page.getByText("0123456789")).toBeVisible();
});

test("studio thấy đủ phản hồi và duyệt lời chúc", async ({ page }) => {
  await login(page);
  await page.goto(`${editor}/phan-hoi`);
  await expect(page.locator(".stats p").nth(0)).toHaveText("5người sẽ đến");
  await expect(page.locator(".stats p").nth(2)).toHaveText("1lời báo vắng");
  await expect(page.locator(".stats p").nth(3)).toHaveText("0khách chưa trả lời");
  await page.getByRole("button", { name: "Duyệt" }).click();
  await expect(page.getByRole("heading", { name: "Lời chúc chờ duyệt (0)" })).toBeVisible();
  await page.goto(slug);
  await expect(page.getByText("Chúc hai bạn trăm năm hạnh phúc")).toBeAttached();
  await page.goto(`${editor}/khach`);
  await expect(page.getByText("Đã mở thiệp")).toHaveCount(3);
});

test("sửa sau khi xuất bản: khách vẫn thấy bản cũ đến khi cập nhật", async ({ page }) => {
  await login(page);
  await page.goto(editor);
  await page.getByLabel("Địa điểm").fill("Nhà hàng Sóng Vỗ");
  await expect(page.getByTestId("save-state")).toHaveText("Đã lưu nháp. Khách vẫn thấy bản cũ.");
  const guest = await page.context().newPage();
  await guest.goto(slug);
  await expect(guest.getByText("Nhà hàng Biển Xanh").first()).toBeAttached();
  await page.getByRole("button", { name: "Cập nhật thiệp" }).click();
  await expect(page.getByText("Đã cập nhật.", { exact: false })).toBeVisible();
  await guest.reload();
  await expect(guest.getByText("Nhà hàng Sóng Vỗ").first()).toBeAttached();
});

test("hai cửa sổ cùng sửa: cửa sổ cũ bị chặn, không ghi đè", async ({ page }) => {
  await login(page);
  await page.goto(editor);
  const other = await page.context().newPage();
  await other.goto(editor);
  await other.getByLabel("Địa điểm").fill("Nhà hàng Mới");
  await saved(other);
  await page.getByLabel("Địa điểm").fill("Nhà hàng Cũ");
  await expect(page.getByTestId("save-state")).toHaveText("Đã ngừng lưu");
  await other.reload();
  await expect(other.getByLabel("Địa điểm")).toHaveValue("Nhà hàng Mới");
});

test("ảnh chia sẻ, link sai và link xem thử sai", async ({ request }) => {
  const html = await (await request.get(slug)).text();
  const og = html.match(/property="og:image" content="([^"]+)"/)![1]!;
  const image = await request.get(new URL(og.replaceAll("&amp;", "&")).pathname);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toContain("image/");
  expect((await request.get("/thiep/khong-co-thiep-nay")).status()).toBe(404);
  expect((await request.get(`/xem-thu/${"x".repeat(24)}`)).status()).toBe(404);
});

test("ảnh không hợp lệ bị từ chối với câu rõ ràng", async ({ page }) => {
  await login(page);
  await page.goto(editor);
  await page.getByTestId("photo-files").setInputFiles({ name: "gia.jpg", mimeType: "image/jpeg", buffer: readFileSync(__filename) });
  await expect(page.getByText("Chưa thêm được ảnh nào.", { exact: false })).toBeVisible();
});

test("thiệp vừa khít màn hình nhỏ, không có JavaScript vẫn đọc được", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });
  const page = await context.newPage();
  await page.goto(slug);
  await expect(page.getByText("Nhà hàng Sóng Vỗ").first()).toBeVisible();
  await context.close();
  const small = await browser.newPage({ viewport: { width: 320, height: 640 } });
  await small.goto(slug);
  expect(await small.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await small.close();
});
