import { getContainer } from "@web/composition";
import { NewInvitationForm } from "@web/components/admin/new-invitation-form";
import { toChoice, usableTemplates } from "@web/lib/templates";

export const dynamic = "force-dynamic";

export default async function NewInvitationPage({ searchParams }: { searchParams: Promise<{ mau?: string }> }) {
  const { mau } = await searchParams;
  const templates = usableTemplates(await getContainer().license.entitlements());
  return (
    <div className="adm">
      {templates.length === 0 ? (
        <div className="empty">
          <h2>Chưa có mẫu thiệp nào</h2>
          <p>Gói của bạn chưa có mẫu. Liên hệ nền tảng để kiểm tra.</p>
        </div>
      ) : (
        <div style={{ maxWidth: 720 }}>
          <a className="link" href="/admin">
            Về danh sách
          </a>
          <h1 style={{ marginBottom: 24 }}>Tạo thiệp</h1>
          <NewInvitationForm templates={templates.map(toChoice)} picked={templates.find((t) => t.id === mau)?.id} />
        </div>
      )}
    </div>
  );
}
