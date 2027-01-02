import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { describeDay } from "@wedding/core";
import { InvitationCard, type PreviousReply } from "@wedding/templates";
import { getContainer } from "@web/composition";
import { loadCard, siteOrigin } from "@web/lib/card";
import { loadPublic } from "@web/lib/public-invitation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ k?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await loadPublic(slug);
  if (!found) return { title: "Không tìm thấy thiệp", robots: { index: false } };
  const { published, publishedAt } = found.invitation;
  const { bride, groom, weddingDate } = published.content.couple;
  const title = `Thiệp cưới ${bride.name} và ${groom.name}`;
  const description = `${describeDay(weddingDate).weekday}, ${weddingDate.split("-").reverse().join("/")}. Mở thiệp để xem chi tiết và trả lời.`;
  return {
    metadataBase: await siteOrigin(),
    title,
    description,
    robots: { index: false, follow: false },
    // Mã theo lần xuất bản để Zalo và Facebook lấy lại ảnh mới
    openGraph: { title, description, images: [{ url: `/og/${slug}?v=${publishedAt?.getTime()}`, width: 1200, height: 630 }] },
  };
}

export default async function InvitationPage({ params, searchParams }: Props) {
  const [{ slug }, { k }] = await Promise.all([params, searchParams]);
  const found = await loadPublic(slug);
  if (!found) notFound();
  const { invitation, decision } = found;
  const c = getContainer();
  const [card, guest, responses] = await Promise.all([
    loadCard(invitation.id, invitation.published.templateKey, invitation.published.content),
    typeof k === "string" ? c.guests.byKey(invitation.id, k) : null,
    c.guestResponses.listByInvitation(invitation.id),
  ]);

  const mine = guest && responses.find((r) => r.type === "rsvp" && r.source.kind === "guest" && r.source.guestId === guest.id);
  const previous: PreviousReply | null = mine ? { attending: mine.attending === true, partySize: mine.partySize } : null;
  const wishes = card.showWishes
    ? responses.filter((r) => r.type === "wish" && r.approved).slice(-20).map((r) => ({ name: r.senderName, text: r.message }))
    : [];

  return (
    <InvitationCard
      templateKey={invitation.published.templateKey}
      version={String(invitation.published.revision)}
      card={{ ...card, colors: invitation.published.colors, calendarUrl: card.calendarUrl && `/thiep/${slug}/lich` }}
      mode="guest"
      slug={slug}
      guestName={guest?.name ?? null}
      guestKey={guest?.key ?? null}
      previous={previous}
      open={decision.publicRespond}
      wishes={wishes}
    />
  );
}
