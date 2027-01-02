# Kế hoạch các việc còn lại

- Ngày: 01/01/2027
- Yêu cầu của chủ dự án: lên kế hoạch cho việc còn lại và làm tự động
- Căn cứ: [lộ trình](../../LO-TRINH-RESEARCH-DEN-RELEASE.md), [phạm vi bản đầu](../../PHAM-VI-BAN-DAU.md), [kiến trúc](../../KIEN-TRUC-HE-THONG.md)

## Cách hiểu yêu cầu

Phần A chạy tự động ngay. Phần B cần người thật, máy không làm thay được. Phần C là viết phần mềm, theo lộ trình chỉ bắt đầu sau Cổng 4, nên chờ chủ dự án mở cổng.

## Phần A. Hoàn tất thiết kế

| # | Việc | Tệp | Kiểm bằng |
|---|---|---|---|
| A1 | Dựng lại **Thư son** (Basic) trên bộ xếp thiệp chung. Bản cũ cần ảnh tách nền nên không nhận được ảnh cưới bất kỳ | `ban-mau/thiep.js`, `thu-son.css` | 9 trường hợp nội dung, 3 cỡ màn hình, 4 bộ ảnh |
| A2 | Mẫu mới **Xếp lớp** (Basic): mỗi phần là một lớp màu, lớp sau trượt lên che lớp trước | `ban-mau/thiep.js`, `xep-lop.css` | Như A1 |
| A3 | Mẫu mới **Song hành** (Pro): màn hình chia hai làn chạy ngược chiều, ảnh tách đôi rồi khớp lại | `ban-mau/thiep.js`, `song-hanh.css` | Như A1 |
| A4 | Đưa đủ 6 mẫu vào bản mẫu, có ảnh đại diện và nhạc | `prototype-tao-thiep.html` | Chạy lại toàn bộ luồng cũ |
| A5 | Màn hình đại lý còn thiếu: W01, W03, W04, A01, A06, A07, A08, A09, A11 | `prototype-tao-thiep.html` | Bấm hết từng luồng, 320, 390 và 1280 px |
| A6 | Site chính: O01–O05 | `prototype-site-chinh.html`, `ban-mau/trung-tam.js` | Đổi gói, duyệt đơn ở site chính thì site đại lý đổi theo |
| A7 | Cập nhật tài liệu thiết kế, hồ sơ mẫu, lộ trình | `docs/` | Không còn liên kết hỏng |

Thứ tự: A1 → A2 → A3 → A4 → A6 → A5 → A7.

**Phần A xong ngày 01/01/2027.** Kết quả kiểm và phần chưa kiểm: [sáu mẫu chạy thử](../../UI-UX/13-Sau-mau-chay-thu.md).

## Phần B. Việc của chủ dự án để qua Cổng 4

1. Duyệt 3 mẫu mới và 3 bản nhạc.
2. Thử 6 mẫu với ảnh cưới thật, trên iPhone, Android và trong Zalo.
3. Cho 3 người làm theo [kịch bản thử](../../UI-UX/07-Kich-ban-thu.md), ít nhất 1 người ở studio.

## Phần C. Xây dựng, sau khi mở Cổng 4

| Đợt | Nội dung | Phạm vi | Xong khi |
|---|---|---|---|
| 1 | Nền: dữ liệu nội dung chung, nháp và xuất bản, link xem thử, ảnh, bộ xếp thiệp, một mẫu; sửa 5 lỗi mức Cao ở mục 9 của kiến trúc | F05–F13 | Tạo và gửi thiệp cho 3 người |
| 2 | Dịch vụ trung tâm, gói, quyền dùng mẫu, tạo site, website đại lý | F01–F04 | Đổi gói, site đại lý đổi trong 5 phút |
| 3 | 5 mẫu còn lại | Mục 4 của phạm vi | Mở tốt trên điện thoại thật |
| 4 | Khách hỏi, nhắc khách, báo cáo | F14, F15, F18 | Đúng nguồn khách hỏi |
| 5 | Kho mẫu bán lẻ, lượt tặng | F16, F17 | Duyệt đơn, mẫu mở trong 5 phút |

Mỗi đợt có kế hoạch riêng viết ngay trước khi làm, kiểm thử viết trước phần mềm. Không commit và không push; chủ dự án tự làm.
