import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { ADMIN, CENTRAL_TOKEN, env, WEB } from "./env";

// Chạy sau cùng: mở bán đủ các mẫu, đại lý lên gói Ultra, rồi thử từng mẫu với nội dung khó nhất.
test.describe.configure({ mode: "serial" });

const TEMPLATES = ["khoi-mau", "thu-son", "xep-lop", "mot-net", "song-hanh", "cham", "nhung-den"];
/** Mười mẫu dựng theo phần: biểu mẫu trả lời nằm thẳng trong thiệp. */
const BY_SECTION = ["eternal-champagne", "seoul-in-love", "wedding-editorial", "hy-su", "secret-garden", "la-vie-en-rose", "little-film", "love-gazette", "mediterranean-summer", "white-symphony"];
const ALL = [...TEMPLATES, ...BY_SECTION];
const SIZES = [[320, 568], [390, 780], [1280, 800]] as const;
const MORE_SIZES = [[320, 568], [375, 812], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]] as const;
const PHOTO_DIR = path.join(WEB, "public/mau-anh");
const PHOTOS = readdirSync(PHOTO_DIR).filter((f) => /^(ao-dai|vay|bien|sen)-.*\.webp$/.test(f));
const LONG = "Nguyễn Hoàng Phương Thảo Nguyên";
const WISH = "Chúc hai bạn mãi bên nhau, cùng đi qua mọi buồn vui của cuộc đời. ".repeat(6).trim();

let id = "";
let slug = "";
let revision = 1;
let photos: string[] = [];

