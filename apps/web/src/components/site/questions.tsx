const QUESTIONS = [
  ["Khách có phải cài ứng dụng không?", "Không. Khách bấm link là thiệp mở ngay, trên điện thoại hay máy tính đều được."],
  ["Gửi thiệp rồi mà đổi giờ hoặc địa điểm thì sao?", "Hai bạn báo studio sửa. Link giữ nguyên, khách mở lại sẽ thấy thông tin mới."],
  ["Ảnh cưới kiểu nào thì hợp?", "Ảnh dọc hay ngang, chụp studio hay ngoài trời đều được. Hai bạn gửi ảnh gốc để thiệp nét, tránh ảnh đã bị Zalo nén."],
  ["Người lạ có tìm ra thiệp không?", "Thiệp không hiện trên Google. Đường dẫn có ký tự ngẫu nhiên nên khó đoán, người có link mới mở được."],
] as const;

export function Questions() {
  return (
    <section className="hoi-dap">
      <h2>Hai bạn hay hỏi</h2>
      <div>
        {QUESTIONS.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
