"use client";

import "./review.css";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="plain">
      <h1>Trang đang gặp lỗi</h1>
      <p>Bạn thử lại sau ít phút. Nếu vẫn lỗi, hãy báo người đã gửi link cho bạn.</p>
      <button type="button" onClick={reset}>
        Thử lại
      </button>
    </main>
  );
}
