"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { callApi, copyText } from "./api";
import { useToast } from "./toast";

export function ApproveWish({ invitationId, wishId }: { invitationId: string; wishId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [toastView, toast] = useToast();
  async function approve() {
    setBusy(true);
    const r = await callApi(`/api/admin/invitations/${invitationId}/wishes`, { method: "POST", json: { wishId } });
    if (r.ok) return router.refresh();
    setBusy(false);
    toast(r.error);
  }
  return (
    <>
      <button type="button" className="btn" disabled={busy} onClick={() => void approve()}>
        Duyệt
      </button>
      {toastView}
    </>
  );
}

export function CopyReminder({ guest, couple, path }: { guest: string; couple: string; path: string }) {
  const [toastView, toast] = useToast();
  async function copy() {
    await copyText(`Chào ${guest}, ${couple} mong nhận được câu trả lời của bạn để chuẩn bị tiệc chu đáo. Bạn mở thiệp tại đây nhé: ${location.origin}${path}`);
    toast(`Đã chép tin nhắn cho ${guest}.`);
  }
  return (
    <>
      <button type="button" className="btn ghost" onClick={() => void copy()}>
        Chép tin nhắn nhắc
      </button>
      {toastView}
    </>
  );
}
