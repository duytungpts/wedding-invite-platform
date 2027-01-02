# Quy tắc nghiệp vụ

| Mã | Phạm vi | Quy tắc |
|---|---|---|
| BR01 | Đăng nhập | Sai thông tin đăng nhập thì từ chối cấp phiên. |
| BR02 | Tạo bản nháp | Máy chủ kiểm tra quyền dùng mẫu khi tạo. Đường dẫn gồm phần đại lý nhập và phần ngẫu nhiên do hệ thống thêm, không trùng trong đại lý. |
| BR03 | Xem trước và xuất bản | Cần cả hai tên và ít nhất một lễ đủ tên, thời gian và địa điểm. Bản nháp chỉ xem được trong phiên quản trị của đúng đại lý hoặc qua link xem thử còn hạn. |
| BR04 | Tải ảnh | Từ chối tệp sai loại hoặc vượt dung lượng của gói. Khi hạ gói làm vượt hạn mức, giữ ảnh cũ và chỉ chặn tải thêm. |
| BR05 | Danh sách khách và link riêng | Bỏ dòng trống, gộp khoảng trắng và loại tên trùng bất kể hoa thường trong cùng thiệp. Mỗi khách có một link, chỉ lấy link khi thiệp đã xuất bản. |
| BR06 | Cặp đôi xem mẫu và xem thử thiệp | Thiệp mẫu dùng tên và ảnh mẫu, không dùng thiệp của khách, chỉ mở được mẫu đang hiện trên website. Link xem thử chỉ xem, luôn hiện bản nháp mới nhất, có nhãn “Bản xem thử”, dùng được 30 ngày. Tạo link mới thì link cũ hết tác dụng. Mở link xem thử không tính lượt xem. |
| BR07 | Mở thiệp | Mỗi lần mở tăng lượt xem. Chỉ lần đầu ghi thời điểm mở của khách đã nhận diện. |
| BR08 | Xác nhận tham dự | Tối đa 5 lần mỗi phút theo IP đã băm. Phản hồi mới thay phản hồi cũ của cùng khách. Link chung ghi từng lần. |
| BR09 | Duyệt lời chúc | Tối đa 10 lần gửi mỗi phút theo IP đã băm. Thiệp chỉ hiện lời chúc đã duyệt, tối đa 20 mục. |
| BR10 | Thương hiệu và ẩn mẫu | Mẫu trên website bằng mẫu được dùng trừ mẫu đại lý tự ẩn. Ẩn mẫu không chặn tạo thiệp từ mẫu đó. |
| BR11 | Biên tập website | Biểu mẫu cho tối đa bốn mục nội dung. Khi site hết hạn, hệ thống chặn lưu. |
| BR12 | Gửi yêu cầu tư vấn từ website | Phải có tên và số điện thoại dài ít nhất 8 ký tự. Giới hạn 5 lần trong 10 phút theo IP đã băm. |
| BR13 | Quản lý đại lý và đổi gói | Gia hạn cộng 12 tháng. Nâng gói có hiệu lực khi chủ nền tảng đổi, hạ gói áp dụng từ kỳ gia hạn. Đồng bộ lỗi phải báo và cho thử lại. |
| BR14 | Chọn đợt triển khai | Thiếu mã phiên bản thì dừng. Phân biệt đã ghi nhận, đã đồng bộ và đã triển khai. |
| BR15 | Site hết hạn | Hết hạn thì khóa ghi của quản trị, thiệp vẫn xem được, nhận phản hồi đến đúng 168 giờ sau lễ cuối. Thiếu ngày lễ thì đóng phản hồi. Không lưu trữ site khi còn thiệp trong thời hạn này. |
| BR16 | Tạo site cho đại lý mới | Chỉ báo “sẵn sàng” khi site mở được bằng tên miền đại lý và đăng nhập được. Mỗi đại lý có cơ sở dữ liệu riêng. |
| BR17 | Danh mục mẫu và quyền dùng | Mỗi mẫu có đúng một quyền dùng: Basic, Pro, Ultra hoặc Bán lẻ. Gói cao dùng được mẫu gói thấp. Mẫu đang bán không được chuyển lên quyền cao hơn. Mất kết nối thì dùng quyền đã lưu gần nhất. |
| BR18 | Trang chủ hiện mẫu theo gói | Tối đa 8 mẫu ở trang chủ. Không hiện tên gói, giá sỉ hoặc mẫu chưa mua. Không có mẫu nào thì ẩn mục này. |
| BR19 | Lịch, bản đồ, nhạc, QR mừng cưới | Nhạc chỉ phát sau khi khách chạm và luôn có nút tắt. Nhạc phải có giấy phép. QR là chuyển khoản trực tiếp, không suy ra đã nhận tiền. |
| BR20 | Tên studio trên thiệp | Bật sẵn với thiệp mới. Tắt chỉ ảnh hưởng thiệp đó. |
| BR21 | Bảo vệ thiệp và dữ liệu | Trang thiệp yêu cầu công cụ tìm kiếm không lập chỉ mục. Giới hạn số lần mở sai đường dẫn theo IP đã băm. Số tài khoản chỉ hiện khi bấm. Trang Cặp đôi chỉ giới thiệu cặp đã đồng ý, không dẫn tới thiệp thật. Dữ liệu tách theo đại lý. |
| BR22 | Sao lưu và khôi phục | Bản sao gồm cơ sở dữ liệu và ảnh. Sao lưu lỗi phải có cảnh báo. |
| BR23 | Khách hỏi đến từ thiệp | Ô đồng ý không được chọn sẵn và phải được chọn trước khi gửi. Lưu nội dung và thời điểm đồng ý. Thiệp tắt tên studio thì không có mục này. |
| BR24 | Nhắc khách chưa trả lời | Danh sách gồm khách có link riêng chưa gửi phản hồi. Người trả lời bằng link chung không tự khớp với danh sách này. |
| BR25 | Kho mẫu bán lẻ | Giá lấy từ site chính và ghi lại lúc gửi yêu cầu. Mỗi mẫu chỉ có một yêu cầu chờ duyệt. Mẫu đã mua dùng mãi khi site còn hạn. Thu hồi chỉ chặn tạo thiệp mới. |
| BR26 | Lượt tặng mẫu theo gói | Lượt tính theo năm sử dụng của site, không cộng dồn. Hai lần bấm cùng lúc không trừ sai. |
| BR27 | Báo cáo tháng | Tháng tính theo giờ Việt Nam. Lượt xem là số lần mở, không phải số người. |

**Ví dụ BR15:** lễ cuối diễn ra lúc 18h ngày 10/01 thì hạn phản hồi là 18h ngày 17/01 cùng múi giờ. Nếu site hết hạn, một giây sau mốc này hệ thống từ chối phản hồi, thiệp vẫn xem được.

**Ví dụ BR17:** đại lý Pro đã mua mẫu bán lẻ X rồi hạ xuống Basic khi gia hạn. Đại lý mất quyền tạo thiệp mới từ mẫu Pro, vẫn dùng mẫu X, và mọi thiệp Pro đã tạo vẫn sửa, xuất bản và mở được.

Quy tắc đầy đủ về gói, mua, tặng và thu hồi: mục 7 của [thiết kế gói mẫu](../superpowers/specs/2026-12-30-template-plans-store-design.md).
