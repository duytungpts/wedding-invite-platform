# Ca sử dụng

Điều kiện truy cập theo [phân quyền](03-Actor-Permission-Matrix.md). Kịch bản kiểm chứng cùng số nằm trong [nghiệm thu](09-Acceptance-Criteria.md). Ngoại lệ xem [quy tắc](05-Business-Rules.md) cùng số.

| Mã | Vai trò chính | Bắt đầu khi | Thao tác |
|---|---|---|---|
| UC01 | Đại lý | Đã có tài khoản | Dùng email và mật khẩu để truy cập danh sách thiệp của đại lý. |
| UC02 | Đại lý | Đã đăng nhập | Chọn một mẫu được dùng, nhập tên hai người, ngày cưới và đường dẫn rồi tạo thiệp. |
| UC03 | Đại lý | Đã có nháp | Lưu, xem bản nháp trong trang quản trị, kiểm tra lễ rồi xuất bản. |
| UC04 | Đại lý | Có thiệp | Chọn ảnh cho thiệp hiện có để hệ thống tạo các phiên bản ảnh. |
| UC05 | Đại lý | Thiệp đã xuất bản | Dán mỗi tên một dòng, chép link của từng người hoặc chép tất cả, xem ai đã mở. |
| UC06 | Cặp đôi | Vào website đại lý hoặc có link xem thử | Xem thiệp mẫu trên website đại lý rồi gửi yêu cầu kèm mẫu đã chọn. Sau đó mở link xem thử do đại lý gửi để soát bản nháp. |
| UC07 | Khách mời | Có link thiệp | Mở thiệp đã xuất bản qua link chung hoặc link riêng đúng thiệp. |
| UC08 | Khách mời | Thiệp đã xuất bản | Chọn tham dự hoặc vắng mặt, điền thông tin và gửi khi còn nhận phản hồi. |
| UC09 | Đại lý | Khách đã gửi lời chúc | Khách gửi lời chúc, đại lý đọc danh sách chờ và chọn Duyệt. |
| UC10 | Đại lý | Đã đăng nhập | Lưu tên, logo, màu thương hiệu. Chọn mẫu không muốn hiện trên website. |
| UC11 | Đại lý | Đã chọn trang | Chọn trang, sửa nội dung và lưu để cập nhật website. |
| UC12 | Khách tìm dịch vụ | Website đang hoạt động | Xem mẫu, cặp đôi tiêu biểu hoặc giá rồi điền liên hệ để đại lý gọi lại. |
| UC13 | Chủ nền tảng | Đã đăng nhập site chính | Xem hồ sơ, gia hạn, đổi trạng thái hoặc đổi gói, rồi xem kết quả đồng bộ. |
| UC14 | Chủ nền tảng | Đã đăng nhập site chính | Chọn canary, 20 hoặc 100 và nhập mã phiên bản đích. |
| UC15 | Khách mời | Site đại lý hết hạn | Khách vẫn mở thiệp đã xuất bản và gửi phản hồi trong thời hạn cho phép. |
| UC16 | Chủ nền tảng | Có thông tin đại lý và tên miền | Nhập hồ sơ, gói, tên miền, tài khoản đầu tiên rồi tạo site. |
| UC17 | Chủ nền tảng | Đã đăng nhập site chính | Đặt quyền dùng, giá, trạng thái cho mẫu ở site chính. Đại lý xem mẫu của mình. |
| UC18 | Khách tìm dịch vụ | Đại lý có mẫu được dùng | Trang chủ đại lý tự hiện mẫu được dùng, có nút xem tất cả. |
| UC19 | Khách mời | Thiệp đã xuất bản | Đại lý bật từng phần. Khách xem lịch, mở bản đồ, đếm ngược, nghe nhạc, xem QR. |
| UC20 | Đại lý | Có thiệp | Chân thiệp hiện tên và link website studio, đại lý tắt được cho từng thiệp. |
| UC21 | Cặp đôi | Thiệp đã xuất bản | Khách mở thiệp qua link được gửi. Người ngoài không tìm được thiệp. |
| UC22 | Chủ nền tảng | Có bản sao lưu | Sao lưu mỗi đêm ra ngoài máy chủ. Khôi phục được từng site. |
| UC23 | Khách mời | Thiệp có tên studio | Khách mời để lại liên hệ từ thiệp. Đại lý xem khách đến từ thiệp nào. |
| UC24 | Đại lý | Có khách trong danh sách | Xem khách chưa trả lời, chép tin nhắn kèm link để tự gửi. |
| UC25 | Đại lý | Có mẫu bán lẻ đang bán | Đại lý xem thử, gửi yêu cầu mua. Chủ nền tảng kiểm tra tiền rồi duyệt hoặc từ chối. |
| UC26 | Đại lý | Gói còn lượt tặng | Đại lý dùng lượt tặng để mở mẫu bán lẻ ngay, không cần duyệt. |
| UC27 | Đại lý | Đã đăng nhập | Đại lý xem số thiệp xuất bản, lượt xem, phản hồi và khách hỏi theo tháng. |
