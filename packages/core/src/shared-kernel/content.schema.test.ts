import { describe, expect, it } from "vitest";
import { ContentError, emptyContent, parseContent, publishProblems } from "./content.schema";

const ok = () => {
  const c = emptyContent({ bride: "Thu Hà", groom: "Đức Minh", weddingDate: "2027-03-20" });
  c.events[0] = { label: "Lễ thành hôn", date: "2027-03-20", time: "11:00", venue: "Nhà hàng Hoa Sen", address: "25 Trần Phú" };
  c.photos = [{ assetId: "a1", role: "cover" }];
  return c;
};

describe("nội dung thiệp", () => {
  it("bản trống hợp lệ và mang ngày cưới sang lễ đầu tiên", () => {
    const c = emptyContent({ bride: "A", groom: "B", weddingDate: "2027-03-20" });
    expect(parseContent(c)).toEqual(c);
    expect(c.events[0]?.date).toBe("2027-03-20");
    expect(c.show).toEqual({ countdown: false, wishes: true, studio: true });
  });

  it("nháp được thiếu giờ và địa điểm, khoảng trắng thừa bị bỏ", () => {
    const c = ok();
    c.events[0]!.time = "";
    c.couple.bride.name = "  Thu Hà ";
    expect(parseContent(c).couple.bride.name).toBe("Thu Hà");
  });

  it.each([
    ["hai ảnh bìa", { photos: [{ assetId: "a", role: "cover" }, { assetId: "b", role: "cover" }] }],
    ["một ảnh dùng hai lần", { photos: [{ assetId: "a" }, { assetId: "a" }] }],
    ["bốn lễ", { events: Array(4).fill({ label: "", date: "", time: "", venue: "", address: "" }) }],
    ["ngày không có thật", { events: [{ label: "", date: "2027-02-30", time: "", venue: "", address: "" }] }],
    ["điểm giữ ngoài ảnh", { photos: [{ assetId: "a", focus: { x: 1.2, y: 0 } }] }],
    ["bản đồ không phải trang web", { events: [{ label: "", date: "", time: "", venue: "", address: "", mapUrl: "javascript:alert(1)" }] }],
    ["màu sai dạng", { style: { mode: "custom", accent: "red" } }],
    ["đường dẫn thay cho mã ảnh", { photos: [{ assetId: "https://x.vn/a.jpg" }] }],
  ])("từ chối %s", (_n, patch) => {
    expect(() => parseContent({ ...ok(), ...patch })).toThrow(ContentError);
  });

  it("đủ thông tin thì xuất bản được", () => {
    expect(publishProblems(ok())).toEqual([]);
  });

  it("chỉ ra từng chỗ còn thiếu theo đúng ô nhập", () => {
    const c = ok();
    c.couple.groom.name = "";
    c.photos = [];
    c.events[0]!.venue = "";
    expect(publishProblems(c).map((p) => p.field)).toEqual(["cover", "couple.groom.name", "events.0.venue"]);
  });

  it("không có lễ nào thì chưa xuất bản được", () => {
    expect(publishProblems({ ...ok(), events: [] }).map((p) => p.field)).toEqual(["events"]);
  });
});
