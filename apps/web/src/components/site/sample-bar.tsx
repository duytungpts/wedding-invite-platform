"use client";

import type { ReactNode } from "react";

/** Thanh dưới thiệp mẫu: đổi bộ ảnh, kèm các nút của từng trang. `keep` là phần đường dẫn giữ lại khi đổi ảnh. */
export function SampleBar({ path, keep = "", set, sets, children }: { path: string; keep?: string; set: string; sets: { id: string; name: string }[]; children: ReactNode }) {
  return (
    <>
      <label>
        Xem với ảnh
        <select value={set} onChange={(e) => location.replace(`${path}?anh=${e.target.value}${keep}`)}>
          {sets.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      {children}
    </>
  );
}
