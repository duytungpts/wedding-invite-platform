"use client";

import { useState } from "react";
import type { InvitationSection } from "@wedding/core";

export function GiftQrSection({
  section,
}: {
  section: Extract<InvitationSection, { kind: "gift-qr" }>;
}) {
  const [copied, setCopied] = useState(false);

  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(section.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      style={{ padding: "2.75rem 1.5rem", textAlign: "center" }}
      data-testid="gift-qr-section"
    >
      <h2 style={{ fontSize: "1.3rem", marginBottom: "1rem" }}>{section.heading}</h2>
      <div
        style={{
          maxWidth: 360,
          margin: "0 auto",
          border: "1px solid currentColor",
          borderRadius: 16,
          padding: "1.25rem",
          background: "rgba(255, 255, 255, 0.55)",
        }}
      >
        {section.qrImageUrl ? (
          <img
            src={section.qrImageUrl}
            alt={`QR mừng cưới ${section.accountHolder}`}
            style={{
              width: 196,
              height: 196,
              objectFit: "contain",
              margin: "0 auto 0.9rem",
              display: "block",
              borderRadius: 10,
              background: "#fff",
              padding: 6,
            }}
          />
        ) : null}
        <div style={{ fontWeight: 700, fontSize: "1rem" }}>{section.bankName}</div>
        <div style={{ fontSize: "0.95rem", marginTop: "0.25rem" }}>{section.accountHolder}</div>
        <div
          style={{
            fontFamily: "monospace",
            fontSize: "1.1rem",
            fontWeight: 700,
            letterSpacing: "0.06em",
            margin: "0.45rem 0 0.75rem",
          }}
        >
          {section.accountNumber}
        </div>
        <button
          type="button"
          onClick={copyAccount}
          style={{
            padding: "0.45rem 1rem",
            borderRadius: 999,
            border: "1px solid currentColor",
            background: "var(--wed-primary, #a63d5f)",
            color: "#fff",
            fontSize: "0.85rem",
            cursor: "pointer",
          }}
        >
          {copied ? "Đã sao chép STK ✓" : "Sao chép số tài khoản"}
        </button>
        {section.note ? (
          <p style={{ fontSize: "0.85rem", opacity: 0.8, marginTop: "0.75rem" }}>{section.note}</p>
        ) : null}
      </div>
    </section>
  );
}
