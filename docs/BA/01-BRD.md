# Nền tảng thiệp cưới cho đại lý

Cập nhật ngày 30/12/2026 theo [phạm vi bản đầu đã duyệt](../PHAM-VI-BAN-DAU.md) và [thiết kế gói mẫu](../superpowers/specs/2026-12-30-template-plans-store-design.md). Khi tài liệu này khác [đặc tả ngày 29/12](../superpowers/specs/2026-12-29-middle-path-design.md) về gói, giá hoặc quyền dùng mẫu, tài liệu này đúng.

## Mục tiêu kinh doanh

Studio cưới và tiệm in mua một site riêng theo năm. Đại lý dùng site để giới thiệu mẫu, tạo thiệp cho cặp đôi và nhận khách mới. Chủ nền tảng vận hành site chính, có hai nguồn thu:

1. **Gói site theo năm:** Basic, Pro, Ultra. Không thu phí khởi tạo, không giới hạn số thiệp.
2. **Mẫu bán lẻ ngoài gói:** trả một lần, dùng mãi khi site còn hạn.

Giá thử là 3,9 / 5,9 / 9,9 triệu đồng mỗi năm và 300.000–500.000 đồng mỗi mẫu. Các mức này chưa được khách hàng xác nhận, chốt sau 2–3 đại lý trả tiền đầu tiên.

| Kết quả cần đạt | Cách kiểm chứng |
|---|---|
| Đại lý tự làm và giao thiệp | Nhân viên mới làm xong một thiệp trong 15 phút khi đã có đủ ảnh và thông tin |
| Gói tạo ra khác biệt thật | Đại lý chỉ tạo được thiệp từ mẫu có quyền dùng |
| Cặp đôi soát thiệp trước khi gửi khách | Mở link xem thử thấy bản nháp mới nhất, không sửa được |
| Đại lý chốt phản hồi chính xác | Khách có link riêng đổi ý chỉ tính lần cuối. Tách số phản hồi khỏi số người |
| Thiệp mang khách về cho studio | Biết khách hỏi đến từ thiệp nào |
| Studio chậm gia hạn không ảnh hưởng khách mời | Thiệp vẫn mở, không có thông báo gia hạn |

## Giả định chưa được kiểm chứng

- **Chưa có đại lý trả tiền.** Một studio quen đã đồng ý chạy thử. Kết quả từ một nơi chưa đủ để kết luận về giá.
- Studio sẵn sàng trả tiền theo năm ở mức giá trên.
- Studio muốn mua lẻ mẫu ngoài gói.
- Khách mời có hỏi dịch vụ từ thiệp.

## Quyết định nghiệp vụ

D1–D5 là các điểm mở của bản trước, nay theo phạm vi đã duyệt. D6–D9 phát sinh khi đối chiếu tài liệu. Đây là lựa chọn đề xuất, chủ dự án có thể sửa.

| Mã | Vấn đề | Quy định | Áp dụng |
|---|---|---|---|
| D1 | Xem trước bản nháp | Đại lý xem trong phiên quản trị, cặp đôi xem qua link xem thử. Đường dẫn công khai chưa mở | FR03 FR06 |
| D2 | Khi đóng phản hồi | Giữ nội dung thiệp, thay hai biểu mẫu bằng dòng “Đã hết hạn nhận phản hồi” | FR15 |
| D3 | “Tắt” mẫu nghĩa là gì | Tách hai việc: **ẩn** chỉ ảnh hưởng website, **quyền dùng** quyết định có tạo được thiệp hay không | FR02 FR10 FR17 |
| D4 | Trạng thái ở site chính | Phân biệt “đã ghi nhận”, “đã đồng bộ”, “đã triển khai”. Lỗi phải hiện ra | FR13 FR14 |
| D5 | Lấy link riêng từng khách | Có nút chép từng link và chép tất cả tại A04 | FR05 |
| D6 | Cặp đôi có được sửa thiệp không | Không. Đại lý là bên duy nhất tạo, sửa, xuất bản. Cặp đôi xem mẫu, soát bản nháp và báo chỗ cần sửa cho đại lý. Chốt ngày 31/12/2026 | FR06 |
| D7 | Trang Cặp đôi công khai có thể làm lộ thiệp | Chỉ hiện ảnh bìa, tên hai người, tháng cưới khi cặp đôi đồng ý. Không dẫn tới thiệp thật | FR21 |
| D8 | Đường dẫn vừa dễ nhớ vừa khó đoán | Giữ phần tên dễ đọc, hệ thống thêm phần ngẫu nhiên | FR02 |
| D9 | Đại lý chạy thử không mua tiếp | Xử lý như site hết hạn: thiệp vẫn mở và nhận phản hồi đến 7 ngày sau lễ cuối | FR15 |

## Ngoài phạm vi

Xem mục 3 của [phạm vi bản đầu](../PHAM-VI-BAN-DAU.md). Điều khoản dữ liệu cá nhân, hợp đồng và thuế cần chuyên gia rà trước khi thu tiền.

## Đọc tiếp

[Đặc tả](02-SRS.md) · [Phân quyền](03-Actor-Permission-Matrix.md) · [Ca sử dụng](04-Use-Case-Specification.md) · [Quy tắc](05-Business-Rules.md) · [Nhu cầu](06-User-Stories.md) · [Quy trình](07-Business-Process-Flows.md) · [Dữ liệu](08-Data-Dictionary.md) · [Nghiệm thu](09-Acceptance-Criteria.md) · [Ma trận Excel](10-Traceability-Matrix.xlsx) · [Màn hình](../UI-UX/03-Screen-Inventory.md)
