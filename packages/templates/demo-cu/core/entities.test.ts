import { describe, expect, it } from "vitest";
import type { InvitationConfig } from "../shared-kernel/template-config.schema";
import { Couple, IncompleteInvitationError, Invitation } from "./entities";
import { EventInfo, Slug, WeddingDate } from "./value-objects";

const clock = { now: () => new Date("2026-01-05T00:00:00Z") };

const config: InvitationConfig = {
  theme: { primary: "#a63d5f", secondary: "#111111", fontTitle: "Playfair Display", fontBody: "Be Vietnam Pro" },
  musicKey: null,
  sections: [{ kind: "hero", title: "", subtitle: "", coverImage: "https://example.com/c.jpg" }],
};

function makeCouple(bride = "Hương", groom = "Minh") {
  return new Couple({
    id: "c-1",
    agencyId: "local",
    brideName: bride,
    groomName: groom,
    weddingDate: WeddingDate.from("2026-05-18"),
    contact: undefined,
  });
}

function makeInvitation() {
  return Invitation.create({
    id: "inv-1",
    agencyId: "local",
    couple: makeCouple(),
    slug: Slug.from("Minh Hương"),
    templateId: "classic",
    config,
  });
}

describe("Invitation aggregate", () => {
  it("mặc định là draft, chưa publish", () => {
    const inv = makeInvitation();
    expect(inv.status).toBe("draft");
    expect(inv.publishedAt).toBeNull();
  });

  it("publish thiếu event → IncompleteInvitationError", () => {
    const inv = makeInvitation();
    expect(() => inv.publish(clock)).toThrow(IncompleteInvitationError);
  });

  it("publish đủ event hoàn chỉnh → published + publishedAt từ clock", () => {
    const inv = makeInvitation();
    inv.replaceEvents([EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "Nhà trai")]);
    inv.publish(clock);
    expect(inv.status).toBe("published");
    expect(inv.publishedAt?.toISOString()).toBe("2026-01-05T00:00:00.000Z");
  });

  it("addGuests dedupe theo tên (trim + lowercase)", () => {
    const inv = makeInvitation();
    const added = inv.addGuests([" Minh ", "minh", "Bác Hùng"], () => "g-new");
    expect(added).toHaveLength(2);
    expect(added[0]?.displayName).toBe("Minh");
    expect(inv.guests).toHaveLength(2);
  });

  it("markGuestOpened chỉ set firstOpenedAt lần đầu (idempotent)", () => {
    const inv = makeInvitation();
    inv.addGuests(["Bác Hùng"], () => "g-1");
    inv.markGuestOpened("g-1", new Date("2026-04-01T10:00:00Z"));
    const second = inv.markGuestOpened("g-1", new Date("2026-04-02T10:00:00Z"));
    expect(inv.guests[0]?.firstOpenedAt?.toISOString()).toBe("2026-04-01T10:00:00.000Z");
    expect(second?.firstOpenedAt?.toISOString()).toBe("2026-04-01T10:00:00.000Z");
  });

  it("publish với tên cặp rỗng → IncompleteInvitationError", () => {
    const inv = Invitation.create({
      id: "inv-2",
      agencyId: "local",
      couple: makeCouple("  ", "Minh"),
      slug: Slug.from("test"),
      templateId: "classic",
      config,
    });
    inv.replaceEvents([EventInfo.from("Lễ", "2026-05-18T08:00:00Z", "Nhà trai")]);
    expect(() => inv.publish(clock)).toThrow(IncompleteInvitationError);
  });
});
