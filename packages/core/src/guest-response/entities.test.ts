import { describe, expect, it } from "vitest";
import { GuestResponse } from "./entities";

const base = {
  id: "r-1",
  agencyId: "local",
  invitationId: "inv-1",
  senderName: "Bác Hùng",
  message: "",
  ipHash: "abc123",
  createdAt: new Date("2026-04-01T09:00:00Z"),
};

describe("GuestResponse", () => {
  it("rsvp clamp partySize vào khoảng 0..10", () => {
    const low = GuestResponse.rsvp({ ...base, source: { kind: "anonymous" }, attending: true, partySize: -3 });
    const high = GuestResponse.rsvp({ ...base, source: { kind: "anonymous" }, attending: true, partySize: 99 });
    expect(low.partySize).toBe(0);
    expect(high.partySize).toBe(10);
  });

  it("wish mặc định approved = false", () => {
    const w = GuestResponse.wish({ ...base, source: { kind: "guest", guestId: "g-1" }, message: "Chúc mừng hai bạn!" });
    expect(w.type).toBe("wish");
    expect(w.approved).toBe(false);
    expect(w.attending).toBeNull();
  });

  it("approve chuyển approved sang true", () => {
    const w = GuestResponse.wish({ ...base, source: { kind: "guest", guestId: "g-1" }, message: "Chúc" });
    w.approve();
    expect(w.approved).toBe(true);
  });

  it("rsvp từ guest giữ guestId", () => {
    const r = GuestResponse.rsvp({ ...base, source: { kind: "guest", guestId: "g-7" }, attending: false, partySize: 0 });
    expect(r.source).toEqual({ kind: "guest", guestId: "g-7" });
  });
});
