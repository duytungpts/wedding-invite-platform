"use server";

import { redirect } from "next/navigation";
import {
  assertAdminWrite,
  Couple,
  CreateCoupleEditLink,
  EventInfo,
  IncompleteInvitationError,
  parseInvitationConfig,
  parseLocalDateTime,
  PolicyBlockedError,
  PublishInvitation,
  WeddingDate,
  type InvitationSection,
} from "@wedding/core";
import { getContainer, type Container } from "@web/composition";
import { generateOgImage } from "@web/adapters/og-image";

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

/** C2: mọi write action của admin qua cửa này — lapsed → redirect kèm thông báo gia hạn. */
async function guardAdminWrite(container: Container, id: string): Promise<void> {
  try {
    await assertAdminWrite(container.license, container.clock);
  } catch (err) {
    if (err instanceof PolicyBlockedError) {
      redirect(`/admin/invitations/${id}?error=${encodeURIComponent(err.message)}`);
    }
    throw err;
  }
}

export async function updateInvitationAction(formData: FormData): Promise<void> {
  const container = getContainer();
  const id = str(formData, "invitationId");
  await guardAdminWrite(container, id);
  const invitation = await container.invitations.byId(id, container.agencyId);
  if (!invitation) {
    redirect("/admin");
  }

  const bride = str(formData, "brideName");
  const groom = str(formData, "groomName");
  const dateIso = str(formData, "weddingDate");
  if (bride && groom && dateIso) {
    invitation.couple = new Couple({
      ...invitation.couple.fields,
      brideName: bride,
      groomName: groom,
      weddingDate: WeddingDate.from(dateIso),
    });
  }

  const events = [];
  for (let i = 1; i <= 3; i++) {
    const label = str(formData, `event-label-${i}`);
    const datetime = str(formData, `event-datetime-${i}`);
    const location = str(formData, `event-location-${i}`);
    if (label && datetime && location) {
      // datetime-local không có múi giờ → hiểu là giờ VN (I3: không trôi 7h mỗi lần lưu)
      events.push(EventInfo.from(label, parseLocalDateTime(datetime).toISOString(), location));
    }
  }
  invitation.replaceEvents(events);

  const heroTitle = str(formData, "heroTitle");
  const heroSubtitle = str(formData, "heroSubtitle");
  const coverImage = str(formData, "coverImage");
  const intro = String(formData.get("intro") ?? "");
  const storyHeading = str(formData, "storyHeading");
  const story = String(formData.get("storyText") ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const gallery = String(formData.get("galleryImages") ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => /^https?:\/\//.test(s) || s.startsWith("/media/"));
  const music = str(formData, "musicKey");

  const sections: InvitationSection[] = [];
  if (heroTitle || coverImage) {
    sections.push({
      kind: "hero",
      title: heroTitle || `${invitation.couple.brideName} & ${invitation.couple.groomName}`,
      subtitle: heroSubtitle,
      coverImage: coverImage || "https://placehold.co/1080x1620",
    });
  }
  sections.push({
    kind: "couple-info",
    brideName: invitation.couple.brideName,
    groomName: invitation.couple.groomName,
    groomParents: str(formData, "groomParents") || undefined,
    brideParents: str(formData, "brideParents") || undefined,
    intro,
  });
  if (events.length > 0) {
    sections.push({ kind: "countdown", heading: "Đếm ngược ngày chung đôi" });
    sections.push({ kind: "events", heading: str(formData, "eventsHeading") || "Thời gian & địa điểm" });
  }
  if (story.length > 0) {
    sections.push({ kind: "story", heading: storyHeading || "Câu chuyện của hai bạn", paragraphs: story });
  }
  if (gallery.length > 0) {
    sections.push({ kind: "gallery", images: gallery });
  }
  const qrBank = str(formData, "qrBankName");
  const qrNumber = str(formData, "qrAccountNumber");
  const qrHolder = str(formData, "qrAccountHolder");
  const qrImageUrl = str(formData, "qrImageUrl");
  const qrNote = str(formData, "qrNote");
  if (qrBank && qrNumber && qrHolder) {
    sections.push({
      kind: "gift-qr",
      heading: str(formData, "qrHeading") || "Hộp mừng cưới",
      bankName: qrBank,
      accountNumber: qrNumber,
      accountHolder: qrHolder,
      qrImageUrl:
        qrImageUrl && (/^https?:\/\//.test(qrImageUrl) || qrImageUrl.startsWith("/media/"))
          ? qrImageUrl
          : undefined,
      note: qrNote || undefined,
    });
  }
  sections.push({ kind: "wishes", heading: "Lời chúc" });
  sections.push({ kind: "rsvp", heading: "Xác nhận tham dự" });

  invitation.showcase = formData.get("showcase") === "on";
  invitation.config = parseInvitationConfig({
    theme: invitation.config.theme,
    musicKey: music || null,
    sections,
  });

  await container.invitations.save(invitation);
  redirect(`/admin/invitations/${id}?saved=1`);
}

export async function publishInvitationAction(formData: FormData): Promise<void> {
  const container = getContainer();
  const id = str(formData, "invitationId");
  await guardAdminWrite(container, id);
  const publish = new PublishInvitation({
    repo: container.invitations,
    clock: container.clock,
    license: container.license,
  });
  try {
    await publish.execute({ invitationId: id, agencyId: container.agencyId });
  } catch (err) {
    if (err instanceof IncompleteInvitationError) {
      redirect(`/admin/invitations/${id}?error=${encodeURIComponent(err.message)}`);
    }
    throw err;
  }
  try {
    const published = await container.invitations.byId(id, container.agencyId);
    if (published) {
      await generateOgImage({ invitation: published });
    }
  } catch (err) {
    console.error("[og-image] Không tạo được og-image sau publish:", err);
  }
  redirect(`/admin/invitations/${id}?published=1`);
}

export async function addGuestsAction(formData: FormData): Promise<void> {
  const container = getContainer();
  const id = str(formData, "invitationId");
  await guardAdminWrite(container, id);
  const invitation = await container.invitations.byId(id, container.agencyId);
  if (!invitation) {
    redirect("/admin");
  }
  const names = String(formData.get("guestNames") ?? "").split(/\r?\n/);
  invitation.addGuests(names, () => crypto.randomUUID());
  await container.invitations.save(invitation);
  redirect(`/admin/invitations/${id}?guests=1#guests`);
}

export async function createCoupleLinkAction(formData: FormData): Promise<void> {
  const container = getContainer();
  const id = str(formData, "invitationId");
  await guardAdminWrite(container, id);
  const uc = new CreateCoupleEditLink({
    repo: container.invitations,
    license: container.license,
    clock: container.clock,
    guestSecret: container.guestSecret,
  });
  const { url } = await uc.execute({ invitationId: id, agencyId: container.agencyId });
  redirect(`/admin/invitations/${id}?coupleLink=${encodeURIComponent(url)}#couple-link`);
}

export async function approveWishAction(formData: FormData): Promise<void> {
  const container = getContainer();
  const responseId = str(formData, "responseId");
  const invitationId = str(formData, "invitationId");
  await guardAdminWrite(container, invitationId);
  const responses = await container.guestResponses.listByInvitation(invitationId);
  const target = responses.find((r) => r.id === responseId);
  if (!target) {
    redirect(`/admin/invitations/${invitationId}/rsvp`);
  }
  target.approve();
  await container.guestResponses.update(target);
  await container.summary.recount(invitationId);
  redirect(`/admin/invitations/${invitationId}/rsvp`);
}
