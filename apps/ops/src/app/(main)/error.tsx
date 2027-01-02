"use client";

export default function MainError({ reset }: { reset: () => void }) {
  return (
    <div className="empty">
      <h2>Không kết nối được dịch vụ trung tâm</h2>
      <p style={{ marginBottom: 16 }}>Site của đại lý vẫn chạy bình thường bằng quyền đã lưu. Kiểm tra dịch vụ trung tâm rồi thử lại.</p>
      <button className="btn" onClick={() => (reset(), location.reload())}>
        Thử lại
      </button>
    </div>
  );
}
