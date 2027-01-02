"use client";

import { useState, type ChangeEvent } from "react";
import type { MediaAsset } from "@wedding/core";
import { Button } from "@web/components/ui/button";

interface SerializedAsset {
  id: string;
  key: string;
  bytes: number;
  variants: Array<{ key: string; width: number; label: string }>;
}

function largeUrl(asset: SerializedAsset): string {
  const large = asset.variants.find((v) => v.label === "large") ?? asset.variants[0];
  return `/media/${large ? large.key : asset.key}`;
}

function thumbUrl(asset: SerializedAsset): string {
  const thumb = asset.variants.find((v) => v.label === "thumb") ?? asset.variants[0];
  return `/media/${thumb ? thumb.key : asset.key}`;
}

export function MediaUploader({
  invitationId,
  initialAssets,
  initialGallery,
}: {
  invitationId: string;
  initialAssets: SerializedAsset[];
  initialGallery: string[];
}) {
  const [assets, setAssets] = useState<SerializedAsset[]>(initialAssets);
  const [galleryUrls, setGalleryUrls] = useState<string[]>(initialGallery);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    setError(null);
    setStatus(`Đang tải lên ${files.length} ảnh...`);

    const addedAssets: SerializedAsset[] = [];
    const addedUrls: string[] = [];

    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      try {
        const res = await fetch(`/api/admin/invitations/${invitationId}/media`, {
          method: "POST",
          body: form,
        });
        const data = (await res.json()) as { asset?: MediaAsset; error?: string };
        if (!res.ok || !data.asset) {
          setError(data.error ?? `Upload thất bại (${res.status})`);
          break;
        }
        const serialized: SerializedAsset = {
          id: data.asset.id,
          key: data.asset.key,
          bytes: data.asset.bytes,
          variants: data.asset.variants,
        };
        addedAssets.push(serialized);
        addedUrls.push(largeUrl(serialized));
      } catch {
        setError("Không kết nối được máy chủ khi tải ảnh.");
        break;
      }
    }

    if (addedAssets.length > 0) {
      setAssets((prev) => [...prev, ...addedAssets]);
      setGalleryUrls((prev) => [...prev, ...addedUrls.filter((u) => !prev.includes(u))]);
      setStatus(`Đã tải lên ${addedAssets.length} ảnh. Nhớ bấm "Lưu nội dung" để cập nhật album.`);
    } else {
      setStatus(null);
    }
    setUploading(false);
    e.target.value = "";
  }

  async function handleDelete(asset: SerializedAsset) {
    setError(null);
    const res = await fetch(
      `/api/admin/invitations/${invitationId}/media?assetId=${encodeURIComponent(asset.id)}`,
      { method: "DELETE" },
    );
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Không xóa được ảnh");
      return;
    }
    const url = largeUrl(asset);
    setAssets((prev) => prev.filter((a) => a.id !== asset.id));
    setGalleryUrls((prev) => prev.filter((u) => u !== url));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <label style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
        <span>Tải ảnh album (tự động nén WebP 1600px + thumb 400px)</span>
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={uploading}
          onChange={handleFiles}
          data-testid="media-upload-input"
        />
      </label>

      {status ? <p className="form-ok">{status}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      {assets.length > 0 ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
            gap: "0.75rem",
          }}
          data-testid="uploaded-media-grid"
        >
          {assets.map((asset) => (
            <div
              key={asset.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: 8,
                padding: "0.4rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.4rem",
              }}
            >
              <img
                src={thumbUrl(asset)}
                alt="Ảnh đã tải lên"
                style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover", borderRadius: 6 }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDelete(asset)}
              >
                Xóa
              </Button>
            </div>
          ))}
        </div>
      ) : null}

      <label style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
        <span>Danh sách URL ảnh album (mỗi URL một dòng — tự động điền khi tải lên)</span>
        <textarea
          name="galleryImages"
          rows={4}
          value={galleryUrls.join("\n")}
          onChange={(e) => setGalleryUrls(e.target.value.split(/\r?\n/))}
        />
      </label>
    </div>
  );
}
