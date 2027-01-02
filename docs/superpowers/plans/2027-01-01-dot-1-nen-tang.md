# Đợt 1: nền tảng và mẫu Khối màu

- Ngày: 01/01/2027. Chủ dự án đã mở Cổng 4.
- Dựa trên [kiến trúc đã duyệt](../../KIEN-TRUC-HE-THONG.md) và [bản mẫu bấm được](../../UI-UX/prototype-tao-thiep.html).
- **Xong khi:** đại lý tạo một thiệp có ảnh thật, gửi cặp đôi soát, xuất bản, gửi link có tên cho 3 người và nhận được trả lời.

## Các phần

| # | Phần | Kiểm bằng |
|---|---|---|
| 1 | Nội dung thiệp chung, bộ xếp ảnh, màu, lịch âm (`packages/core/src/card`) | Kiểm thử đơn vị, đối chiếu kết quả với bản mẫu |
| 2 | Nháp, số lần lưu, bản xuất bản, link xem thử, khách tách riêng | Kiểm thử đơn vị |
| 3 | CSDL và kho ảnh | Kiểm thử trên PostgreSQL thật |
| 4 | Quyền dùng lưu vào CSDL, mã license nằm trong header | Kiểm thử khởi động lại khi mất kết nối |
| 5 | Mẫu Khối màu, khối dùng chung, trang khách, trang xem thử | Trình duyệt ở 320, 390 và 1280 px |
| 6 | Màn hình đại lý: danh sách, tạo, sửa, khách, phản hồi | Chạy trọn luồng bằng trình duyệt |
| 7 | Một cổng vào chung, một PostgreSQL chung, sao lưu và khôi phục | Kiểm tra cấu hình. Chạy thật cần máy chủ |

## Khác với tài liệu kiến trúc

| Điểm | Làm thế nào | Lý do |
|---|---|---|
| Giờ của lễ | Lưu ngày và giờ riêng thay cho `startsAt` | Bản nháp thường có ngày nhưng chưa có giờ |
| Câu chuyện tình yêu | Chưa đưa vào nội dung thiệp | Không mẫu nào đã duyệt có phần này |
| QR mừng cưới | Đại lý tải ảnh QR lấy từ ứng dụng ngân hàng | Không phải tự ghép mã ngân hàng, tránh sai số tài khoản |
| Link khách | `?k=` kèm 10 ký tự thay cho chuỗi mã hóa dài | Đúng bản mẫu, dễ gửi qua Zalo |
| Thông tin mẫu | Đặt ở `core` | Máy chủ cần đọc mà không tải giao diện mẫu |

| Tách mã theo từng mẫu | Mẫu dựng sẵn trên máy chủ, trình duyệt chỉ nhận một chương trình nhỏ dùng chung | Đo được khoảng 108 KB chương trình cho một trang thiệp, thêm mẫu gần như không tăng |
| Ghi giờ khách mở thiệp | Trình duyệt báo sau khi thiệp chạy, không ghi lúc máy chủ trả trang | Zalo và Facebook tự đọc link để lấy ảnh chia sẻ, ghi lúc đó sẽ tính nhầm |
| Chứng chỉ theo yêu cầu | Mỗi đại lý một tệp tên miền trong cổng vào | Không cần bước hỏi lại, người lạ không xin được chứng chỉ |

## Kết quả ngày 01/01/2027

Cả 7 phần đã viết. Kết quả kiểm tra:

- 141 kiểm thử đơn vị, 24 kiểm thử với PostgreSQL thật, 15 bài chạy trọn luồng bằng trình duyệt đều qua.
- Thiệp chạy 60 hình mỗi giây khi giả lập máy chậm gấp 4 lần. Không tràn ngang ở 320 và 390 px. Tắt JavaScript vẫn đọc được.

Chưa kiểm tra được:

- [ ] **Máy chủ thật.** Máy đang dùng không có Docker. Các lệnh trong `infra/scripts` mới thử với Docker giả, chưa dựng ảnh Docker, chưa sao lưu và khôi phục thật.
- [ ] **Ảnh cưới thật và điện thoại thật**, mở link trong Zalo.
- [x] **Font chữ.** Đã có Be Vietnam Pro và Noto Serif Display trong `apps/web/public/fonts` (01/01/2027).
- [ ] Ảnh chụp bằng iPhone dạng HEIC bị từ chối, studio phải đổi sang JPG.

## Mẫu demo cũ

18 mẫu cũ dùng cấu trúc dữ liệu cũ nên không chạy được với nền mới. Chuyển nguyên code sang `packages/templates/demo-cu/`, không xóa. Dữ liệu demo cũ trong CSDL trên máy được sao thành CSDL `wedding_truoc_dot1` trước khi đổi cấu trúc.
