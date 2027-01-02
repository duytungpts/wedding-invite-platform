"use client";

import { useRouter } from "next/navigation";

export function MonthPicker({ months, value }: { months: string[]; value: string }) {
  const router = useRouter();
  return (
    <label style={{ margin: 0 }}>
      Chọn tháng{" "}
      <select style={{ width: "auto", marginLeft: 8 }} value={value} onChange={(e) => router.push(`/admin/bao-cao?thang=${e.target.value}`)}>
        {months.map((m) => (
          <option key={m} value={m}>
            Tháng {Number(m.slice(5))}, {m.slice(0, 4)}
          </option>
        ))}
      </select>
    </label>
  );
}
