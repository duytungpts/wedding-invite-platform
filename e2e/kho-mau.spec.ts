import { expect, test, type Page } from "@playwright/test";
import { startCentral, stopCentral } from "./central";
import { ADMIN, CENTRAL_TOKEN, env, OPS_PORT, OPS_TOKEN } from "./env";

// Kho mẫu bán lẻ (AC25) và lượt tặng (AC26). Đại lý đang ở gói Pro. Cuối tệp trả danh mục về như cũ.
test.describe.configure({ mode: "serial" });

const OPS = `http://localhost:${OPS_PORT}`;
let id = "";

async function central(method: string, url: string, body?: unknown) {
  const res = await fetch(`${env.LICENSE_WORKER_URL}/v1/admin/${url}`, { method, headers: { Authorization: `Bearer ${CENTRAL_TOKEN}` }, ...(body ? { body: JSON.stringify(body) } : {}) });
  expect(res.ok, await res.clone().text()).toBe(true);
}
const admin = (page: Page) => page.request.post("/api/admin/login", { data: ADMIN });
async function ops(page: Page, path: string) {
  await page.goto(`${OPS}/login`);
  await page.getByLabel("Mã quản trị").fill(OPS_TOKEN);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page.getByRole("heading", { name: "Đại lý", exact: true })).toBeVisible();
  await page.goto(OPS + path);
}
const item = (page: Page, t: string) => page.locator(`.mine [data-template-id="${t}"]`);

test("site chính đặt mẫu thành bán lẻ, có giá và bộ sưu tập", async ({ page }) => {
  await ops(page, "/templates");
  for (const [name, price] of [["Chạm", "400.000"], ["Song hành", "300.000"]] as const) {
    const row = page.locator("[data-mau]", { hasText: name });
    await row.getByLabel(`Quyền dùng của ${name}`).selectOption("retail");
    await row.getByLabel(`Trạng thái của ${name}`).selectOption("on_sale");
    await row.getByRole("button", { name: `Lưu ${name}` }).click();
    await expect(row.getByText("Nhập giá bán lẻ từ 1.000", { exact: false })).toBeVisible();
    await row.getByLabel(`Giá của ${name}, đồng`).fill(price);
    if (name === "Chạm") await row.getByLabel("New Vogue").check();
    await row.getByRole("button", { name: `Lưu ${name}` }).click();
    await expect.poll(async () => (await page.reload(), row.getByLabel(`Giá của ${name}, đồng`).inputValue().catch(() => ""))).toBe(price);
  }
  await page.goto(`${OPS}/orders`);
  await page.getByLabel("Ngân hàng").fill("Ngân hàng thử");
  await page.getByLabel("Số tài khoản").fill("0000 111 222");
  await page.getByLabel("Chủ tài khoản").fill("CHU NEN TANG");
  await page.getByRole("button", { name: "Lưu tài khoản" }).click();
  await expect(page.getByText("Đã lưu. Đại lý thấy tài khoản này")).toBeVisible();
});

test("studio xem kho, lọc bộ sưu tập, xem thử; cặp đôi không thấy mẫu chưa mua", async ({ page, browser }) => {
  await admin(page);
  await page.goto("/admin/store");
  await expect(item(page, "cham")).toContainText("400.000đ");
  await expect(page.locator(".mine [data-template-id]")).toHaveCount(2);
  await page.getByRole("link", { name: "New Vogue" }).click();
  await expect(page.locator(".mine [data-template-id]")).toHaveCount(1);
  await item(page, "cham").getByRole("link", { name: "Xem thử" }).click();
  // Màn hình rộng: mặc định là bản điện thoại trong khung iPhone, bấm một lần sang bản máy tính
  const phone = page.frameLocator('iframe[title="Thiệp trên điện thoại"]');
  await expect(phone.locator(".thiep")).toHaveAttribute("data-ready", "1");
  await expect(phone.locator(".choose")).toHaveCount(0);
  await expect(page.locator(".thiep")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Về kho mẫu" })).toBeVisible();
  await page.getByRole("link", { name: "Máy tính" }).click();
  await expect(page.locator(".thiep")).toHaveAttribute("data-ready", "1");
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.getByLabel("Xem với ảnh").selectOption("bien");
  await expect(page).toHaveURL(/anh=bien&may=tinh/);
  await page.getByRole("link", { name: "Điện thoại" }).click();
  await expect(phone.locator(".thiep")).toHaveAttribute("data-ready", "1");
  await page.setViewportSize({ width: 390, height: 780 });
  await page.reload();
  await expect(page.locator(".thiep")).toHaveAttribute("data-ready", "1");
  await expect(page.getByRole("link", { name: "Máy tính" })).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 720 });
  expect((await page.goto("/xem-mau/xep-lop"))?.status()).toBe(404);

  const guest = await (await browser.newContext()).newPage();
  await guest.goto("/xem-mau/cham");
  await expect(guest).toHaveURL(/\/admin\/login/);
  expect((await guest.goto("/mau-thiep/cham"))?.status()).toBe(404);
  expect((await guest.request.post("/api/admin/store/cham", { data: { action: "buy" } })).status()).toBe(401);
});

