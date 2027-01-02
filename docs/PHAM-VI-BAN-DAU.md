# Phạm vi bản đầu

- Ngày: 30/12/2026
- Trạng thái: **chủ dự án đã duyệt ngày 30/12/2026** (Cổng 3 của [lộ trình](LO-TRINH-RESEARCH-DEN-RELEASE.md))
- Đặc tả chi tiết: [bộ tài liệu nghiệp vụ](BA/01-BRD.md)
- Mục tiêu: 1 đại lý tự làm và gửi thiệp cho cặp đôi thật, rồi trả tiền để dùng tiếp.

## 1. Sản phẩm gồm bốn phần

| Phần | Người dùng | Việc chính |
|---|---|---|
| Site chính | Bạn | Quản lý đại lý, gói, mẫu thiệp, đơn mua mẫu |
| Quản trị đại lý | Nhân viên studio | Tạo thiệp, gửi link, xem phản hồi, mua mẫu |
| Website đại lý | Khách của studio | Xem mẫu, để lại liên hệ |
| Trang thiệp | Khách mời | Xem thiệp, xác nhận, gửi lời chúc |

Cặp đôi không cần tài khoản và không sửa thiệp. Họ xem mẫu trên website đại lý để chọn, rồi soát bản nháp qua link xem thử. Đại lý là bên duy nhất tạo, sửa và xuất bản.

## 2. Chức năng và tiêu chí nghiệm thu

Mức **A**: thiếu thì không chạy thử. Mức **B**: có trước khi release, chạy thử vẫn được nếu chưa xong.

| Mã | Chức năng | Mức | Đạt khi |
|---|---|---|---|
| F01 | Tạo site cho đại lý mới | A | Có tên, logo, màu và tên miền riêng, bàn giao trong ngày |
| F02 | Ba gói Basic, Pro, Ultra | A | Đổi gói ở site chính, site đại lý đổi mẫu trong 5 phút |
| F03 | Quyền dùng mẫu | A | Đại lý Basic không tạo được thiệp bằng mẫu Pro bằng bất kỳ cách nào |
| F04 | Trang chủ hiện mẫu theo gói | A | Tối đa 8 mẫu, có nút xem tất cả, đại lý ẩn được mẫu |
| F05 | Tạo, xem trước, xuất bản thiệp | A | Xem được bản nháp trước khi xuất bản; nhân viên mới làm xong một thiệp trong 15 phút khi đã có đủ ảnh và thông tin |
| F06 | Cặp đôi xem mẫu và xem thử thiệp | A | Mở được thiệp mẫu hoàn chỉnh trước khi chọn; soát được bản nháp qua link, không sửa được gì |
| F07 | Link riêng từng khách | A | Dán danh sách tên, lấy link từng người hoặc chép tất cả, thiệp hiện đúng tên |
| F08 | Xác nhận tham dự và lời chúc | A | Khách đổi ý chỉ tính lần cuối; lời chúc được duyệt trước khi hiện |
| F09 | Lịch cưới, bản đồ, đếm ngược, nhạc, QR mừng cưới | A | Chạy tốt trên iPhone, Android và trong Zalo |
| F10 | Tên studio trên thiệp | A | Hiện tên và link studio ở chân thiệp; cặp đôi yêu cầu thì tắt được |
| F11 | Bảo vệ thiệp và dữ liệu | A | Không lên Google, đường dẫn khó đoán, chống quét hàng loạt, số tài khoản chỉ hiện khi bấm |
| F12 | Site hết hạn | A | Khách mời vẫn mở được thiệp và không thấy thông báo gia hạn |
| F13 | Sao lưu và khôi phục | A | Khôi phục thử thành công một site |
| F14 | Khách hỏi đến từ thiệp | B | Khách đồng ý rồi mới gửi số; studio thấy khách đến từ thiệp nào |
| F15 | Nhắc khách chưa trả lời | B | Có danh sách khách chưa trả lời và nút chép tin nhắn kèm link |
| F16 | Kho mẫu bán lẻ | B | Gửi đơn, bạn duyệt, mẫu mở trong 5 phút; duyệt hai lần không cấp hai quyền |
| F17 | Lượt tặng mẫu theo gói | B | Trừ đúng số lượt, không cộng dồn sang năm sau |
| F18 | Báo cáo tháng cho studio | B | Có số thiệp, lượt xem, phản hồi và khách hỏi |

