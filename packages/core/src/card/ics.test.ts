import { describe, expect, it } from "vitest";
import { emptyContent } from "../shared-kernel/content.schema";
import { calendarFile } from "./ics";

const NOW = new Date("2027-01-01T03:00:00Z");
const base = () => emptyContent({ bride: "Thu Hà", groom: "Đức Minh", weddingDate: "2027-11-20" });

describe("tệp lịch", () => {
  it("mỗi lễ một mục, giờ Việt Nam đổi sang giờ quốc tế, dấu phẩy được thoát", () => {
    const c = base();
    c.events = [
      { label: "Lễ vu quy", date: "2027-11-20", time: "05:30", venue: "Tư gia", address: "12 Lạch Tray, Hải Phòng" },
      { label: "Tiệc cưới", date: "2027-11-20", time: "11:00", venue: "Hoa Sen", address: "" },
    ];
    const ics = calendarFile(c, NOW)!;
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics).toContain("DTSTART:20271119T223000Z\r\nDTEND:20271120T013000Z");
    expect(ics).toContain("DTSTART:20271120T040000Z");
    expect(ics).toContain("SUMMARY:Lễ vu quy\\, Thu Hà và Đức Minh");
    expect(ics).toContain("LOCATION:Tư gia\\, 12 Lạch Tray\\, Hải Phòng");
    expect(new Set(ics.match(/UID:.*/g)).size).toBe(2);
  });
  it("chưa có giờ thì tính cả ngày, kể cả khi chưa nhập lễ nào", () => {
    const c = base();
    expect(calendarFile(c, NOW)).toContain("DTSTART;VALUE=DATE:20271120\r\nDTEND;VALUE=DATE:20271121");
    expect(calendarFile({ ...c, events: [] }, NOW)).toContain("SUMMARY:Đám cưới\\, Thu Hà và Đức Minh");
  });
  it("chưa có ngày cưới thì không có tệp", () => {
    const c = base();
    c.couple.weddingDate = "";
    expect(calendarFile(c, NOW)).toBeNull();
  });
  it("xuống dòng trong ô nhập không chen được dòng mới vào tệp", () => {
    const c = base();
    c.events[0]!.venue = "A\r\nEND:VCALENDAR";
    expect(calendarFile(c, NOW)).toContain("LOCATION:A\\nEND:VCALENDAR\r\n");
  });
});