test("mua: chưa duyệt thì chưa dùng được, đổi giá không ảnh hưởng, duyệt xong mẫu hiện trên website và tạo được thiệp", async ({ page }) => {
  await admin(page);
  await page.goto("/admin/store");
  await page.getByRole("button", { name: "Mua: Chạm" }).click();
  await expect(page.getByRole("heading", { name: "Chuyển khoản để mở mẫu" })).toBeVisible();
  for (const text of ["400.000đ", "MAU1001", "Ngân hàng thử", "0000111222", "CHU NEN TANG"]) await expect(page.getByTestId("payment")).toContainText(text);
  const card = { brideName: "Hà", groomName: "Nam", weddingDate: "2027-10-10", templateId: "cham" };
  expect((await page.request.post("/api/admin/invitations", { data: card })).status()).toBe(403);
  await central("PATCH", "templates/cham", { price: 900_000 });
  await page.goto("/admin/store/cham");
  await expect(page.getByTestId("payment")).toContainText("400.000đ");

  await ops(page, "/orders");
  await expect(page.getByRole("link", { name: "Đơn mua (1)" })).toBeVisible();
  const row = page.getByTestId("waiting").locator("tr", { hasText: "MAU1001" });
  await expect(row).toContainText("400.000đ");
  page.on("dialog", (d) => void d.accept());
  await row.getByRole("button", { name: "Duyệt MAU1001" }).click();
  await expect(page.getByTestId("handled")).toContainText("Đã duyệt");
  const again = await fetch(`${env.LICENSE_WORKER_URL}/v1/admin/orders/1/approve`, { method: "POST", headers: { Authorization: `Bearer ${CENTRAL_TOKEN}` }, body: "{}" });
  expect(again.status).toBe(409);

  await expect.poll(async () => (await page.goto("/mau-thiep"), page.locator('[data-template-id="cham"]').count())).toBe(1);
  await expect(page.locator("main")).not.toContainText(/400\.000|Bán lẻ|Pro/);
  await page.goto("/admin/templates");
  await expect(item(page, "cham")).toContainText("Đã mua");
  const made = await page.request.post("/api/admin/invitations", { data: card });
  expect(made.ok()).toBe(true);
  id = (await made.json()).invitationId;
});

test("bị từ chối thì thấy lý do và gửi lại được; hủy được yêu cầu", async ({ page }) => {
  await admin(page);
  await page.goto("/admin/store");
  await page.getByRole("button", { name: "Mua: Song hành" }).click();
  await expect(page.getByTestId("payment")).toContainText("MAU1002");
  await ops(page, "/orders");
  await page.getByText("Từ chối", { exact: true }).first().click();
  await page.getByRole("button", { name: "Gửi lý do và từ chối" }).click();
  await expect(page.getByText("Nhập lý do để đại lý biết cần làm gì.")).toBeVisible();
  await page.getByLabel("Lý do gửi cho đại lý").fill("Chưa thấy tiền vào tài khoản");
  await page.getByRole("button", { name: "Gửi lý do và từ chối" }).click();
  await expect(page.getByTestId("handled")).toContainText("Chưa thấy tiền vào tài khoản");

  await page.goto("/admin/store");
  await expect(item(page, "song-hanh")).toContainText("Lần trước bị từ chối: Chưa thấy tiền vào tài khoản");
  await page.getByRole("button", { name: "Mua: Song hành" }).click();
  await expect(page.getByTestId("payment")).toContainText("MAU1003");
  await page.getByRole("link", { name: "Xong" }).click();
  await expect(item(page, "song-hanh")).toContainText("Chờ duyệt");
  page.on("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Hủy yêu cầu: Song hành" }).click();
  await expect(page.getByRole("button", { name: "Mua: Song hành" })).toBeVisible();
});

test("dùng lượt tặng: mẫu mở ngay, số lượt giảm", async ({ page }) => {
  await admin(page);
  await page.goto("/admin/store");
  await expect(page.getByText("Bạn còn 2 lượt chọn mẫu tặng trong năm.")).toBeVisible();
  page.on("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Dùng 1 lượt tặng: Song hành" }).click();
  await expect(page).toHaveURL(/\/admin\/templates$/);
  await expect(item(page, "song-hanh")).toContainText("Được tặng");
  await page.goto("/admin/store");
  await expect(page.getByText("Bạn còn 1 lượt chọn mẫu tặng trong năm.")).toBeVisible();
  await expect(page.getByText("Bạn đã có tất cả mẫu đang bán.")).toBeVisible();
});

test("trung tâm mất kết nối: kho báo lỗi, mẫu đã mua vẫn dùng được", async ({ page }) => {
  await admin(page);
  stopCentral();
  await page.goto("/admin/store");
  await expect(page.getByText("Chưa mở được kho mẫu")).toBeVisible();
  expect((await page.request.post("/api/admin/store/cham", { data: { action: "buy" } })).status()).toBe(503);
  await page.goto("/admin/templates");
  await expect(item(page, "cham")).toContainText("Đã mua");
  await startCentral();
});

test("thu hồi: không tạo thiệp mới được, thiệp đã tạo vẫn sửa được", async ({ page }) => {
  await ops(page, `/agencies/${env.AGENCY_ID}`);
  await expect(page.getByTestId("owned")).toContainText("Đã mua, 400.000đ");
  page.on("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Thu hồi Chạm" }).click();
  await expect(page.getByTestId("owned")).not.toContainText("Chạm");
  await page.getByRole("button", { name: "Thu hồi Song hành" }).click();
  await expect(page.getByText("Chưa mua hoặc nhận tặng mẫu nào.")).toBeVisible();

  await admin(page);
  const card = { brideName: "Hà", groomName: "Nam", weddingDate: "2027-10-10", templateId: "cham" };
  await expect.poll(async () => (await page.request.post("/api/admin/invitations", { data: card })).status()).toBe(403);
  await page.goto(`/admin/invitations/${id}`);
  await page.getByLabel("Tên cô dâu").fill("Thanh Hà");
  await expect(page.getByTestId("save-state")).toHaveText(/^Đã lưu/, { timeout: 15_000 });
  for (const t of ["cham", "song-hanh"]) await central("PATCH", `templates/${t}`, { required: "ultra" });
});
