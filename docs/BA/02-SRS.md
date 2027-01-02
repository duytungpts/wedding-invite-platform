# Đặc tả chức năng

Mỗi FR dùng chung số với UC, BR, US và AC. Cột Phạm vi dẫn về F01–F18 trong [phạm vi bản đầu](../PHAM-VI-BAN-DAU.md); “Nền” là chức năng có sẵn mà các phần khác cần. Mức A bắt buộc trước chạy thử, mức B trước release. Tra mã màn hình trong [danh mục](../UI-UX/03-Screen-Inventory.md).

Cột So với bản thử nghiệm: **Giữ** là dùng lại hành vi, **Sửa** là đã có một phần, **Mới** là chưa có.

| Mã | Chức năng | Phạm vi | Mức | So với bản thử nghiệm | Màn hình | Hành vi cần có |
|---|---|---|---|---|---|---|
| FR01 | Đăng nhập | Nền | A | Giữ | A01 A02 | Dùng email và mật khẩu để truy cập danh sách thiệp của đại lý. |
| FR02 | Tạo bản nháp | F03 F05 | A | Sửa | A02 A03 A04 | Chọn một mẫu được dùng, nhập tên hai người, ngày cưới và đường dẫn rồi tạo thiệp. |
| FR03 | Xem trước và xuất bản | F05 | A | Sửa | A04 G01 | Lưu, xem bản nháp trong trang quản trị, kiểm tra lễ rồi xuất bản. |
| FR04 | Tải ảnh | F02 F05 | A | Sửa | A04 | Chọn ảnh cho thiệp hiện có để hệ thống tạo các phiên bản ảnh. |
| FR05 | Danh sách khách và link riêng | F07 | A | Sửa | A04 G01 | Dán mỗi tên một dòng, chép link của từng người hoặc chép tất cả, xem ai đã mở. |
| FR06 | Cặp đôi xem mẫu và xem thử thiệp | F06 | A | Sửa | W02 W06 W05 A04 C01 | Xem thiệp mẫu trên website đại lý rồi gửi yêu cầu kèm mẫu đã chọn. Sau đó mở link xem thử do đại lý gửi để soát bản nháp. |
| FR07 | Mở thiệp | F07 | A | Giữ | G01 | Mở thiệp đã xuất bản qua link chung hoặc link riêng đúng thiệp. |
| FR08 | Xác nhận tham dự | F08 | A | Giữ | G01 A05 | Chọn tham dự hoặc vắng mặt, điền thông tin và gửi khi còn nhận phản hồi. |
| FR09 | Duyệt lời chúc | F08 | A | Giữ | G01 A05 | Khách gửi lời chúc, đại lý đọc danh sách chờ và chọn Duyệt. |
| FR10 | Thương hiệu và ẩn mẫu | F01 F04 | A | Sửa | A06 A08 W01 W02 | Lưu tên, logo, màu thương hiệu. Chọn mẫu không muốn hiện trên website. |
| FR11 | Biên tập website | Nền | A | Giữ | A07 W01 W02 W03 W04 W05 | Chọn trang, sửa nội dung và lưu để cập nhật website. |
| FR12 | Gửi yêu cầu tư vấn từ website | Nền | A | Giữ | W01 W02 W03 W04 W05 A07 | Xem mẫu, cặp đôi tiêu biểu hoặc giá rồi điền liên hệ để đại lý gọi lại. |
| FR13 | Quản lý đại lý và đổi gói | F02 | A | Sửa | O01 O02 O03 | Xem hồ sơ, gia hạn, đổi trạng thái hoặc đổi gói, rồi xem kết quả đồng bộ. |
| FR14 | Chọn đợt triển khai | Nền | A | Giữ | O02 | Chọn canary, 20 hoặc 100 và nhập mã phiên bản đích. |
| FR15 | Site hết hạn | F12 | A | Sửa | G01 A04 | Khách vẫn mở thiệp đã xuất bản và gửi phản hồi trong thời hạn cho phép. |
| FR16 | Tạo site cho đại lý mới | F01 | A | Sửa | O02 O03 | Nhập hồ sơ, gói, tên miền, tài khoản đầu tiên rồi tạo site. |
| FR17 | Danh mục mẫu và quyền dùng | F02 F03 | A | Mới | O04 A08 | Đặt quyền dùng, giá, trạng thái cho mẫu ở site chính. Đại lý xem mẫu của mình. |
| FR18 | Trang chủ hiện mẫu theo gói | F04 | A | Mới | W01 W02 | Trang chủ đại lý tự hiện mẫu được dùng, có nút xem tất cả. |
| FR19 | Lịch, bản đồ, nhạc, QR mừng cưới | F09 | A | Sửa | A04 G01 | Đại lý bật từng phần. Khách xem lịch, mở bản đồ, đếm ngược, nghe nhạc, xem QR. |
| FR20 | Tên studio trên thiệp | F10 | A | Mới | A04 G01 | Chân thiệp hiện tên và link website studio, đại lý tắt được cho từng thiệp. |
| FR21 | Bảo vệ thiệp và dữ liệu | F11 | A | Mới | G01 W03 | Khách mở thiệp qua link được gửi. Người ngoài không tìm được thiệp. |
| FR22 | Sao lưu và khôi phục | F13 | A | Sửa | - | Sao lưu mỗi đêm ra ngoài máy chủ. Khôi phục được từng site. |
| FR23 | Khách hỏi đến từ thiệp | F14 | B | Mới | G01 A10 | Khách mời để lại liên hệ từ thiệp. Đại lý xem khách đến từ thiệp nào. |
| FR24 | Nhắc khách chưa trả lời | F15 | B | Mới | A05 | Xem khách chưa trả lời, chép tin nhắn kèm link để tự gửi. |
| FR25 | Kho mẫu bán lẻ | F16 | B | Mới | A09 O04 O05 | Đại lý xem thử, gửi yêu cầu mua. Chủ nền tảng kiểm tra tiền rồi duyệt hoặc từ chối. |
| FR26 | Lượt tặng mẫu theo gói | F17 | B | Mới | A09 O03 | Đại lý dùng lượt tặng để mở mẫu bán lẻ ngay, không cần duyệt. |
| FR27 | Báo cáo tháng | F18 | B | Mới | A11 | Đại lý xem số thiệp xuất bản, lượt xem, phản hồi và khách hỏi theo tháng. |

## Điều kiện xuyên suốt

- Phân tách dữ liệu theo đại lý. Cùng một đường dẫn ở hai đại lý trả đúng thiệp theo tên miền.
- Kiểm tra quyền ở máy chủ. Ẩn nút trên giao diện không được coi là chặn quyền.
- Chỉ phiên đăng nhập của đại lý sửa được thiệp. Không có link nào cấp quyền sửa.
- Kiểm tra lại thời hạn phản hồi tại lúc gửi, dù khách đã mở trang từ trước.
- Đổi gói, thu hồi hoặc ngừng bán mẫu không làm thay đổi thiệp đã tạo.
- Lỗi kết nối với site chính không được hiểu là đại lý không có mẫu.
- Trang thiệp dùng tốt trên iPhone, Android và trình duyệt trong Zalo, Messenger.
