# Quy ước thiết kế đề xuất

Dùng [màu hiện tại](../../apps/web/src/app/admin-v2.css) cho quản trị và website mặc định. Giữ thương hiệu tùy chỉnh của đại lý và theme riêng của từng thiệp. Site chính dùng hệ giao diện riêng.

| Vai trò | Giá trị | Vị trí |
|---|---|---|
| wed-ink | #221B1E | Tiêu đề và nội dung |
| wed-muted | #6E6167 | Gợi ý và chú thích |
| wed-accent | #A63D5F | Nút chính có chữ trắng, liên kết |
| wed-accent-soft | #F6E8ED | Nền mục đang chọn |
| wed-line | #E3DAD9 | Phân cách |
| wed-paper | #FAF7F5 | Nền trang |

Đề xuất khung rộng 1440 px cho quản trị và 390 px cho thiệp. Thử thêm ở 320 px. Dùng khoảng cách 4, 8, 12, 16, 24 và 32 px. Bo góc 10 px theo CSS. Nội dung biểu mẫu 16 px, nhãn hiển thị thường trực, vùng bấm tối thiểu 44 px. Ưu tiên font hỗ trợ đủ dấu tiếng Việt.

Tạo biến thể nút thường, đang gửi, vô hiệu và focus. Trường lỗi cần thông báo bằng chữ. Tách nhãn Nháp và Đã xuất bản. Cho tên dài xuống dòng. Khi người dùng giảm chuyển động, hiển thị nội dung ngay. Không dùng màu làm dấu hiệu duy nhất.
