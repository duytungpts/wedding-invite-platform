# Danh mục 24 màn hình

W, A, C, G thuộc apps/web. O thuộc apps/ops (site chính). Mỗi route động có một mã, các mẫu cưới là biến thể của G01. Route có dấu * chưa tồn tại, là tên dự kiến. Hai cột cuối là nội dung và trạng thái cần thiết kế. Mã D xem [BRD](../BA/01-BRD.md). Mức B có thể hoàn thành sau khi bắt đầu chạy thử.

Cả 24 màn hình đã có bản bấm được: [đại lý](prototype-tao-thiep.html) và [site chính](prototype-site-chinh.html). Chưa dựng các trạng thái: giới hạn lượt gửi (W05), đang dùng dữ liệu đã lưu (A08), mất kết nối (A09), thiếu mã đích (O02).

| Mã | Route | Màn hình | Nội dung chính | Trạng thái cần duyệt |
|---|---|---|---|---|
| W01 | `/` | Trang chủ | Giới thiệu studio, tối đa 8 mẫu theo gói, xem tất cả, thiệp có gì, cặp đôi, hỏi đáp, liên hệ | Chưa có nội dung riêng, chưa có mẫu thì ẩn mục mẫu |
| W02 | `/mau-thiep` | Kho mẫu | Mẫu được dùng và không bị ẩn, chọn mẫu để hỏi giá | Không có mẫu nào |
| W03 | `/cap-doi` | Cặp đôi | Ảnh bìa, tên, tháng cưới của cặp đôi đã đồng ý, không dẫn tới thiệp (D7) | Chưa có cặp đôi nào |
| W04 | `/bang-gia` | Bảng giá | Thông tin gói và đường dẫn tư vấn | Gói có mô tả dài |
| W06 | `/mau-thiep/[id]` *, `/mau-thiep/[id]/thiep` | Giới thiệu mẫu, thiệp mẫu | Đường dẫn trang, lời giới thiệu, thiệp thật chạy trong khung iPhone, bấm từng phần thì thiệp cuộn tới đó, đổi kiểu ảnh, những gì cần gửi studio, hỏi đáp, mẫu khác. Mở kín màn hình thì là thiệp hoàn chỉnh. Nút “Chọn mẫu này” dẫn tới W05 | Mẫu đã bị ẩn |
| W05 | `/lien-he` | Liên hệ | Mẫu đã chọn nếu có, tên, điện thoại, lời nhắn, ô đồng ý, gửi yêu cầu. Điện thoại, Zalo, Facebook, địa chỉ của studio | Sai điện thoại, gửi thành công, giới hạn lượt |
| A01 | `/admin/login` | Đăng nhập | Email, mật khẩu, đăng nhập | Đang gửi, sai thông tin |
| A02 | `/admin` | Danh sách thiệp | Việc cần xem, ảnh bìa, tên cặp đôi, mẫu, trạng thái, số ngày còn lại, số khách đã trả lời, tạo mới | Trống, có nháp và đã xuất bản |
| A03 | `/admin/invitations/new` | Tạo thiệp | Hai tên, ngày cưới, phần tên trong đường dẫn, chọn mẫu được dùng, tạo nháp | Thiếu thông tin, chưa có mẫu, vừa mất quyền dùng mẫu |
| A04 | `/admin/invitations/[id]` | Biên tập | Thông tin đôi, cha mẹ hai bên, lễ, nội dung, ảnh, nhạc, QR, tên studio, khách và link riêng, link xem thử, xem trước, xuất bản | Nháp, đã xuất bản, thiếu lễ, vượt hạn mức, đã chép link, site hết hạn |
| A05 | `/admin/invitations/[id]/rsvp` | Phản hồi | Số phản hồi và số người, lời chúc chờ duyệt, khách chưa trả lời (B) | Chưa có dữ liệu, đã duyệt, đã chép tin nhắn |
| A06 | `/admin/settings` | Cài đặt | Tên, logo, màu, cách liên hệ, gói đang dùng | Màu sai, số điện thoại sai, site hết hạn |
| A07 | `/admin/site/[page]` | Biên tập website | Nội dung trang, bốn mục tùy chọn, xem trang trên khung điện thoại. Danh sách liên hệ chuyển sang A10 khi có | Chưa có liên hệ, lỗi lưu, site hết hạn |
| A08 | `/admin/templates` * | Mẫu của tôi | Mẫu được dùng, nguồn quyền (gói, mua, tặng), công tắc hiện trên website | Không có mẫu, đang dùng dữ liệu đã lưu |
| A09 (B) | `/admin/store`, `/admin/store/[id]` | Kho mẫu mới | Lọc bộ sưu tập, xem thử, mua, dùng lượt tặng | Chờ duyệt, bị từ chối, hết lượt, mất kết nối |
| A10 (B) | `/admin/khach-hoi` | Khách hỏi | Tên, điện thoại, nguồn website hoặc thiệp, thời điểm | Chưa có khách hỏi |
| A11 (B) | `/admin/bao-cao` | Báo cáo tháng | Thiệp, lượt xem, phản hồi, khách hỏi, chọn tháng | Tháng chưa có dữ liệu |
| C01 | `/xem-thu/[token]` * | Soát thiệp | Bản nháp mới nhất, nhãn “Bản xem thử”, không gửi được xác nhận | Link sai hoặc hết hạn |
| G01 | `/thiep/[slug]` | Thiệp cưới | Tên khách nếu có, lịch, bản đồ, đếm ngược, nhạc, QR khi bấm, xác nhận, lời chúc, tên studio, để lại liên hệ (B) | Link chung, link riêng, chưa công khai, đóng phản hồi |
| O01 | `/login` | Đăng nhập site chính | Mã quản trị, đăng nhập | Mã sai |
| O02 | `/` | Quản lý đại lý | Số tổng quan dùng làm bộ lọc, danh sách đại lý, gói, ngày hết hạn, tình trạng, thêm đại lý, đợt triển khai | Chưa có hồ sơ, sắp hết hạn, lỗi đồng bộ, thiếu mã đích |
| O03 | `/agencies/[id]` * | Chi tiết đại lý | Hồ sơ, tạo site, đổi gói, gia hạn, dung lượng, mẫu đã mua và tặng (B) | Đang tạo, lỗi từng bước, đã ghi nhận, đã đồng bộ |
| O04 | `/templates` * | Mẫu thiệp | Quyền dùng, trạng thái, giá và bộ sưu tập (B) | Nháp, đang bán, ngừng bán, không cho chuyển quyền |
| O05 (B) | `/orders` | Đơn mua mẫu | Đại lý, mẫu, giá, mã chuyển khoản, duyệt, từ chối | Không có đơn, đã xử lý |
