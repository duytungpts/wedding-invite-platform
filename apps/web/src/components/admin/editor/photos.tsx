"use client";

import { useRef, useState, type DragEvent, type KeyboardEvent, type MouseEvent } from "react";
import { defaultFocus, MAX_PHOTOS, type ContentPhoto, type PhotoRole } from "@wedding/core/client";
import type { EditorPhoto } from "@web/lib/editor-photo";
import type { TemplateChoice } from "@web/lib/templates";
import { callApi } from "../api";

const ROLES: [PhotoRole, string][] = [
  ["cover", "Ảnh bìa"],
  ["bride", "Cô dâu"],
  ["groom", "Chú rể"],
];

/** Ghép vai trò trước, album sau. Thứ tự album là thứ tự trên thiệp. */
const order = (photos: ContentPhoto[]) => [...photos.filter((p) => p.role), ...photos.filter((p) => !p.role)];

const without = <K extends keyof ContentPhoto>(p: ContentPhoto, key: K): ContentPhoto => {
  const { [key]: _, ...rest } = p;
  return rest as ContentPhoto;
};

export function PhotosSection({
  id,
  photos,
  assets,
  template,
  error,
  onChange,
  onUploaded,
  onShow,
  toast,
}: {
  id: string;
  photos: ContentPhoto[];
  assets: ReadonlyMap<string, EditorPhoto>;
  template: TemplateChoice;
  error: string | undefined;
  onChange: (change: (photos: ContentPhoto[]) => ContentPhoto[]) => void;
  onUploaded: (photo: EditorPhoto) => void;
  onShow: (assetId: string) => void;
  toast: (text: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [progress, setProgress] = useState("");
  const dragged = useRef<string | null>(null);

  const known = photos.filter((p) => assets.has(p.assetId));
  const album = known.filter((p) => !p.role);
  const current = known.find((p) => p.assetId === selected);
  const smallCount = known.filter((p) => assets.get(p.assetId)!.small).length;
  const hidden = album.length - template.maxPhotos;

  const patch = (change: (p: ContentPhoto) => ContentPhoto) => onChange((all) => all.map((p) => (p.assetId === selected ? change(p) : p)));

  async function upload(files: File[]) {
    if (!files.length || progress) return;
    const failed: string[] = [];
    let added = 0;
    let room = MAX_PHOTOS - photos.length;
    let hasCover = photos.some((p) => p.role === "cover");
    let tookCover = false;
    for (const [i, file] of files.entries()) {
      if (room <= 0) {
        failed.push(`Mỗi thiệp dùng tối đa ${MAX_PHOTOS} ảnh`);
        break;
      }
      setProgress(`Đang tải ảnh ${i + 1}/${files.length}`);
      const body = new FormData();
      body.append("file", file);
      const r = await callApi<{ photo: EditorPhoto }>(`/api/admin/invitations/${id}/media`, { method: "POST", body });
      if (!r.ok) {
        failed.push(`${file.name}: ${r.error}`);
        if (r.status === 0 || r.status === 401 || r.status === 403 || r.status === 413) break;
        continue;
      }
      const { photo } = r.data;
      onUploaded(photo);
      // Ảnh dọc đầu tiên làm ảnh bìa tạm để studio thấy thiệp ngay
      const asCover = !hasCover && photo.height > photo.width;
      if (asCover) hasCover = tookCover = true;
      onChange((all) => order([...all, asCover ? { assetId: photo.id, role: "cover" } : { assetId: photo.id }]));
      added++;
      room--;
    }
    setProgress("");
    const reasons = [...new Set(failed)];
    toast(
      [added ? `Đã thêm ${added} ảnh.` : "Chưa thêm được ảnh nào.", tookCover ? "Ảnh bìa đang lấy tạm, bấm ảnh khác để đổi." : "", ...reasons.slice(0, 2), reasons.length > 2 ? `Còn ${reasons.length - 2} tệp khác lỗi.` : ""]
        .filter(Boolean)
        .join(" "),
    );
  }

  const dropFiles = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    setOver(null);
    void upload([...e.dataTransfer.files]);
  };

  const move = (from: number, to: number) =>
    onChange((all) => {
      const list = all.filter((p) => !p.role);
      const [p] = list.splice(from, 1);
      if (p) list.splice(to, 0, p);
      return [...all.filter((x) => x.role), ...list];
    });

  const setRole = (role: PhotoRole | null) =>
    onChange((all) =>
      order(all.map((p) => (p.assetId === selected ? (role ? { ...p, role } : without(p, "role")) : role && p.role === role ? without(p, "role") : p))),
    );

  const select = (assetId: string) => {
    setSelected(assetId);
    onShow(assetId);
  };

  return (
    <section className="sec" id="muc-anh">
      <h2>Ảnh cưới</h2>
      <p className="muted small">Cần một ảnh bìa để xuất bản. Các ảnh khác thêm được tới {MAX_PHOTOS} ảnh.</p>
      <div
        className={over === "files" ? "drop on" : "drop"}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setOver("files");
        }}
        onDragLeave={() => setOver(null)}
        onDrop={dropFiles}
      >
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          data-testid="photo-files"
          onChange={(e) => {
            void upload([...(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
        <button id="cover" type="button" className="btn" disabled={!!progress} onClick={() => input.current!.click()}>
          {progress || "Tải ảnh lên"}
        </button>
        <p className="muted small">Chọn nhiều ảnh cùng lúc, hoặc kéo ảnh vào đây. Nhận ảnh JPG, PNG, WebP, tối đa 25 MB mỗi ảnh.</p>
      </div>
      {error && <p className="err">{error} để xuất bản.</p>}

      {known.length > 0 && (
        <div className="roles">
          {ROLES.map(([role, label]) => {
            const p = known.find((x) => x.role === role);
            const a = p && assets.get(p.assetId)!;
            const f = p && a && (p.focus ?? defaultFocus(a));
            return (
              <button
                key={role}
                type="button"
                className={p ? "slot" : "slot none"}
                aria-pressed={!!p && p.assetId === selected}
                onClick={() => (p ? select(p.assetId) : toast(`Bấm vào một ảnh trong album rồi chọn “${label}”.`))}
              >
                <span>{a && f ? <img src={a.url} alt="" style={{ objectPosition: `${f.x * 100}% ${f.y * 100}%` }} /> : "Chưa chọn"}</span>
                {label}
              </button>
            );
          })}
        </div>
      )}

      {current && (
        <PhotoEditor
          key={current.assetId}
          photo={current}
          asset={assets.get(current.assetId)!}
          position={album.indexOf(current)}
          count={album.length}
          onPatch={patch}
          onRole={setRole}
          onMove={move}
          onRemove={() => {
            onChange((all) => all.filter((p) => p.assetId !== selected));
            setSelected(null);
            toast("Đã bỏ ảnh khỏi thiệp.");
          }}
          onClose={() => setSelected(null)}
        />
      )}

      {album.length > 0 && (
        <>
          <h2 style={{ marginTop: 22 }}>Album ({album.length})</h2>
          <p className="muted small">Bấm vào ảnh để chỉnh. Kéo để đổi thứ tự.</p>
          <div className="grid">
            {album.map((p, n) => {
              const a = assets.get(p.assetId)!;
              return (
                <button
                  key={p.assetId}
                  type="button"
                  className={over === p.assetId ? "th over" : "th"}
                  draggable
                  aria-pressed={p.assetId === selected}
                  aria-label={`Ảnh ${n + 1}`}
                  onClick={() => select(p.assetId)}
                  onDragStart={(e) => {
                    dragged.current = p.assetId;
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", p.assetId);
                  }}
                  onDragEnd={() => {
                    dragged.current = null;
                    setOver(null);
                  }}
                  onDragOver={(e) => {
                    if (!dragged.current) return;
                    e.preventDefault();
                    setOver(p.assetId);
                  }}
                  onDrop={(e) => {
                    if (!dragged.current) return;
                    e.preventDefault();
                    move(album.findIndex((x) => x.assetId === dragged.current), n);
                    setOver(null);
                  }}
                >
                  <img src={a.url} alt="" draggable={false} loading="lazy" />
                  {n >= template.maxPhotos ? <em>Chưa hiện</em> : a.small ? <em>Ảnh nhỏ</em> : null}
                </button>
              );
            })}
          </div>
        </>
      )}

      {hidden > 0 && (
        <p className="warn">
          Mẫu {template.name} hiện tối đa {template.maxPhotos} ảnh album. {hidden} ảnh cuối chưa hiện trên thiệp. Bạn bỏ bớt, đổi thứ tự hoặc đổi mẫu.
        </p>
      )}
      {smallCount > 0 && (
        <p className="warn">{smallCount} ảnh có kích thước nhỏ nên có thể bị mờ. Xin cặp đôi gửi ảnh gốc, tránh ảnh đã bị Zalo nén.</p>
      )}
    </section>
  );
}

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-0.04, 0], ArrowRight: [0.04, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] };
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function PhotoEditor(props: {
  photo: ContentPhoto;
  asset: EditorPhoto;
  position: number;
  count: number;
  onPatch: (change: (p: ContentPhoto) => ContentPhoto) => void;
  onRole: (role: PhotoRole | null) => void;
  onMove: (from: number, to: number) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const { photo, asset, position, onPatch } = props;
  const whole = photo.fit === "contain";
  const focus = photo.focus ?? defaultFocus(asset);
  const setFocus = (x: number, y: number) => {
    if (!whole) onPatch((p) => ({ ...p, focus: { x: clamp(x), y: clamp(y) } }));
  };
  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (!e.detail) return; // bấm bằng bàn phím thì không có vị trí
    const r = e.currentTarget.querySelector("img")!.getBoundingClientRect();
    setFocus((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = ARROWS[e.key];
    if (!step) return;
    e.preventDefault();
    setFocus(focus.x + step[0], focus.y + step[1]);
  };

  return (
    <div className="ed">
      <div>
        <button
          type="button"
          className={whole ? "pick all" : "pick"}
          aria-label="Ảnh đang chỉnh. Bấm vào phần cần giữ, hoặc dùng phím mũi tên"
          onClick={onClick}
          onKeyDown={onKeyDown}
        >
          <img src={asset.url} alt="" draggable={false} />
          {!whole && <i style={{ left: `${focus.x * 100}%`, top: `${focus.y * 100}%` }} />}
        </button>
      </div>
      <div>
        <p style={{ marginBottom: 14 }}>
          {whole
            ? "Ảnh này hiện trọn vẹn, có thể chừa viền hai bên."
            : "Bấm vào phần cần giữ khi ảnh bị cắt. Ảnh một người thì bấm vào mặt, ảnh đôi thì bấm giữa hai khuôn mặt."}
        </p>
        <div className="row" style={{ marginBottom: 14 }}>
          {ROLES.map(([role, label]) => (
            <button key={role} type="button" className="sm" aria-pressed={photo.role === role} onClick={() => props.onRole(role)}>
              {label}
            </button>
          ))}
          <button type="button" className="sm" aria-pressed={!photo.role} onClick={() => props.onRole(null)}>
            Album
          </button>
        </div>
        <label className="check" style={{ marginBottom: 14 }}>
          <input type="checkbox" checked={whole} onChange={(e) => onPatch((p) => (e.target.checked ? { ...p, fit: "contain" } : without(p, "fit")))} />
          Hiện trọn ảnh, không cắt
        </label>
        {!photo.role && (
          <>
            <div className="f">
              <label htmlFor="chu-thich">Chú thích, không bắt buộc</label>
              <input id="chu-thich" value={photo.caption ?? ""} maxLength={60} onChange={(e) => onPatch((p) => ({ ...p, caption: e.target.value }))} />
            </div>
            <div className="row">
              <button type="button" className="sm" disabled={position === 0} onClick={() => props.onMove(position, position - 1)}>
                Lên trước
              </button>
              <button type="button" className="sm" disabled={position === props.count - 1} onClick={() => props.onMove(position, position + 1)}>
                Ra sau
              </button>
            </div>
          </>
        )}
        <div className="row">
          <button type="button" className="link" onClick={props.onRemove}>
            Bỏ ảnh này
          </button>
          <button type="button" className="link" onClick={props.onClose}>
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
