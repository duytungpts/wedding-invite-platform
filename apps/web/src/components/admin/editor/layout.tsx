"use client";

import { arrangeSections, HEADING_FONTS, MAX_STORY, VARIANTS, type Design, type InvitationContent, type Look, type SectionId, type StoryItem } from "@wedding/core/client";
import type { EditorPhoto } from "@web/lib/editor-photo";
import { Check, Field, Section } from "./fields";

// Các mục soạn dùng chung cho mọi mẫu dựng theo phần.

const NAMES: Record<SectionId, string> = {
  hero: "Mở đầu", invite: "Lời mời", couple: "Cô dâu, chú rể", story: "Chuyện tình", gallery: "Ảnh cưới", day: "Ngày cưới",
  schedule: "Chương trình", place: "Địa điểm", rsvp: "Xác nhận tham dự", wishes: "Lời chúc", gift: "Mừng cưới", thanks: "Lời cảm ơn",
};

type Edit = (change: (c: InvitationContent) => InvitationContent) => void;

export function LayoutSection({ content, design, edit }: { content: InvitationContent; design: Design; edit: Edit }) {
  const sections = arrangeSections(content, design.sections);
  const ids = sections.map((s) => s.id);
  const hidden = sections.filter((s) => s.hidden).map((s) => s.id);
  const look = content.look ?? {};
  const setLook = (patch: Partial<Look>) => edit((c) => ({ ...c, look: { ...c.look, ...patch } }));
  const setLayout = (order: SectionId[], off: SectionId[]) => edit((c) => ({ ...c, layout: { order, hidden: off } }));
  const move = (i: number, to: number) => {
    const order = [...ids];
    order.splice(to, 0, ...order.splice(i, 1));
    setLayout(order, hidden);
  };
  return (
    <>
      <Section id="muc-bocuc" title="Các phần của thiệp" note="Đổi thứ tự, ẩn bớt hoặc chọn kiểu trình bày khác. Phần chưa có nội dung thì thiệp tự bỏ qua.">
        <ol className="phan">
          {sections.map((s, i) => (
            <li key={s.id} className={s.hidden ? "an" : undefined} data-section={s.id}>
              <b>{NAMES[s.id]}</b>
              <select
                aria-label={`Kiểu của phần ${NAMES[s.id]}`}
                value={s.variant}
                onChange={(e) => setLook({ variants: { ...look.variants, [s.id]: e.target.value } })}
              >
                {Object.entries(VARIANTS[s.id]).map(([key, name]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
              {s.id !== "hero" && (
                <span>
                  <button type="button" className="link" aria-label={`Đưa ${NAMES[s.id]} lên`} disabled={i === 1} onClick={() => move(i, i - 1)}>
                    Lên
                  </button>
                  <button type="button" className="link" aria-label={`Đưa ${NAMES[s.id]} xuống`} disabled={i === sections.length - 1} onClick={() => move(i, i + 1)}>
                    Xuống
                  </button>
                  <button
                    type="button"
                    className="link"
                    aria-label={`${s.hidden ? "Hiện" : "Ẩn"} ${NAMES[s.id]}`}
                    onClick={() => setLayout(ids, s.hidden ? hidden.filter((x) => x !== s.id) : [...hidden, s.id])}
                  >
                    {s.hidden ? "Hiện" : "Ẩn"}
                  </button>
                </span>
              )}
            </li>
          ))}
        </ol>
        {(content.layout || look.variants) && (
          <button
            type="button"
            className="link"
            onClick={() => edit(({ layout: _, ...c }) => ({ ...c, look: { ...c.look, variants: undefined } }))}
          >
            Trả về bố cục của mẫu
          </button>
        )}
      </Section>

      <Section id="muc-kieu" title="Chữ, nền và chuyển động">
        <div className="two">
          <div className="f">
            <label htmlFor="look-font">Chữ của tên và tiêu đề</label>
            <select id="look-font" value={look.font ?? "auto"} onChange={(e) => setLook({ font: e.target.value as Look["font"] })}>
              <option value="auto">Theo mẫu</option>
              {Object.entries(HEADING_FONTS).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="f">
            <label htmlFor="look-motion">Chuyển động khi cuộn</label>
            <select id="look-motion" value={look.motion ?? "auto"} onChange={(e) => setLook({ motion: e.target.value as Look["motion"] })}>
              <option value="auto">Theo mẫu</option>
              <option value="gentle">Nhẹ, chỉ hiện dần</option>
              <option value="none">Tắt</option>
            </select>
          </div>
        </div>
        <div className="row" style={{ flexDirection: "column", alignItems: "flex-start" }}>
          <Check checked={look.ornament ?? true} onChange={(ornament) => setLook({ ornament })}>
            Hoa lá và hình trang trí
          </Check>
          <Check checked={look.plain ?? false} onChange={(plain) => setLook({ plain })}>
            Một màu nền cho cả thiệp
          </Check>
        </div>
      </Section>
    </>
  );
}

export function StorySection({ content, assets, edit }: { content: InvitationContent; assets: ReadonlyMap<string, EditorPhoto>; edit: Edit }) {
  const story = content.story ?? [];
  const photos = content.photos.filter((p) => assets.has(p.assetId));
  const set = (next: StoryItem[]) => edit((c) => ({ ...c, story: next }));
  const patch = (n: number, change: Partial<StoryItem>) => set(story.map((s, i) => (i === n ? { ...s, ...change } : s)));
  return (
    <Section id="muc-chuyen" title="Chuyện tình" note={`Không bắt buộc. Tối đa ${MAX_STORY} mốc, ví dụ lần đầu gặp, ngày cầu hôn.`}>
      {story.map((s, n) => (
        <div key={n} className="evx">
          <div className="two">
            <Field id={`story.${n}.when`} label="Thời gian" value={s.when} maxLength={40} placeholder="Mùa thu 2021" errors={{}} onChange={(when) => patch(n, { when })} />
            <Field id={`story.${n}.title`} label="Tên mốc" value={s.title} maxLength={80} errors={{}} onChange={(title) => patch(n, { title })} />
          </div>
          <div className="f">
            <label htmlFor={`story.${n}.text`}>Kể ngắn</label>
            <textarea id={`story.${n}.text`} maxLength={400} value={s.text} onChange={(e) => patch(n, { text: e.target.value })} />
          </div>
          {photos.length > 0 && (
            <fieldset className="anh-moc">
              <legend>Ảnh của mốc này</legend>
              <div className="chon-anh">
                <label>
                  <input type="radio" name={`story-${n}`} checked={!photos.some((p) => p.assetId === s.assetId)} onChange={() => patch(n, { assetId: undefined })} />
                  <span>Không ảnh</span>
                </label>
                {photos.map((p, i) => (
                  <label key={p.assetId}>
                    <input type="radio" name={`story-${n}`} checked={p.assetId === s.assetId} onChange={() => patch(n, { assetId: p.assetId })} />
                    <img src={assets.get(p.assetId)!.url} alt={`Ảnh ${i + 1}`} loading="lazy" />
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <button type="button" className="link" onClick={() => set(story.filter((_, i) => i !== n))}>
            Bỏ mốc này
          </button>
        </div>
      ))}
      {story.length < MAX_STORY && (
        <button type="button" className="btn ghost" onClick={() => set([...story, { when: "", title: "", text: "" }])}>
          Thêm một mốc
        </button>
      )}
    </Section>
  );
}
