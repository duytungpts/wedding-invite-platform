import { describe, expect, it } from "vitest";
import { boardTasks, daysText, filterBoard, nextStep, sortBoard, stageOf, type BoardCard } from "./board";

const TODAY = "2027-03-10";
const card = (id: string, weddingDate: string, more: Partial<BoardCard> = {}): BoardCard => ({
  id, weddingDate, coupleNames: id, templateKey: "cham@1", cover: null, published: true, edited: false, guests: 0, replied: 0, replies: 0, people: 0, wishesWaiting: 0, ...more,
});

describe("danh sách thiệp", () => {
  it("đám sắp tới lên trước, đám đã qua xếp sau", () => {
    const list = [card("cu", "2026-01-01"), card("xa", "2027-09-01"), card("vua-qua", "2027-03-09"), card("hom-nay", TODAY), card("gan", "2027-03-20")];
    expect(sortBoard(list, TODAY).map((c) => c.id)).toEqual(["hom-nay", "gan", "xa", "vua-qua", "cu"]);
  });

  it("nói số ngày còn lại", () => {
    expect([TODAY, "2027-03-11", "2027-03-09"].map((d) => daysText(d, TODAY))).toEqual(["Cưới hôm nay", "Còn 1 ngày", "Đã cưới"]);
  });

  it("chia giai đoạn theo ngày cưới và xuất bản", () => {
    const stage = (date: string, published: boolean) => stageOf(card("x", date, { published }), TODAY);
    expect([stage("2027-04-01", false), stage(TODAY, true), stage("2027-03-09", true), stage("2027-03-09", false), stage("", false)]).toEqual(["draft", "inviting", "done", "done", "draft"]);
  });

  it("tìm tên không cần gõ dấu, kết hợp với giai đoạn", () => {
    const list = [card("Thu Hà và Đức Minh", "2027-04-01"), card("Ngọc Ánh và Đăng Khoa", "2027-04-01", { published: false })];
    const ids = (...args: [Parameters<typeof filterBoard>[2], string]) => filterBoard(list, TODAY, ...args).map((c) => c.id);
    expect(ids(null, " duc ")).toEqual(["Thu Hà và Đức Minh"]);
    expect(ids(null, "Đăng")).toEqual(["Ngọc Ánh và Đăng Khoa"]);
    expect(ids("draft", "duc")).toEqual([]);
    expect(ids(null, "")).toHaveLength(2);
  });

  it("gợi ý đúng một việc tiếp theo", () => {
    const next = (date: string, more: Partial<BoardCard>) => nextStep(card("x", date, more), TODAY).label;
    expect(next("2027-04-01", { published: false })).toBe("Soạn tiếp");
    expect(next("2027-04-01", { edited: true })).toBe("Cập nhật thiệp");
    expect(next("2027-04-01", {})).toBe("Lấy link mời");
    expect(next("2027-04-01", { edited: true, wishesWaiting: 1 })).toBe("Duyệt lời chúc");
    expect(next("2027-01-01", {})).toBe("Xem phản hồi");
    expect(next("2027-01-01", { published: false })).toBe("Mở thiệp");
  });

  it("chỉ nêu việc đang có, và dẫn tới thiệp gấp nhất", () => {
    expect(boardTasks([card("a", "2027-03-20")], 0, TODAY)).toEqual([]);
    const tasks = boardTasks(
      [
        card("nhap-xa", "2027-08-01", { published: false }),
        card("nhap-sau", "2027-04-05", { published: false }),
        card("nhap-gan", "2027-03-12", { published: false }),
        card("nhap-cu", "2027-01-01", { published: false }),
        card("chuc", "2027-03-01", { wishesWaiting: 3 }),
        card("sua", "2027-05-01", { edited: true }),
      ],
      2,
      TODAY,
    );
    expect(tasks.map((t) => [t.href, t.count])).toEqual([
      ["/admin/khach-hoi", 2],
      ["/admin/invitations/chuc/phan-hoi", 3],
      ["/admin/invitations/nhap-gan", 2],
      ["/admin/invitations/sua", 1],
    ]);
  });
});
