"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({ studio }: { studio: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const data = new FormData(event.currentTarget);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setError(body.error ?? "Chưa đăng nhập được. Thử lại sau ít phút.");
        return;
      }
      router.replace("/admin");
    } catch {
      setError("Mất kết nối. Kiểm tra mạng rồi thử lại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <p className="ten-studio">{studio}</p>
      <h1>Đăng nhập</h1>
      <p className="muted">Dành cho người của studio làm thiệp và quản lý khách mời.</p>
      <div className="f">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="f">
        <label htmlFor="password">Mật khẩu</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" />
      </div>
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
      <button className="btn" disabled={busy}>
        {busy ? "Đang đăng nhập" : "Đăng nhập"}
      </button>
    </form>
  );
}
