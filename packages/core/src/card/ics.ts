import type { InvitationContent } from "../shared-kernel/content.schema";
import { eventInstant } from "./calendar";

const HOURS = 3;

const escape = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
const utc = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, "");
const dayOnly = (iso: string, add = 0) => new Date(Date.parse(iso) + add * 86_400_000).toISOString().slice(0, 10).replace(/-/g, "");

/** Tệp lịch để khách lưu vào điện thoại: mỗi lễ một mục, lễ chưa có giờ thì tính cả ngày. null khi chưa có ngày cưới. */
export function calendarFile(content: InvitationContent, now: Date): string | null {
  const { bride, groom, weddingDate } = content.couple;
  if (!weddingDate) return null;
  const couple = `${bride.name || "Cô dâu"} và ${groom.name || "Chú rể"}`;
  const dated = content.events.filter((e) => e.date && (e.label || e.venue));
  const all = dated.length ? dated : [{ label: "", date: weddingDate, time: "", venue: "", address: "" }];
  const entries = all.flatMap((e, i) => {
    const start = eventInstant(e);
    const place = [e.venue, e.address].filter(Boolean).join(", ");
    return [
      "BEGIN:VEVENT",
      `UID:${escape(`${weddingDate}-${i}-${bride.name}-${groom.name}`)}`,
      `DTSTAMP:${utc(now)}`,
      ...(start
        ? [`DTSTART:${utc(start)}`, `DTEND:${utc(new Date(start.getTime() + HOURS * 3_600_000))}`]
        : [`DTSTART;VALUE=DATE:${dayOnly(e.date)}`, `DTEND;VALUE=DATE:${dayOnly(e.date, 1)}`]),
      `SUMMARY:${escape(`${e.label || "Đám cưới"}, ${couple}`)}`,
      ...(place ? [`LOCATION:${escape(place)}`] : []),
      "END:VEVENT",
    ];
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Thiep cuoi//VI", ...entries, "END:VCALENDAR", ""].join("\r\n");
}
