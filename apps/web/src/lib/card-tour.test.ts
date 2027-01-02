import { describe, expect, it } from "vitest";
import { currentStop, type Stop } from "./card-tour";

const stops: [Stop, number][] = [["open", 0], ["day", 1600], ["family", 900], ["reply", 3000], ["gift", 3000]];

describe("phần đang xem trên thiệp", () => {
  it("là phần gần nhất đã cuộn tới, không phụ thuộc thứ tự trong danh sách", () => {
    expect(currentStop(stops, 0, 800)).toBe("open");
    expect(currentStop(stops, 1000, 800)).toBe("family");
    expect(currentStop(stops, 1600, 800)).toBe("day");
  });
  it("hai phần cùng chỗ thì lấy phần đứng trước", () => expect(currentStop(stops, 3000, 800)).toBe("reply"));
  it("chưa tới phần nào thì không có", () => expect(currentStop([["day", 1600]], 0, 800)).toBeNull());
});
