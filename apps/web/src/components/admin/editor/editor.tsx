"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MAX_EVENTS, MUSIC, publishProblems, type CardEvent, type InvitationContent, type MusicKey, type PublishProblem } from "@wedding/core/client";
import type { PreviewMessage } from "@web/app/xem-truoc/[id]/preview-bridge";
import type { EditorPhoto } from "@web/lib/editor-photo";
import type { TemplateChoice } from "@web/lib/templates";
import { IPhone } from "../../iphone";
import { callApi, copyText } from "../api";
import { TemplatePicker } from "../template-picker";
import { useToast } from "../toast";
import { ColorPicker } from "./colors";
import { Check, Field, Section, type Errors } from "./fields";
import { LayoutSection, StorySection } from "./layout";
import { GiftsSection } from "./gifts";
import { PhotosSection } from "./photos";
import { SectionNav } from "./section-nav";
import { useDraft } from "./use-draft";

type Person = InvitationContent["couple"]["bride"];

export function InvitationEditor(props: {
  id: string;
  initial: { content: InvitationContent; templateId: string; revision: number };
  publishedRevision: number | null;
  reviewPath: string | null;
  photos: EditorPhoto[];
  templates: TemplateChoice[];
  studioName: string;
}) {
  const { id, templates } = props;
  const frame = useRef<HTMLIFrameElement>(null);
  const tell = (message: PreviewMessage) => frame.current?.contentWindow?.postMessage(message, location.origin);
  const draft = useDraft(id, props.initial, () => tell({ preview: "refresh" }));
  const { content, templateId } = draft.value;
  const [published, setPublished] = useState(props.publishedRevision);
  const [reviewPath, setReviewPath] = useState(props.reviewPath);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [uploaded, setUploaded] = useState<EditorPhoto[]>([]);
  const [toastView, toast] = useToast();
  const assets = useMemo(() => new Map([...props.photos, ...uploaded].map((p) => [p.id, p])), [props.photos, uploaded]);
  const template = templates.find((t) => t.id === templateId) ?? templates[0]!;
  const blocked = draft.state.kind === "blocked";
  const changed = published !== null && (published !== draft.revision || draft.dirty);

  // Sửa trường nào thì bỏ dòng lỗi của trường đó
  const edit = (change: (c: InvitationContent) => InvitationContent, ...fields: string[]) => {
    draft.update((v) => ({ ...v, content: change(v.content) }));
    if (fields.some((f) => errors[f])) setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !fields.includes(k))));
  };
  const editPerson = (who: "bride" | "groom", patch: Partial<Person>) =>
    edit((c) => ({ ...c, couple: { ...c.couple, [who]: { ...c.couple[who], ...patch } } }), `couple.${who}.name`);
  const editEvent = (n: number, patch: Partial<CardEvent>) =>
    edit((c) => ({ ...c, events: c.events.map((e, i) => (i === n ? { ...e, ...patch } : e)) }), ...Object.keys(patch).map((k) => `events.${n}.${k}`));
  const editShow = (patch: Partial<InvitationContent["show"]>) => edit((c) => ({ ...c, show: { ...c.show, ...patch } }));

  /** Mẫu mới hiện đúng bố cục và chữ của nó; phần nào đã ẩn thì vẫn ẩn. */
  const chooseTemplate = (next: string) =>
    draft.update(({ content: { layout, look, ...c } }) => ({
      templateId: next,
      content: { ...c, ...(layout ? { layout: { ...layout, order: [] } } : {}), ...(look ? { look: { ...look, variants: undefined, font: undefined } } : {}) },
    }));

  /** Lễ nào đang theo ngày cưới cũ thì đổi theo ngày mới. */
  const setWeddingDate = (date: string) =>
    edit(
      (c) => ({
        ...c,
        couple: { ...c.couple, weddingDate: date },
        events: c.events.map((e) => (!e.date || e.date === c.couple.weddingDate ? { ...e, date } : e)),
      }),
      "couple.weddingDate",
      ...content.events.map((_, i) => `events.${i}.date`),
    );

  function showProblems(problems: PublishProblem[]) {
    setErrors(Object.fromEntries(problems.map((p) => [p.field, p.message])));
    const first = document.getElementById(problems[0]!.field);
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: "center" });
    toast(`Còn ${problems.length} chỗ cần bổ sung.`);
  }

  async function publish() {
    const problems = publishProblems({ ...content, photos: content.photos.filter((p) => assets.has(p.assetId)) });
    if (problems.length) return showProblems(problems);
    setBusy(true);
    const revision = await draft.flush();
    if (revision === null) {
      setBusy(false);
      return toast("Bản nháp chưa lưu được nên chưa xuất bản.");
    }
    const r = await callApi(`/api/admin/invitations/${id}/publish`, { method: "POST", json: { revision } });
    if (!r.ok) {
      setBusy(false);
      return r.problems?.length ? showProblems(r.problems) : toast(r.error);
    }
    if (published === null) {
      location.href = `/admin/invitations/${id}/khach?moi=1`;
      return;
    }
    setPublished(revision);
    setBusy(false);
    toast("Đã cập nhật. Khách mở lại thiệp sẽ thấy bản mới.");
  }

  async function openAfterSave(path: string) {
    const tab = window.open("about:blank", "_blank"); // mở ngay lúc bấm để trình duyệt không chặn
    if ((await draft.flush()) === null) toast("Bản nháp chưa lưu được, trang vừa mở là bản lưu trước đó.");
    if (tab) tab.location.href = path;
  }

  async function reviewLink(renew = false): Promise<string | null> {
    if (reviewPath && !renew) return reviewPath;
    const r = await callApi<{ path: string }>(`/api/admin/invitations/${id}/review-link`, { method: "POST" });
    if (!r.ok) {
      toast(r.error);
      return null;
    }
    setReviewPath(r.data.path);
    return r.data.path;
  }

  async function copyReview(renew = false) {
    await draft.flush();
    const path = await reviewLink(renew);
    if (!path) return;
    await copyText(location.origin + path);
    toast(renew ? "Đã tạo và chép link mới. Link cũ không dùng được nữa." : "Đã chép link xem thử, gửi cho cặp đôi qua Zalo.");
  }

  const { bride, groom, weddingDate } = content.couple;
  const track: MusicKey | null = content.music === "none" ? null : content.music === "auto" ? template.music : content.music;
  const cover = content.photos.find((p) => p.role === "cover");

  // Chỉ dựng khung xem trước khi màn hình đủ rộng để thấy nó
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const m = matchMedia("(min-width: 1001px)");
    const on = () => setWide(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  return (
    <>
      {draft.state.kind === "blocked" && (
        <div className="stop" role="alert">
          <p>{draft.state.error}</p>
          <button type="button" className="link" onClick={() => location.reload()}>
            Tải lại trang
          </button>
        </div>
      )}
      <div className="work" inert={blocked}>
        <div>
          <SectionNav problems={publishProblems({ ...content, photos: content.photos.filter((p) => assets.has(p.assetId)) })} bySection={!!template.design} />
          <section className="sec" id="muc-mau">
            <TemplatePicker templates={templates} value={templateId} onChange={chooseTemplate} />
            <ColorPicker
              style={content.style}
              coverColor={cover && assets.get(cover.assetId)?.palette.dark}
              template={template}
              onChange={(style) => edit((c) => ({ ...c, style }))}
            />
          </section>

          <PhotosSection
            id={id}
            photos={content.photos}
            assets={assets}
            template={template}
            error={errors.cover}
            onChange={(change) => edit((c) => ({ ...c, photos: change(c.photos) }), "cover")}
            onUploaded={(p) => setUploaded((all) => [...all, p])}
            onShow={(assetId) => tell({ preview: "show", assetId })}
            toast={toast}
          />

          <Section id="muc-doi" title="Cô dâu và chú rể" note="Bỏ trống tên cha mẹ thì thiệp không hiện mục đó.">
            <div className="two">
              <Field id="couple.bride.name" label="Tên cô dâu" value={bride.name} maxLength={80} errors={errors} onChange={(name) => editPerson("bride", { name })} />
              <Field id="couple.groom.name" label="Tên chú rể" value={groom.name} maxLength={80} errors={errors} onChange={(name) => editPerson("groom", { name })} />
              <Field id="couple.bride.father" label="Cha cô dâu" value={bride.father ?? ""} maxLength={80} errors={errors} onChange={(father) => editPerson("bride", { father })} />
              <Field id="couple.groom.father" label="Cha chú rể" value={groom.father ?? ""} maxLength={80} errors={errors} onChange={(father) => editPerson("groom", { father })} />
              <Field id="couple.bride.mother" label="Mẹ cô dâu" value={bride.mother ?? ""} maxLength={80} errors={errors} onChange={(mother) => editPerson("bride", { mother })} />
              <Field id="couple.groom.mother" label="Mẹ chú rể" value={groom.mother ?? ""} maxLength={80} errors={errors} onChange={(mother) => editPerson("groom", { mother })} />
            </div>
            <div style={{ maxWidth: 260 }}>
              <Field id="couple.weddingDate" label="Ngày cưới" type="date" value={weddingDate} errors={errors} onChange={setWeddingDate} />
            </div>
          </Section>

          <Section id="muc-le" title="Buổi lễ" note="Cần đủ tên lễ, ngày giờ và địa điểm để xuất bản.">
            {content.events.map((e, n) => (
              <div key={n} className={content.events.length > 1 ? "evx" : undefined}>
                <Field id={`events.${n}.label`} label="Tên lễ" value={e.label} maxLength={80} errors={errors} onChange={(label) => editEvent(n, { label })} />
                <div className="two">
                  <Field id={`events.${n}.date`} label="Ngày" type="date" value={e.date} errors={errors} onChange={(date) => editEvent(n, { date })} />
                  <Field id={`events.${n}.time`} label="Giờ" type="time" value={e.time} errors={errors} onChange={(time) => editEvent(n, { time })} />
                </div>
                <Field id={`events.${n}.venue`} label="Địa điểm" value={e.venue} maxLength={160} placeholder="Tên nhà hàng hoặc tư gia" errors={errors} onChange={(venue) => editEvent(n, { venue })} />
                <Field id={`events.${n}.address`} label="Địa chỉ chỉ đường" value={e.address} maxLength={240} errors={errors} onChange={(address) => editEvent(n, { address })} />
                {content.events.length > 1 && (
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      edit((c) => ({ ...c, events: c.events.filter((_, i) => i !== n) }));
                      setErrors({});
                    }}
                  >
                    Bỏ lễ này
                  </button>
                )}
              </div>
            ))}
            {content.events.length < MAX_EVENTS && (
              <button
                id="events"
                type="button"
                className="btn ghost"
                onClick={() => edit((c) => ({ ...c, events: [...c.events, { label: "", date: c.couple.weddingDate, time: "", venue: "", address: "" }] }), "events")}
              >
                Thêm một lễ
              </button>
            )}
          </Section>

          <Section id="muc-loi" title="Lời mời" note="Nhập theo thông tin cặp đôi gửi.">
            <textarea aria-label="Lời mời" maxLength={1000} value={content.message} onChange={(e) => edit((c) => ({ ...c, message: e.target.value }))} />
          </Section>

          {template.design && (
            <>
              <StorySection content={content} assets={assets} edit={edit} />
              <LayoutSection content={content} design={template.design} edit={edit} />
            </>
          )}

          <Section id="muc-nhac" title="Nhạc nền" note="Nhạc phát sau khi khách chạm vào thiệp. Khách tắt được bất cứ lúc nào.">
            <div className="f" style={{ maxWidth: 320 }}>
              <label htmlFor="music">Bản nhạc</label>
              <select id="music" value={content.music} onChange={(e) => edit((c) => ({ ...c, music: e.target.value as InvitationContent["music"] }))}>
                <option value="auto">Theo mẫu thiệp</option>
                {Object.entries(MUSIC).map(([key, name]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
                <option value="none">Không có nhạc</option>
              </select>
            </div>
            {track && (
              <>
                <p className="small" style={{ marginBottom: 6 }}>
                  Nghe thử: {MUSIC[track]}
                </p>
                <audio key={track} controls preload="none" src={`/music/${track}.mp3`} style={{ width: "100%", maxWidth: 320 }} />
              </>
            )}
          </Section>

          <GiftsSection
            id={id}
            gifts={content.gift}
            assets={assets}
            errors={errors}
            onChange={(change, field) => edit((c) => ({ ...c, gift: change(c.gift) }), ...(field ? [0, 1].map((n) => `gift.${n}.${field}`) : []))}
            onUploaded={(p) => setUploaded((all) => [...all, p])}
            toast={toast}
          />

          <Section id="muc-hien" title="Hiện trên thiệp">
            <div className="row" style={{ flexDirection: "column", alignItems: "flex-start", marginTop: 10 }}>
              <Check checked={content.show.countdown} onChange={(countdown) => editShow({ countdown })}>
                Số ngày còn lại đến ngày cưới
              </Check>
              <Check checked={content.show.wishes} onChange={(wishes) => editShow({ wishes })}>
                Lời chúc đã được studio duyệt
              </Check>
              <Check checked={content.show.studio} onChange={(studio) => editShow({ studio })}>
                Dòng “Thiệp do {props.studioName} thực hiện” ở cuối thiệp. Tắt khi cặp đôi yêu cầu
              </Check>
            </div>
          </Section>

          <Section id="muc-soat" title="Cặp đôi soát thiệp" note="Gửi trước khi mời khách. Cặp đôi chỉ xem, không sửa được. Link dùng trong 30 ngày và luôn hiện bản nháp mới nhất.">
            <div className="row">
              <button type="button" className="btn ghost" onClick={() => void copyReview()}>
                Chép link xem thử
              </button>
              {reviewPath && (
                <>
                  <button type="button" className="link" onClick={() => void openAfterSave(reviewPath)}>
                    Mở thử như cặp đôi
                  </button>
                  <button type="button" className="link" onClick={() => void copyReview(true)}>
                    Tạo link mới, bỏ link cũ
                  </button>
                </>
              )}
            </div>
            {reviewPath && <p className="hint url" data-testid="review-path">{reviewPath}</p>}
          </Section>
        </div>

        <aside className="phone">
          {wide && <IPhone src={`/xem-truoc/${id}?khung=1`} title="Xem trước thiệp" frame={frame} />}
          <p className="muted small">
            {published === null ? "Bản nháp, khách chưa xem được" : changed ? "Bản nháp, chưa gửi tới khách" : "Khách đang thấy bản này"}
          </p>
          <p>
            <button type="button" className="link" onClick={() => frame.current?.contentWindow?.location.reload()}>
              Phát lại hiệu ứng
            </button>
          </p>
        </aside>
      </div>

      <div className="bar">
        <p className="muted small" role="status" data-testid="save-state">
          {draft.state.kind === "retry"
            ? `Chưa lưu được. ${draft.state.error}`
            : draft.state.kind === "blocked"
              ? "Đã ngừng lưu"
              : draft.state.kind === "saving" || draft.dirty
                ? "Đang lưu"
                : changed
                  ? "Đã lưu nháp. Khách vẫn thấy bản cũ."
                  : "Đã lưu"}
        </p>
        <button type="button" className="btn ghost lui" aria-label="Hoàn tác" title="Hoàn tác" disabled={!draft.undo || blocked} onClick={() => draft.undo?.()}>
          ↶
        </button>
        <button type="button" className="btn ghost lui" aria-label="Làm lại" title="Làm lại" disabled={!draft.redo || blocked} onClick={() => draft.redo?.()}>
          ↷
        </button>
        <button type="button" className="btn ghost" onClick={() => void openAfterSave(`/xem-truoc/${id}`)}>
          Xem trước
        </button>
        {published !== null && !changed ? (
          <a className="btn" href={`/admin/invitations/${id}/khach`}>
            Gửi cho khách
          </a>
        ) : (
          <button type="button" className="btn" disabled={busy || blocked} onClick={() => void publish()}>
            {published === null ? "Xuất bản" : "Cập nhật thiệp"}
          </button>
        )}
      </div>
      {toastView}
    </>
  );
}
