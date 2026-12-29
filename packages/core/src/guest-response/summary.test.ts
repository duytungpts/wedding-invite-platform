import { describe, expect, it } from "vitest";
import { GuestResponse } from "./entities";
import { computeSummary } from "./summary";

const at = new Date("2026-04-01T09:00:00Z");
const base = { agencyId: "local", invitationId: "inv-1", ipHash: "ip", createdAt: at };

describe("computeSummary", () => {
  it("đếm yes/no theo guest unique, anonymous đếm từng cái", () => {
    const rows = [
      GuestResponse.rsvp({ id: "1", ...base, source: { kind: "guest", guestId: "g-1" }, senderName: "A", attending: true, partySize: 2, message: "" }),
      GuestResponse.rsvp({ id: "2", ...base, source: { kind: "guest", guestId: "g-1" }, senderName: "A", attending: true, partySize: 2, message: "" }),
      GuestResponse.rsvp({ id: "3", ...base, source: { kind: "anonymous" }, senderName: "Lạ 1", attending: true, partySize: 1, message: "" }),
      GuestResponse.rsvp({ id: "4", ...base, source: { kind: "anonymous" }, senderName: "Lạ 2", attending: false, partySize: 0, message: "" }),
    ];
    expect(computeSummary(rows)).toEqual({ rsvpYes: 2, rsvpNo: 1, wishes: 0 });
  });

  it("wish chỉ đếm khi approved; RSVP partySize 0 attending false vào rsvpNo", () => {
    const pending = GuestResponse.wish({ id: "5", ...base, source: { kind: "guest", guestId: "g-2" }, senderName: "B", message: "chúc", ipHash: base.ipHash, createdAt: at });
    const approved = GuestResponse.wish({ id: "6", ...base, source: { kind: "guest", guestId: "g-3" }, senderName: "C", message: "chúc 2", ipHash: base.ipHash, createdAt: at });
    approved.approve();
    const declined = GuestResponse.rsvp({ id: "7", ...base, source: { kind: "guest", guestId: "g-4" }, senderName: "D", attending: false, partySize: 0, message: "", ipHash: base.ipHash, createdAt: at });
    expect(computeSummary([pending, approved, declined])).toEqual({ rsvpYes: 0, rsvpNo: 1, wishes: 1 });
  });

  it("mảng rỗng → zero", () => {
    expect(computeSummary([])).toEqual({ rsvpYes: 0, rsvpNo: 0, wishes: 0 });
  });
});
