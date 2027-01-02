"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { showPhoto } from "@wedding/templates/show-photo";

export type PreviewMessage = { preview: "refresh" } | { preview: "show"; assetId: string };

/** Nhận lệnh từ màn hình tạo thiệp: lấy nháp mới mà không cuộn lại từ đầu, hoặc cuộn tới một ảnh. */
export function PreviewBridge() {
  const router = useRouter();
  useEffect(() => {
    const onMessage = (e: MessageEvent<PreviewMessage>) => {
      if (e.origin !== location.origin || e.source !== parent) return;
      if (e.data?.preview === "refresh") router.refresh();
      if (e.data?.preview === "show") showPhoto(e.data.assetId);
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, [router]);
  return null;
}