async function central(method: string, url: string, body: unknown) {
  const res = await fetch(`${env.LICENSE_WORKER_URL}/v1/admin/${url}`, { method, headers: { Authorization: `Bearer ${CENTRAL_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  expect(res.ok).toBe(true);
}

const content = (ids: string[]) => ({
  schemaVersion: 1,
  couple: {
    weddingDate: "2027-05-30",
    bride: { name: LONG, father: "Nguyễn Hoàng Phúc Nguyên Khang", mother: "Trần Thị Phương Thảo Nguyên" },
    groom: { name: "Trương Nguyễn Hoàng Khánh Đăng", father: "Trương Công Quang Dũng", mother: "Phạm Nguyễn Thu Lan Hương" },
  },
  events: ["Lễ vu quy tại nhà gái", "Lễ thành hôn", "Tiệc cưới"].map((label) => ({ label, date: "2027-05-29", time: "17:30", venue: "Trung tâm Hội nghị và Tiệc cưới Hoa Sen Vàng", address: "125 Nguyễn Bỉnh Khiêm, phường Đằng Giang, quận Ngô Quyền, Hải Phòng" })),
  message: "Hôn lễ của chúng mình sẽ trọn vẹn hơn khi có bạn. ".repeat(8).trim(),
  photos: ids.map((assetId, i) => ({ assetId, ...(i < 3 ? { role: ["cover", "bride", "groom"][i] } : { caption: "Ngày chúng mình chụp ảnh cưới ở biển" }) })),
  style: { mode: "photo" },
  gift: [{ bank: "Ngân hàng thử", number: "0123456789", holder: "NGUYEN HOANG" }],
  music: "auto",
  show: { countdown: true, wishes: true, studio: true },
  story: ids.slice(3, 6).map((assetId) => ({ when: "Một buổi chiều mùa thu năm 2021", title: "Lần đầu gặp nhau ở thư viện trường đại học", text: "Hai đứa cùng với tay lấy một cuốn sách rồi nhường nhau mãi. ".repeat(5).trim(), assetId })),
});

async function use(page: Page, templateId: string, body: object) {
  await page.request.post("/api/admin/login", { data: ADMIN });
  const saved = await page.request.put(`/api/admin/invitations/${id}/draft`, { data: { revision, templateId, content: body } });
  expect(saved.status()).toBe(200);
  revision = (await saved.json()).revision;
  expect((await page.request.post(`/api/admin/invitations/${id}/publish`, { data: { revision } })).status()).toBeLessThan(300);
}

/** Chữ nào lọt ra ngoài khung thiệp hoặc bị khung chứa nó cắt mất. Dải ảnh ngang được phép kéo. */
const cutText = (page: Page) =>
  page.evaluate(() => {
    const card = document.querySelector("#card")!;
    const bad: string[] = [];
    const walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode;
      const parent = node.parentElement!;
      if (!node.textContent!.trim() || parent.closest("[aria-hidden], [data-strip], .v-film .kho-anh, script")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      if (parent.offsetWidth === 1) continue; // chữ chỉ dành cho trình đọc màn hình
      for (const r of range.getClientRects()) {
        for (let e: Element | null = parent; e && e !== card.parentElement; e = e.parentElement) {
          if (e !== card && getComputedStyle(e).overflowY === "visible") continue;
          const b = e.getBoundingClientRect();
          const slack = parseFloat(getComputedStyle(parent).fontSize) * 0.3;
          if (r.left < b.left - 1 || r.right > b.right + 1 || (e !== card && (r.top < b.top - slack || r.bottom > b.bottom + slack))) bad.push(`${node.textContent!.trim().slice(0, 30)} @ ${e.className || e.id}`);
        }
      }
    }
    return [...new Set(bad)];
  });

test("mở bán đủ mẫu và lên gói Ultra thì website hiện đủ", async ({ page }) => {
  for (const t of ALL.slice(1)) await central("PATCH", `templates/${t}`, { state: "on_sale" });
  await central("POST", `agencies/${env.AGENCY_ID}/plan`, { plan: "ultra" });
  await expect
    .poll(async () => {
      await page.goto("/mau-thiep");
      return page.locator("[data-template-id]").evaluateAll((all) => all.map((e) => e.getAttribute("data-template-id")));
    })
    .toEqual(ALL);
  for (const img of await page.locator("[data-template-id] img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  }
});

for (const t of ALL) {
  test(`thiệp mẫu ${t}: cuộn hết không còn phần nào ẩn, không lỗi`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.setViewportSize({ width: 390, height: 780 });
    await page.goto(`/mau-thiep/${t}/thiep`);
    await expect(page.locator(".thiep")).toHaveAttribute("data-ready", "1");
    for (let y = 0; y < (await page.evaluate(() => document.documentElement.scrollHeight)); y += 300) {
      await page.evaluate((to) => scrollTo(0, to), y);
      await page.waitForTimeout(40);
    }
    await expect(page.locator(".fx:not(.in)")).toHaveCount(0);
    if (BY_SECTION.includes(t)) {
      await page.evaluate(() => scrollTo(0, 0));
      await page.getByRole("link", { name: "Trả lời thiệp" }).click();
      await expect(page.getByRole("heading", { name: "Xác nhận tham dự" })).toBeInViewport();
    } else {
      await expect(page.getByRole("button", { name: "Xác nhận tham dự" })).toBeInViewport();
      await page.getByRole("button", { name: "Xác nhận tham dự" }).click();
    }
    await expect(page.getByText("Đây là thiệp mẫu nên chưa gửi được.")).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("tạo thiệp có nội dung khó và một lời chúc dài", async ({ page }) => {
  test.setTimeout(120_000);
  await page.request.post("/api/admin/login", { data: ADMIN });
  const made = await (await page.request.post("/api/admin/invitations", { data: { brideName: "Lan", groomName: "Huy", weddingDate: "2027-05-30", templateId: "cham" } })).json();
  id = made.invitationId;
  slug = made.slug;
  for (const name of PHOTOS) {
    const res = await page.request.post(`/api/admin/invitations/${id}/media`, { multipart: { file: { name, mimeType: "image/webp", buffer: readFileSync(path.join(PHOTO_DIR, name)) } } });
    photos.push((await res.json()).photo.id);
  }
  const order = ["-bia", "-dau", "-re"].map((x) => PHOTOS.findIndex((f) => f.includes(`vay${x}`)));
  photos = [...order.map((i) => photos[i]!), ...photos.filter((_, i) => !order.includes(i))];
  await use(page, "cham", content(photos));
  await page.request.post(`/api/invitations/${slug}/wish`, { data: { senderName: LONG, message: WISH } });
  await page.goto(`/admin/invitations/${id}/phan-hoi`);
  await page.getByRole("button", { name: "Duyệt" }).click();
  await expect(page.getByRole("heading", { name: "Lời chúc chờ duyệt (0)" })).toBeVisible();
});

for (const t of ALL) {
  test(`${t}: nội dung khó không tràn, không bị cắt ở mọi cỡ màn hình`, async ({ page, browser }) => {
    test.setTimeout(120_000);
    await use(page, t, content(photos));
    for (const [width, height] of BY_SECTION.includes(t) ? MORE_SIZES : SIZES) {
      for (const reducedMotion of ["reduce", "no-preference"] as const) {
        const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
        const guest = await context.newPage();
        await guest.goto(`/thiep/${slug}`);
        await expect(guest.locator(".thiep")).toHaveAttribute("data-ready", "1");
        await guest.evaluate(() => document.fonts.ready);
        const at = `${t} ${width} ${reducedMotion}`;
        expect(await guest.evaluate(() => document.documentElement.scrollWidth), at).toBe(width);
        if (reducedMotion === "reduce") {
          expect(await cutText(guest), at).toEqual([]);
        } else {
          // Cảnh giữ lại: đến cuối quãng giữ thì mọi chữ phải nằm trong màn hình
          const scenes = guest.locator('[data-pin="hold"]:not(.free):not(.strip)');
          for (let i = 0; i < (await scenes.count()); i++) {
            const out = await scenes.nth(i).evaluate(async (e) => {
              scrollTo(0, e.getBoundingClientRect().bottom + scrollY - innerHeight);
              await new Promise((r) => setTimeout(r, 400));
              return [...e.querySelectorAll("h1, h2, p, .cal span")].filter((x) => x.getBoundingClientRect().top < -2 || x.getBoundingClientRect().bottom > innerHeight + 2).map((x) => x.textContent);
            });
            expect(out, `${at} cảnh ${i}`).toEqual([]);
          }
        }
        await context.close();
      }
    }
  });
}

test("Nhung đen: đồng hồ chạy, nút lịch tải được tệp có đủ các lễ", async ({ page }) => {
  const c = content(photos);
  await use(page, "nhung-den", { ...c, events: c.events.map((e) => ({ ...e, date: c.couple.weddingDate })) });
  await page.goto(`/thiep/${slug}`);
  await expect(page.getByRole("timer")).toContainText(/\d+ngày\d\dgiờ\d\dphút\d\dgiây/);
  for (const img of await page.locator("#card img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth)).toBeGreaterThan(0);
  }
  const href = await page.getByRole("link", { name: "Lưu vào lịch" }).getAttribute("href");
  const file = await page.request.get(href!);
  expect(file.headers()["content-type"]).toContain("text/calendar");
  expect((await file.text()).match(/BEGIN:VEVENT/g)).toHaveLength(3);
  expect((await page.request.get("/thiep/khong-co-thiep-nay/lich")).status()).toBe(404);
});

test("khách trả lời ngay trong thiệp dựng theo phần", async ({ page }) => {
  await use(page, "seoul-in-love", { ...content(photos), couple: { ...content(photos).couple, weddingDate: "2027-05-30" } });
  await page.goto(`/thiep/${slug}`);
  const form = page.locator("#s-rsvp form");
  await form.getByLabel("Tên của bạn").fill("Cô Hoa");
  await form.getByRole("button", { name: "Gửi câu trả lời" }).click();
  await expect(page.locator("#s-rsvp")).toContainText(/Cảm ơn|Đã gửi|đã nhận/i);
});

test("chữ và ảnh hiện dần không làm đổi chiều cao thiệp", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const t of BY_SECTION) {
    await use(page, t, content(photos));
    await page.goto(`/thiep/${slug}`);
    await page.evaluate(() => document.fonts.ready);
    const heights = () => page.locator("#card section").evaluateAll((all) => all.map((e) => `${e.id} ${(e as HTMLElement).offsetHeight}`));
    const before = await heights();
    for (let y = 0; y < (await page.evaluate(() => document.documentElement.scrollHeight)); y += 420) {
      await page.evaluate((to) => scrollTo(0, to), y);
      await page.waitForTimeout(60);
    }
    expect(await heights(), t).toEqual(before);
  }
});

test("màn hình soạn: đổi thứ tự, ẩn phần, thêm mốc chuyện tình và hoàn tác", async ({ page }) => {
  await use(page, "eternal-champagne", { ...content(photos), story: [] });
  // Trang soạn tự lưu nên số phiên bản tăng ngoài tay bài thử.
  page.on("response", async (r) => {
    if (r.request().method() === "PUT" && r.ok()) revision = (await r.json()).revision;
  });
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(`/admin/invitations/${id}`);
  const rows = page.locator(".phan li");
  const order = () => rows.evaluateAll((all) => all.map((e) => e.getAttribute("data-section")));
  const first = await order();
  await page.getByRole("button", { name: "Đưa Ảnh cưới lên" }).click();
  expect((await order()).indexOf("gallery")).toBe(first.indexOf("gallery") - 1);
  await page.waitForTimeout(900);
  await page.getByRole("button", { name: "Ẩn Lời chúc" }).click();
  await page.getByRole("combobox", { name: "Kiểu của phần Ảnh cưới" }).selectOption("polaroid");
  await page.getByRole("button", { name: "Thêm một mốc" }).click();
  await page.getByLabel("Tên mốc").fill("Ngày cầu hôn");
  const card = page.frameLocator(".phone iframe");
  await expect(card.locator("#s-gallery.v-polaroid")).toBeAttached();
  await expect(card.locator("#s-wishes")).toHaveCount(0);
  await expect(card.getByRole("heading", { name: "Ngày cầu hôn" })).toBeAttached();
  for (let i = 0; i < 6 && (await page.getByRole("button", { name: "Hoàn tác" }).isEnabled()); i++) await page.getByRole("button", { name: "Hoàn tác" }).click();
  expect(await order()).toEqual(first);
  await page.getByRole("button", { name: "Làm lại" }).click();
  expect(await order()).not.toEqual(first);
  await page.waitForResponse((r) => r.request().method() === "PUT" && r.ok());
  await expect(page.getByTestId("save-state")).toContainText("Đã lưu");
});

test("bấm một ảnh ở trang soạn thì bản xem trước cuộn tới ảnh đó", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  for (const t of ["xep-lop", "cham", "song-hanh", "nhung-den", "little-film", "love-gazette"]) {
    await use(page, t, content(photos));
    await page.goto(`/xem-truoc/${id}`);
    await expect(page.locator(".thiep")).toHaveAttribute("data-ready", "1");
    for (const at of [12, 4]) {
      const assetId = photos[at]!;
      await page.evaluate((a) => postMessage({ preview: "show", assetId: a }, location.origin), assetId);
      await expect.poll(() => page.locator(`#card img[data-id="${assetId}"]`).first().evaluate((e) => {
        const r = e.getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return r.left >= -1 && r.right <= innerWidth + 1 && !!top && (top === e || !!e.closest("figure")?.contains(top));
      }), { message: `${t} ảnh ${at}` }).toBe(true);
    }
  }
});

test("xem trước bản nháp: bản điện thoại trong khung, chuyển được sang bản máy tính", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await use(page, "love-gazette", content(photos));
  await page.goto(`/xem-truoc/${id}`);
  const phone = page.frameLocator('iframe[title="Thiệp trên điện thoại"]');
  await expect(phone.locator(".thiep")).toHaveAttribute("data-ready", "1");
  expect(await phone.locator("#card").evaluate((e) => e.clientWidth)).toBe(430);
  await page.getByRole("link", { name: "Máy tính" }).click();
  await expect(page.locator(".thiep")).toHaveAttribute("data-ready", "1");
  expect(await page.locator("#card").evaluate((e) => e.clientWidth)).toBeGreaterThan(1400);
});
