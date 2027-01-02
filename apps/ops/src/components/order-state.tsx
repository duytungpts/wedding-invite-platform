import type { PurchaseRequest } from "@wedding/license-worker/types";

const STATES = { pending: ["Chờ duyệt", "w"], approved: ["Đã duyệt", "ok"], rejected: ["Từ chối", ""], cancelled: ["Đã hủy", ""] } as const;

export function OrderState({ order: o }: { order: PurchaseRequest }) {
  const [label, tone] = STATES[o.state];
  return (
    <>
      <span className={`tag ${tone}`}>{label}</span>
      {o.reason && (
        <>
          <br />
          <span className="muted small">{o.reason}</span>
        </>
      )}
    </>
  );
}
