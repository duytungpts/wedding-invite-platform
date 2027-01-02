# Đợt 4: khách hỏi, nhắc khách, báo cáo tháng

- Ngày: 01/01/2027. Phục vụ F14, F15, F18 của [phạm vi bản đầu](../../PHAM-VI-BAN-DAU.md), BR23, BR24, BR27.
- Giao diện theo [bản mẫu đại lý](../../UI-UX/prototype-tao-thiep.html) đã duyệt: A05, A10, A11, G01.
- **Xong khi:** gửi thử một yêu cầu từ thiệp, studio thấy đúng thiệp nguồn (AC23). AC24 và AC27 cũng đạt.
- Kiểm thử viết trước. Không commit, không push.

## Các phần

| # | Phần | Cách làm | Kiểm bằng |
|---|---|---|---|
| 1 | Lưu khách hỏi | `contact_leads` thêm mẫu đã chọn, thiệp nguồn, câu đồng ý, giờ đồng ý. Câu đồng ý do máy chủ ghi, không lấy từ trình duyệt | Đơn vị, PostgreSQL |
| 2 | Nút "Nhờ studio làm thiệp cho tôi" ở cuối cả 6 mẫu | Nằm trong phần tên studio. Tắt tên studio thì không có nút, máy chủ cũng từ chối | Đơn vị, trình duyệt |
| 3 | Biểu mẫu Liên hệ trên website | Thêm ô đồng ý như trên thiệp | Trình duyệt |
| 4 | Trang Khách hỏi | Tên, số điện thoại, nguồn, mẫu đã chọn, nút Tạo thiệp chọn sẵn mẫu đó. Thay cho danh sách ở trang Website | Trình duyệt |
| 5 | Nhắc khách chưa trả lời | Đã làm ở đợt 1. Đợt này chỉ kiểm theo AC24 | Trình duyệt |
| 6 | Trang Báo cáo | Chọn 1 trong 12 tháng gần nhất | Đơn vị, PostgreSQL, trình duyệt |

## Cách tính báo cáo

| Số | Cách tính |
|---|---|
| Thiệp xuất bản | Xuất bản **lần đầu** trong tháng. Cập nhật lại không tính thêm. Cần cột mới `first_published_at` |
| Lượt xem | Số lần mở, không phải số người |
| Khách đã trả lời | Câu trả lời cuối của mỗi khách, tính vào tháng gửi lần cuối. Link chung thì mỗi lần gửi là một khách |
| Khách hỏi | Số người để lại liên hệ, tách website và thiệp |

Tháng tính theo giờ Việt Nam. Danh sách từng thiệp gồm thiệp có ít nhất một số trong tháng, nên cộng lại đúng bằng số ở trên.

## Khác với bản mẫu

| Điểm | Làm thế nào | Lý do |
|---|---|---|
| "Thiệp đang mở cho khách" trong báo cáo | Đổi thành "thiệp xuất bản trong tháng" | Theo FR27, và số của tháng cũ không đổi về sau |
| Ô đồng ý trên website | Có | Lộ trình yêu cầu ô đồng ý mỗi khi thu số điện thoại |

## Điểm dễ sai cần kiểm

1. 23h59 ngày cuối tháng và 0h00 ngày đầu tháng sau theo giờ Việt Nam.
2. Gọi thẳng máy chủ mà không đồng ý, hoặc thiệp đã tắt tên studio: không ghi gì.
3. Nhập sai số nhiều lần không làm khách bị khóa.
4. Site hết hạn: vẫn nhận khách hỏi, studio vẫn xem được danh sách và báo cáo.
5. Đường dẫn báo cáo có tháng sai: mở tháng hiện tại.

## Kết quả

- AC23, AC24, AC27 đạt. Kiểm thử: 250 bài đơn vị, 29 bài với PostgreSQL, 43 bài trên trình duyệt.
- Đã xem bằng mắt phần cuối của cả 6 mẫu ở 320 và 390 px, hộp để lại số, trang Liên hệ, Khách hỏi và Báo cáo.
- Thiệp đã xuất bản từ trước: ngày xuất bản lần đầu lấy theo lần xuất bản gần nhất, vì trước đây không lưu.

## Chưa kiểm tra, chưa có

- [ ] **Điện thoại thật và Zalo**, cùng lúc với đợt 3.
- [ ] **Xóa khách hỏi** khi người đó yêu cầu. Chưa có nút. Cần hỏi người rà pháp lý về câu đồng ý và thời gian lưu trước khi release.
- Studio tự mở thiệp của mình cũng được tính là lượt xem.
- Khách đổi câu trả lời sang tháng sau thì được tính vào tháng sau, nên số của tháng trước giảm một.
