import { notFound } from "next/navigation";
import { VerifyCoupleEditLink } from "@wedding/core";
import { getContainer } from "@web/composition";
import { updateCoupleContentAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function CoupleEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { token } = await params;
  const query = await searchParams;
  const container = getContainer();

  const invitation = await new VerifyCoupleEditLink({
    repo: container.invitations,
    clock: container.clock,
    guestSecret: container.guestSecret,
  }).execute({ token });

  if (!invitation) {
    notFound();
  }

  const hero = invitation.config.sections.find((s) => s.kind === "hero");
  const coupleInfo = invitation.config.sections.find((s) => s.kind === "couple-info");
  const story = invitation.config.sections.find((s) => s.kind === "story");
  const gallery = invitation.config.sections.find((s) => s.kind === "gallery");

  return (
    <main style={{ maxWidth: 640, margin: "2.5rem auto", padding: "0 1.25rem", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: "1.6rem", marginBottom: "0.35rem" }}>
        Chỉnh sửa nội dung thiệp {invitation.couple.groomName} & {invitation.couple.brideName}
      </h1>
      <p style={{ opacity: 0.75, marginBottom: "1.5rem", fontSize: "0.95rem" }}>
        Hai bạn có thể cập nhật tiêu đề, lời giới thiệu, câu chuyện và danh sách ảnh. Thời gian lễ và trạng thái xuất bản do studio quản lý.
      </p>

      {query.saved ? (
        <p style={{ padding: "0.75rem 1rem", background: "#e8f5e9", color: "#1b5e20", borderRadius: 8, marginBottom: "1rem" }}>
          Đã lưu nội dung thiệp thành công!
        </p>
      ) : null}

      <form action={updateCoupleContentAction} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <input type="hidden" name="token" value={token} />

        <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          <span>Tiêu đề mở đầu</span>
          <input
            name="heroTitle"
            defaultValue={hero && hero.kind === "hero" ? hero.title : ""}
            style={{ padding: "0.55rem", border: "1px solid #ccc", borderRadius: 6 }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          <span>Dòng phụ mở đầu</span>
          <input
            name="heroSubtitle"
            defaultValue={hero && hero.kind === "hero" ? hero.subtitle : ""}
            style={{ padding: "0.55rem", border: "1px solid #ccc", borderRadius: 6 }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          <span>Lời giới thiệu</span>
          <textarea
            name="intro"
            rows={4}
            defaultValue={coupleInfo && coupleInfo.kind === "couple-info" ? coupleInfo.intro : ""}
            style={{ padding: "0.55rem", border: "1px solid #ccc", borderRadius: 6 }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          <span>Tiêu đề câu chuyện</span>
          <input
            name="storyHeading"
            defaultValue={story && story.kind === "story" ? story.heading : "Câu chuyện của hai bạn"}
            style={{ padding: "0.55rem", border: "1px solid #ccc", borderRadius: 6 }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          <span>Nội dung câu chuyện (mỗi đoạn một dòng)</span>
          <textarea
            name="storyText"
            rows={5}
            defaultValue={story && story.kind === "story" ? story.paragraphs.join("\n") : ""}
            style={{ padding: "0.55rem", border: "1px solid #ccc", borderRadius: 6 }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          <span>Danh sách URL ảnh album (mỗi URL một dòng)</span>
          <textarea
            name="galleryImages"
            rows={4}
            defaultValue={gallery && gallery.kind === "gallery" ? gallery.images.join("\n") : ""}
            style={{ padding: "0.55rem", border: "1px solid #ccc", borderRadius: 6 }}
          />
        </label>

        <button
          type="submit"
          style={{
            padding: "0.75rem 1.25rem",
            background: "#8b3a4c",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Lưu thay đổi
        </button>
      </form>
    </main>
  );
}
