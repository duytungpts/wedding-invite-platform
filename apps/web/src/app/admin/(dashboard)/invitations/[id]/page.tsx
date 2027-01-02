import { notFound } from "next/navigation";
import { findTemplate } from "@wedding/core";
import { getContainer } from "@web/composition";
import { InvitationEditor } from "@web/components/admin/editor/editor";
import { InvitationHeader } from "@web/components/admin/invitation-header";
import { toEditorPhoto } from "@web/lib/editor-photo";
import { toChoice, usableTemplates } from "@web/lib/templates";

export const dynamic = "force-dynamic";

export default async function EditInvitationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getContainer();
  const invitation = await c.invitations.byId(id, c.agencyId);
  if (!invitation) notFound();
  const [profile, assets, rights] = await Promise.all([c.agencyProfile.get(), c.mediaStore.listByInvitation(id), c.license.entitlements()]);

  // Mẫu thiệp này đang dùng luôn chọn được, kể cả khi gói đã đổi
  const current = findTemplate(invitation.templateKey);
  const templates = usableTemplates(rights);
  if (current && !templates.some((t) => t.id === current.id)) templates.unshift(current);

  const review = invitation.review && invitation.review.expiresAt > c.clock.now() ? invitation.review : null;
  return (
    <div className="adm">
      <InvitationHeader invitation={invitation} tab="content" />
      <InvitationEditor
        id={id}
        initial={{ content: invitation.draft, templateId: invitation.templateKey.split("@")[0]!, revision: invitation.revision }}
        publishedRevision={invitation.published?.revision ?? null}
        reviewPath={review && `/xem-thu/${review.token}`}
        photos={assets.map(toEditorPhoto)}
        templates={templates.map(toChoice)}
        studioName={profile.name}
      />
    </div>
  );
}
