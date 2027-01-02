import { describe, expect, it } from "vitest";
import { composeCard, type PhotoAsset } from "./compose";
import { emptyContent } from "../shared-kernel/content.schema";
import { findTemplate, templateIds, templateKey, TEMPLATES } from "./templates";

const T = findTemplate("khoi-mau@1")!;
const NOW = new Date("2027-01-01T03:00:00Z");
const asset = (id: string, width = 900, height = 1200): PhotoAsset => ({
  id, width, height, palette: { dark: "#111111", light: "#eeeeee", mid: "#999999" },
  variants: [{ width: 480, url: `/media/${id}-480.webp` }, { width: 900, url: `/media/${id}-960.webp` }],
});
const base = () => {
  const c = emptyContent({ bride: "Thu Hà", groom: "Đức Minh", weddingDate: "2027-03-20" });
  c.photos = [{ assetId: "c", role: "cover" }, { assetId: "1" }, { assetId: "2" }];
  return c;
};
const map = (...ids: string[]) => new Map(ids.map((i) => [i, asset(i)]));
const run = (c = base(), a = map("c", "1", "2")) => composeCard(c, a, T, { now: NOW, studio: { name: "An Nhiên", url: "/" } });

describe("xếp thiệp", () => {
  it("tách ảnh theo vai trò, phần còn lại vào album", () => {
    const v = run();
    expect(v.cover?.id).toBe("c");
    expect(v.bride.photo).toBeNull();
    expect(v.rows).toMatchObject([{ pattern: "PP", photos: [{ id: "1" }, { id: "2" }] }]);
  });
  it("chọn điểm giữ sẵn theo chiều ảnh, tôn trọng điểm đã chọn", () => {
    const c = base();
    c.photos[1]!.focus = { x: 0.2, y: 0.6 };
    const v = run(c, new Map([["c", asset("c")], ["1", asset("1")], ["2", asset("2", 1200, 800)]]));
    expect(v.cover?.focus).toEqual({ x: 0.5, y: 0.3 });
    expect(v.rows.flatMap((r) => r.photos).map((p) => p.focus)).toEqual([{ x: 0.2, y: 0.6 }, { x: 0.5, y: 0.4 }]);
  });
  it("ảnh vượt mức của mẫu được báo riêng, không mất", () => {
    const ids = Array.from({ length: 25 }, (_, i) => `n${i}`);
    const c = { ...base(), photos: ids.map((assetId) => ({ assetId })) };
    const v = run(c, map(...ids));
    expect(v.rows.flatMap((r) => r.photos)).toHaveLength(20);
    expect(v.overflow).toEqual(ids.slice(20));
  });
  it("ảnh không còn trong kho thì bỏ qua, không vỡ thiệp", () => expect(run(base(), map("1")).cover).toBeNull());
  it("màu theo ảnh bìa, theo bộ có sẵn hoặc tự chọn", () => {
    expect(run().colors.dark).toBe("#111111");
    expect(run({ ...base(), style: { mode: "preset", id: "do" } }).colors).toEqual(T.presets[0]!.colors);
    expect(run({ ...base(), style: { mode: "custom", accent: "#ffcc00" } }).colors.dark).not.toBe("#ffcc00");
    expect(run({ ...base(), photos: [] }).colors.dark).toBe("#3a3633");
  });
  it("mẫu có màu riêng thì giữ nguyên màu, dù ảnh hay studio chọn màu khác", () => {
    const own = findTemplate("nhung-den")!;
    for (const style of [{ mode: "photo" }, { mode: "preset", id: "do" }, { mode: "custom", accent: "#ffcc00" }] as const) {
      expect(composeCard({ ...base(), style }, map("c"), own, { now: NOW, studio: null }).colors).toEqual(own.colors);
    }
  });
  it("giờ đếm ngược là lễ sớm nhất trong ngày cưới, không tính lễ hôm trước", () => {
    const c = base();
    const e = c.events[0]!;
    expect(run(c).startsAt).toBeNull();
    c.events = [{ ...e, date: "2027-03-19", time: "08:00" }, { ...e, time: "11:00" }, { ...e, time: "09:30" }];
    expect(run(c).startsAt).toBe("2027-03-20T02:30:00.000Z");
  });
  it("số tài khoản không bao giờ nằm trong dữ liệu gửi tới khách", () => {
    const c = { ...base(), gift: [{ bank: "VCB", number: "0123456789", holder: "NGUYEN THU HA" }] };
    const v = run(c);
    expect(v.hasGift).toBe(true);
    expect(JSON.stringify(v)).not.toMatch(/0123456789|VCB|NGUYEN/);
  });
  it("nhạc theo mẫu, tự chọn hoặc tắt", () => {
    expect(run().music).toBe("/music/nang-som.mp3");
    expect(run({ ...base(), music: "canon" }).music).toBe("/music/canon.mp3");
    expect(run({ ...base(), music: "none" }).music).toBeNull();
  });
  it("các công tắc bật tắt đúng phần", () => {
    const c = base();
    c.show = { countdown: true, wishes: false, studio: false };
    expect(run(c)).toMatchObject({ daysLeft: 78, studio: null, showWishes: false });
    expect(run().daysLeft).toBeNull();
  });
  it("lễ trống bị ẩn, lễ khác ngày cưới ghi rõ ngày, có link bản đồ", () => {
    const c = base();
    c.events = [
      { label: "Lễ vu quy", date: "2027-03-19", time: "09:00", venue: "Tư gia", address: "12 Lê Lợi, Huế" },
      { label: "", date: "", time: "", venue: "", address: "" },
      { label: "Tiệc cưới", date: "2027-03-20", time: "11:00", venue: "Hoa Sen", address: "", mapUrl: "https://maps.app.goo.gl/x" },
    ];
    const v = run(c);
    expect(v.events.map((e) => e.when)).toEqual(["9 giờ sáng, Thứ Sáu, 19/03/2027", "11 giờ trưa"]);
    expect(v.events[0]!.mapUrl).toContain(encodeURIComponent("Tư gia, 12 Lê Lợi, Huế"));
    expect(v.events[1]!.mapUrl).toBe("https://maps.app.goo.gl/x");
  });
});

describe("danh mục mẫu", () => {
  it("đủ bảy mẫu đầu và mười mẫu dựng theo phần, mã không trùng, nhạc có trong danh sách", () => {
    expect(templateIds().slice(0, 7)).toEqual(["khoi-mau", "thu-son", "xep-lop", "mot-net", "song-hanh", "cham", "nhung-den"]);
    expect(templateIds()).toHaveLength(17);
    expect(new Set(TEMPLATES.map(templateKey)).size).toBe(TEMPLATES.length);
    for (const t of TEMPLATES) expect(["canon", "prelude", "nang-som"]).toContain(t.music);
  });
  it("mẫu nào cũng có khuôn P và L, đúng ba bộ màu", () => {
    for (const t of TEMPLATES) {
      expect(t.album.patterns).toEqual(expect.arrayContaining(["P", "L"]));
      expect(t.presets).toHaveLength(3);
    }
  });
  it("không có mẫu thì trả về null, không thay bằng mẫu khác", () => {
    expect(findTemplate("classic")).toBeNull();
    expect(findTemplate("khoi-mau@99")).toBeNull();
    expect(findTemplate("khoi-mau")?.version).toBe(1);
  });
});
