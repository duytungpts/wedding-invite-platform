# Kịch bản nghiệm thu

Dùng dữ liệu thử riêng cho từng dòng. **Chưa kịch bản nào được chạy**, vì bản đầu chưa bắt đầu xây dựng. Mức A phải đạt đủ trước chạy thử, mức B trước release.

| Mã | Mức | Màn hình | Tình huống | Kết quả mong đợi |
|---|---|---|---|---|
| AC01 | A | A01 A02 | Nhập sai mật khẩu rồi đăng nhập đúng | Chỉ lần sau mới cấp phiên. |
| AC02 | A | A02 A03 A04 | Đại lý Basic tạo thiệp bằng mẫu Basic, sau đó gửi thẳng yêu cầu tạo bằng mã mẫu Pro | Lần đầu có bản nháp với đường dẫn có phần ngẫu nhiên. Lần sau bị từ chối và không có thiệp mới. |
| AC03 | A | A04 G01 | Xem trước bản nháp, mở đường dẫn công khai khi chưa xuất bản, xuất bản thiếu lễ, thêm lễ rồi thử lại | Xem trước hiện đúng nội dung đã lưu. Đường dẫn công khai chưa mở được. Xuất bản bị chặn khi thiếu lễ và thành công khi đủ. |
| AC04 | A | A04 | Tải ảnh vượt hạn mức, sau đó mở thiệp cũ | Báo dung lượng đã dùng và giới hạn, không ghi tệp. Ảnh cũ vẫn hiện. |
| AC05 | A | A04 G01 | Thêm “Mai Anh” và “ mai  anh ”, thêm “Bác Hùng”, chép tất cả rồi mở từng link | Danh sách có hai khách. Nội dung chép có hai dòng tên kèm link, mỗi link hiện đúng tên. |
| AC06 | A | W02 W06 W05 A04 C01 | Xem thử một mẫu và gửi yêu cầu, mở mẫu đang bị ẩn, mở link xem thử của bản nháp rồi gửi thẳng một yêu cầu sửa, mở link sau 30 ngày | Yêu cầu ghi đúng mẫu đã chọn. Mẫu bị ẩn không mở được. Link xem thử hiện bản nháp mới nhất, không sửa và không gửi xác nhận được. Link quá hạn không hiện thiệp. |
| AC07 | A | G01 | Mở cùng link riêng hai lần trong ngày | Có hai lượt xem và thời điểm mở đầu tiên giữ nguyên. |
| AC08 | A | G01 A05 | Cùng khách đổi từ đi sang vắng, sau đó hai người dùng link chung xác nhận đi | Tổng hợp có một phản hồi vắng và hai phản hồi đi. |
| AC09 | A | G01 A05 | Gửi lời chúc duy nhất rồi duyệt và tải lại thiệp có tường lời chúc | Trước khi duyệt lời chúc bị ẩn, sau đó xuất hiện. |
| AC10 | A | A06 A08 W01 W02 | Ẩn một mẫu Basic, mở website rồi tạo thiệp từ mẫu đó | Mẫu không còn trên website. Vẫn tạo được thiệp. |
| AC11 | A | A07 W01 W02 W03 W04 W05 | Lưu trang hợp lệ rồi thử sửa khi site đã hết hạn | Lần sau bị chặn và nội dung trước đó được giữ lại. |
| AC12 | A | W01 W02 W03 W04 W05 A07 | Gửi thiếu điện thoại rồi gửi thông tin hợp lệ | Chỉ yêu cầu hợp lệ được ghi vào danh sách liên hệ. |
| AC13 | A | O01 O02 O03 | Đổi đại lý thử từ Basic sang Pro, rồi lặp lại khi dịch vụ license bị ngắt | Lần đầu site đại lý có thêm mẫu Pro trong 5 phút. Lần sau báo lỗi đồng bộ và có nút thử lại. |
| AC14 | A | O02 | Gửi mã trống rồi chọn canary với mã hợp lệ | Lần đầu báo lỗi. Lần sau hiện “đã ghi nhận”, chưa hiện “đã triển khai”. |
| AC15 | A | G01 A04 | Khi site hết hạn, mở thiệp và thử gửi ở mốc 168 giờ và sau đó một giây | Cho gửi lần đầu, chặn lần sau. Thiệp vẫn xem được, không có thông báo gia hạn. |
| AC16 | A | O02 O03 | Tạo một site mới trên máy chủ thật và đo thời gian đến khi đăng nhập được | Hoàn tất trong một ngày làm việc. Tên, logo, màu và tên miền đúng của đại lý. |
| AC17 | A | O04 A08 | Đặt một mẫu Pro, xem bằng ba đại lý Basic, Pro, Ultra, rồi ngắt kết nối và khởi động lại site Pro | Chỉ Pro và Ultra có mẫu. Site Pro vẫn đủ mẫu khi mất kết nối. |
| AC18 | A | W01 W02 | Mở trang chủ của đại lý có 10 mẫu được dùng và ẩn 1 mẫu | Trang chủ có 8 mẫu, trang xem tất cả có 9 mẫu, không có giá sỉ. |
| AC19 | A | A04 G01 | Mở thiệp đủ các phần trên iPhone, Android và trong Zalo | Cả năm phần dùng được trên ba môi trường. Tắt được nhạc. |
| AC20 | A | A04 G01 | Mở thiệp mới, tắt tên studio rồi tải lại | Lúc đầu có tên và link đúng studio, sau đó không còn. |
| AC21 | A | G01 W03 | Kiểm tra mã trang thiệp, thử hàng loạt đường dẫn sai, mở thiệp của đại lý khác bằng tên miền này | Trang có yêu cầu không lập chỉ mục và chưa chứa sẵn số tài khoản. Thử hàng loạt bị chặn. Không mở được thiệp của đại lý khác. |
| AC22 | A | - | Khôi phục một site từ bản sao đêm trước sang môi trường trống | Thiệp, ảnh, khách và phản hồi khớp với thời điểm sao lưu. |
| AC23 | B | G01 A10 | Gửi khi chưa đồng ý, rồi đồng ý và gửi lại | Chỉ lần sau được ghi, kèm đúng thiệp nguồn và thời điểm đồng ý. |
| AC24 | B | A05 | Có ba khách, một người trả lời, rồi chép tin nhắn của người còn lại | Danh sách còn hai khách. Tin nhắn có đúng tên và link riêng. |
| AC25 | B | A09 O04 O05 | Gửi yêu cầu, đổi giá mẫu, duyệt hai lần | Yêu cầu giữ giá cũ. Mẫu mở trong 5 phút. Chỉ có một quyền dùng. |
| AC26 | B | A09 O03 | Còn một lượt, gửi hai yêu cầu cùng lúc cho hai mẫu | Chỉ một mẫu được mở, số lượt còn lại là 0. |
| AC27 | B | A11 | Tạo dữ liệu ở 23h59 ngày cuối tháng và 0h00 ngày đầu tháng sau | Mỗi dữ liệu nằm đúng tháng, tổng khớp danh sách chi tiết. |

## Kiểm tra với người thật

| Việc | Đạt khi | Thời điểm |
|---|---|---|
| Nhân viên studio tạo và gửi một thiệp trên bản mẫu bấm được | 3 người làm xong mà không cần chỉ dẫn, ít nhất 1 người đang làm ở studio | Cổng 4 |
| Nhân viên mới làm một thiệp trên sản phẩm thật | Trong 15 phút khi đã có đủ ảnh và thông tin | Cổng 5 |
| Mở từng mẫu với tên dài, ảnh xấu, ít ảnh | Không vỡ bố cục, đọc được đủ thông tin | Cổng 4 và 5 |

Nguồn đối chiếu nằm trong [ma trận](10-Traceability-Matrix.xlsx).
