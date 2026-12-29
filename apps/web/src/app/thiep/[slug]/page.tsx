import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GetPublicInvitation, RecordView, verifyGuestLink } from "@wedding/core";
import { getTemplate } from "@wedding/templates";
import { getContainer } from "@web/composition";
import { hasOgImage } from "@web/adapters/og-image";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ g?: string }> };

async function loadPublic(slug: string) {
  const container = getContainer();
  const uc = new GetPublicInvitation({
    repo: container.invitations,
    license: container.license,
    clock: container.clock,
  });
  return uc.execute({ slug, agencyId: container.agencyId });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await loadPublic(slug);
  if (!result) {
    return { title: "Không tìm thấy thiệp" };
  }
  const { invitation } = result;
  const hero = invitation.config.sections.find((s) => s.kind === "hero");
  const cover =
    hero && hero.kind === "hero" ? hero.coverImage : "https://placehold.co/1080x1620";
  const ogReady = await hasOgImage(slug);
  const ogImage = ogReady
    ? { url: `/og/${slug}`, width: 1200, height: 630 }
    : { url: cover };
  return {
    title: `${invitation.couple.groomName} & ${invitation.couple.brideName} — Thiệp mời cưới`,
    description: `Trân trọng kính mời bạn đến dự lễ cưới của ${invitation.couple.groomName} và ${invitation.couple.brideName}.`,
    openGraph: {
      title: `Thiệp mời cưới ${invitation.couple.groomName} & ${invitation.couple.brideName}`,
      description: "Nhấn để xem thiệp và xác nhận tham dự.",
      images: [ogImage],
    },
  };
}

export default async function InvitationPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { g } = await searchParams;
  const container = getContainer();
  const result = await loadPublic(slug);
  if (!result) {
    notFound();
  }
  const { invitation, decision } = result;

  let guestName: string | null = null;
  if (g) {
    const payload = verifyGuestLink(container.guestSecret, g);
    if (payload && payload.invitationId === invitation.id) {
      guestName = payload.name;
    }
  }

  // Ghi nhận lượt xem (SSR ghi 1 lần mỗi lần mở trang — không có endpoint view riêng để tránh đếm kép)
  await new RecordView({
    responses: container.guestResponses,
    invitations: container.invitations,
    summary: container.summary,
    clock: container.clock,
    makeId: () => crypto.randomUUID(),
    guestSecret: container.guestSecret,
    viewStore: container.views,
    license: container.license,
  }).execute({ slug, agencyId: container.agencyId, guestToken: g ?? null });

  if (!decision.publicRespond) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          textAlign: "center",
          padding: "2rem",
          fontFamily: "Georgia, serif",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.6rem", marginBottom: "0.75rem" }}>Lễ cưới đã diễn ra</h1>
          <p style={{ opacity: 0.75 }}>
            Cảm ơn bạn đã quan tâm đến đám cưới của {invitation.couple.groomName} & {invitation.couple.brideName}.
          </p>
        </div>
      </main>
    );
  }

  const responses = await container.guestResponses.listByInvitation(invitation.id);
  const wishWall = responses
    .filter((r) => r.type === "wish" && r.approved)
    .slice(-20)
    .map((r) => ({ senderName: r.senderName, message: r.message }));

  const template = getTemplate(invitation.templateId) ?? getTemplate("classic")!;
  const Template = template.component;

  return (
    <Template
      config={invitation.config}
      events={invitation.events.map((e) => ({ ...e.fields }))}
      wishWall={wishWall}
      guestName={guestName}
      guestToken={g ?? null}
      canRespond={decision.publicRespond}
      showBanner={decision.marketingBanner}
      slug={slug}
    />
  );
}