Chi tiết F02–F04, F16, F17: [thiết kế gói mẫu](superpowers/specs/2026-12-30-template-plans-store-design.md).

## 3. Không làm trong bản đầu

Editor kéo thả, CRM và lịch chụp, giới hạn số thiệp, ví tiền, thanh toán tự động, gửi Zalo tự động, sơ đồ bàn, check-in bằng QR, file in QR hàng loạt, blog, app riêng, bán thẳng cho cặp đôi, thiệp sinh nhật và sự kiện khác, đa ngôn ngữ.

Ý tưởng mới phát sinh được ghi lại và xét sau chạy thử. Muốn thêm một việc vào bản đầu thì phải bỏ ra một việc tương đương.

## 4. Mẫu thiệp

| Thời điểm | Basic | Pro thêm | Ultra thêm | Bán lẻ | Tổng |
|---|---|---|---|---|---|
| Chạy thử | 3 | 2 | 1 | 0 | 6 |
| Release | 5 | 3 | 2 | 2 | 12 |

Trong thời gian chạy thử, đại lý được mở đủ 6 mẫu để biết mẫu nào được chọn nhiều. Việc chặn mẫu theo gói được kiểm tra trên site thử riêng.

Mỗi mẫu đạt khi: đẹp với tên dài, ảnh xấu và ít ảnh; có 3 bộ màu; có hồ sơ bản quyền ảnh, font, nhạc.

## 5. Dùng lại gì từ bản thử nghiệm

| Phần | Hướng xử lý |
|---|---|
| Tạo thiệp, RSVP, lời chúc, link cho cặp đôi | Giữ, chỉnh theo thiết kế mới. Link sửa đổi thành link chỉ xem |
| Hạn mức ảnh, xử lý ảnh, ảnh chia sẻ | Giữ |
| Website đại lý 5 trang | Giữ, làm lại giao diện và thêm mẫu ở trang chủ |
| Link riêng từng khách | Đã có phần lõi, thiếu chỗ cho đại lý lấy link |
| Quản lý gói, quyền dùng mẫu | Mới có nhãn gói, cần làm gần như mới |
| Site chính | Làm lại phần quản lý mẫu, gói, đơn mua |
| Tạo site, sao lưu, cập nhật | Có công cụ, chưa kiểm chứng trên máy chủ thật |
| 18 mẫu demo | Không phát hành |
| Nhạc nền | Thay toàn bộ bằng nhạc có giấy phép |

## 6. Đại lý chạy thử

Chạy thử với **1 đại lý trước**. Một studio quen đã đồng ý ngày 31/12/2026. Điền bảng này sau [buổi gặp đầu tiên](pilot/01-Gap-studio-chay-thu.md).

| Thông tin | Đại lý |
|---|---|
| Tên, tỉnh/thành | |
| Studio hay tiệm in | |
| Số cặp mỗi tháng (nên từ 5 trở lên để đủ 10 thiệp trong 6 tuần) | |
| Đang bán hay tặng thiệp online | |
| Đang dùng nền tảng nào | |
| Đã có tên miền chưa | |
| Mức cam kết: nói miệng, văn bản, đặt cọc | |

**Điều kiện chạy thử đề xuất:** miễn phí 6 tuần. Đổi lại, đại lý làm ít nhất 10 thiệp thật, trao đổi 15 phút mỗi tuần và cho biết có mua tiếp hay không. Nếu không mua tiếp, thiệp đã gửi vẫn mở và nhận phản hồi đến 7 ngày sau lễ cuối, giống site hết hạn.

## 7. Quyết định đi kèm phạm vi

Áp dụng theo đề xuất khi chủ dự án duyệt phạm vi:

1. **Kho mẫu bán lẻ (F16, F17):** mức B, làm cuối cùng, vì lúc chạy thử chưa có mẫu bán lẻ nào.
2. **Chạy thử:** miễn phí 6 tuần, theo điều kiện ở mục 6.
3. **Tên studio trên thiệp (F10):** bật sẵn, tắt được khi cặp đôi yêu cầu.
4. **Đại lý quản lý toàn bộ thiệp (F06):** chủ dự án chốt ngày 31/12/2026, thay cho việc cặp đôi tự sửa. Trong lúc chạy thử, đo số phút làm một thiệp và số lần sửa. Nếu đại lý mất nhiều thời gian nhập liệu, xét thêm phiếu để cặp đôi tự điền thông tin; đại lý vẫn kiểm tra và xuất bản.
