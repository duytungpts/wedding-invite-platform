# Đợt 5: kho mẫu bán lẻ, lượt tặng mẫu

- Ngày: 01/01/2027. Phục vụ F16, F17 của [phạm vi bản đầu](../../PHAM-VI-BAN-DAU.md), BR25, BR26.
- Hành vi theo [thiết kế gói mẫu](../specs/2026-12-30-template-plans-store-design.md). Giao diện theo [bản mẫu đại lý](../../UI-UX/prototype-tao-thiep.html) (A08, A09) và [bản mẫu site chính](../../UI-UX/prototype-site-chinh.html) (O03, O04, O05) đã duyệt.
- **Xong khi:** đại lý gửi yêu cầu mua, chủ nền tảng duyệt, mẫu mở trên site đại lý trong 5 phút (AC25). Còn một lượt tặng mà bấm hai mẫu cùng lúc thì chỉ một mẫu mở (AC26).
- Kiểm thử viết trước. Không commit, không push.

## Các phần

| # | Phần | Cách làm | Kiểm bằng |
|---|---|---|---|
| 1 | Dữ liệu ở trung tâm | Thêm `purchase_requests`, `entitlements`, `collections`, `template_collections`, `payment_account`; `templates.price`; `agencies.term_from`. Ràng buộc nằm trong cơ sở dữ liệu: một đại lý, một mẫu chỉ có một yêu cầu chờ và một quyền đang mở | Đơn vị |
| 2 | Đường gọi cho site đại lý | `GET /v1/store`, `POST /v1/store/:mẫu/buy`, `gift`, `cancel`. Xác thực bằng mã của site. Giá lấy từ danh mục | Đơn vị |
| 3 | Đường gọi cho site chính | Đơn mua: duyệt, từ chối. Đại lý: tặng, thu hồi. Mẫu: quyền bán lẻ, giá, bộ sưu tập. Tài khoản nhận tiền | Đơn vị |
| 4 | Site chính | Trang Đơn mua; trang Mẫu thiệp thêm giá và bộ sưu tập; trang đại lý thêm mục Mẫu ngoài gói | Trình duyệt |
| 5 | Site đại lý | Mẫu của tôi ghi nguồn; Kho mẫu mới; trang chuyển khoản; Xem thử chỉ khi đã đăng nhập | PostgreSQL, trình duyệt |

## Quyết định khi làm

| Điểm | Chọn | Lý do |
|---|---|---|
| Đếm lượt tặng | Đếm từ bảng quyền dùng, không có bảng `gift_usage` riêng | Hai nơi ghi cùng một số thì có lúc lệch nhau |
| Năm sử dụng | Năm đầu tính từ ngày bắt đầu, các năm sau bắt đầu sau ngày hết hạn của năm trước. Gia hạn sớm không thêm lượt ngay. Gia hạn muộn thì năm mới tính từ ngày gia hạn | Cách tính trong bản mẫu cho thêm lượt sớm một ngày |
| Thu hồi mẫu được tặng bằng lượt | Trả lại lượt | Như bản mẫu |
| Đang chờ duyệt mà muốn dùng lượt tặng | Phải hủy yêu cầu trước | Tránh vừa chuyển tiền vừa mất lượt |
| Tài khoản nhận tiền | Nhập ở trang Đơn mua. Chưa nhập thì đại lý thấy lời nhắn liên hệ nền tảng | Bản mẫu để trống, chờ xây dựng |
| Lọc bộ sưu tập trên website cho cặp đôi | Chưa làm | Bản mẫu đã duyệt không có, hiện chỉ có 6 mẫu |

## Điểm dễ sai cần kiểm

1. Duyệt hai lần cùng lúc; duyệt đơn đại lý vừa hủy; hủy đơn vừa được duyệt.
2. Đổi giá, ngừng bán mẫu khi đơn đang chờ: đơn giữ giá cũ và vẫn duyệt được.
3. Gọi thẳng máy chủ để mua mẫu trong gói, mẫu nháp, mẫu đã có, hoặc khi site hết hạn: từ chối.
4. Hạ gói, mất kết nối: mẫu đã mua vẫn còn. Thu hồi: thiệp cũ vẫn sửa và xuất bản được.
5. Mẫu có trong danh mục nhưng phần mềm của site chưa có giao diện: không hiện để bán.

## Kết quả

- AC25, AC26 đạt. Kiểm thử: 272 bài đơn vị, 33 bài với PostgreSQL, 50 bài trên trình duyệt.
- Đã xem bằng mắt kho mẫu, trang chuyển khoản, mẫu của tôi, xem thử, và ba trang của site chính. Ở 320, 390 và 1280 px không trang nào rộng quá khung. Ở điện thoại, bảng đơn mua phải kéo ngang mới thấy nút Duyệt.
- Mở trang Kho mẫu thì site hỏi lại quyền ngay, nên đại lý vừa được duyệt không phải chờ đủ 5 phút.

## Chưa kiểm tra, chưa có

- [ ] **Cloudflare D1 thật.** Kiểm thử chạy trên SQLite trong máy. Cần thử lại hai việc bấm cùng lúc sau khi đưa trung tâm lên.
- [ ] **Chưa có mẫu bán lẻ nào.** Cả 6 mẫu hiện nay thuộc gói. Mẫu mới cần một bản cập nhật phần mềm, kèm một dòng trong danh mục ở trung tâm.
- Chưa có tin báo khi có đơn mới hoặc đơn được duyệt. Chủ nền tảng xem số đơn ở thanh trên của site chính, đại lý xem ở kho mẫu.
- Giá bán lẻ và số lượt tặng (0, 2, 6 mỗi năm) vẫn là số thử, chờ chốt ở Cổng 2.
