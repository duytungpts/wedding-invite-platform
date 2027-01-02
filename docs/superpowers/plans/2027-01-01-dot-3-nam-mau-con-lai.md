# Đợt 3: năm mẫu còn lại

- Ngày: 01/01/2027. Phạm vi mục 4 của [phạm vi bản đầu](../../PHAM-VI-BAN-DAU.md).
- Dựa trên [sáu mẫu đã duyệt](../../UI-UX/13-Sau-mau-chay-thu.md) và bản mẫu trong `docs/UI-UX/ban-mau/`. Giữ đúng bố cục, màu, chữ và chuyển động đã duyệt.
- **Xong khi:** mở tốt trên điện thoại thật. Phần điện thoại thật chủ dự án kiểm; máy kiểm phần còn lại.

## Quy tắc chung

- Ảnh cưới kiểu nào cũng dùng được. Không đặt chữ lên ảnh.
- Mẫu chỉ nhận `CardView`, không đọc thẳng nội dung nháp.
- Không có JavaScript, hoặc khách tắt chuyển động, vẫn đọc được đủ nội dung.
- Không tràn ngang ở 320, 390 và 1280 px.
- Kiểm thử viết trước. Không commit, không push.

## Các phần

| # | Phần | Tệp | Kiểm bằng |
|---|---|---|---|
| 1 | Bốn bộ chữ tự phục vụ kèm giấy phép | `apps/web/public/fonts/`, `kit/fonts.css` | Tệp nào khai báo cũng có thật |
| 2 | Danh mục 6 mẫu: số ảnh, khuôn, nhạc | `core/src/card/templates.ts` | Kiểm thử danh mục |
| 3 | Chuyển động mới: cảnh giữ lại (`hold`), cảnh đi qua (`pass`), lớp chồng, lời mời sáng dần, dải ảnh ngang | `kit/scroll.ts` (phép tính), `kit/motion.ts` (gắn vào trang) | Kiểm thử phép tính |
| 4 | Thư son, Xếp lớp, Song hành, Chạm | `thu-son/`, `xep-lop/`, `song-hanh/`, `cham/` | Dựng thử mỗi mẫu với 9 kiểu nội dung |
| 5 | Một nét, nét vẽ dựng theo vị trí thật của từng phần | `mot-net/` (`route.ts` là phép tính) | Nét liền, không ngược lên quá xa, kết thúc ở ngôi nhà |
| 6 | Bấm một ảnh ở trang soạn thì xem trước cuộn đúng tới ảnh đó, kể cả lớp chồng và dải ngang | `kit/show-photo.ts` | Trình duyệt |
| 7 | Ảnh đại diện mẫu, trang xem mẫu, thiệp khách | `public/templates/`, `e2e/xem-mau.spec.ts` | Trình duyệt ở 320, 390, 1280 px |

Chín kiểu nội dung: đủ thông tin; tên rất dài; không ảnh; chỉ ảnh bìa; không ảnh cô dâu chú rể; thiếu ngày cưới; lời mời dài; nhiều ảnh quá mức; nhiều lễ và nhiều lời chúc.

## Khác với bản mẫu

| Điểm | Làm thế nào | Lý do |
|---|---|---|
| Khung của Một nét | Co giãn theo màn hình, không phóng to thu nhỏ cả trang | Chữ giữ nguyên 16 px ở màn hình nhỏ, không có JavaScript vẫn vừa khung |
| Dòng "Còn … ngày" | Có ở cả 6 mẫu | Công tắc đếm ngược đã có ở trang soạn |
| Nút "Nhờ studio làm thiệp cho tôi" | Để đợt 4 | Thuộc phần khách hỏi |
| Mở bán mẫu | Vẫn là nháp cho đến khi bạn mở bán ở site chính | Mở bán là quyết định của bạn |

## Điểm dễ sai cần kiểm

1. Tên rất dài ở màn hình 320 px: xuống dòng, không bị cắt.
2. Nội dung cao hơn màn hình ở cảnh giữ lại: thả cảnh ra, khách đọc được hết.
3. Lời chúc rất dài ở Xếp lớp: đọc hết rồi lớp sau mới che.
4. Cuộn thẳng xuống cuối: không còn phần nào bị ẩn.
5. Thiệp không có ngày cưới hoặc không có ảnh: không vỡ, nét vẽ vẫn liền.

## Kết quả

- Cả sáu mẫu chạy trong phần mềm, dùng được cho thiệp mẫu, xem trước, link xem thử và thiệp khách.
- Kiểm thử đạt: 238 bài đơn vị, 27 bài với PostgreSQL, 38 bài trên trình duyệt.
- Mỗi mẫu đã thử với tên 31 chữ cái, lời mời và lời chúc dài, 3 lễ, 21 ảnh album ở 320, 390 và 1280 px: không tràn, không mất chữ.
- Giả lập máy chậm 4 lần trên máy tính: cuộn đều 60 hình một giây ở cả sáu mẫu.

Lỗi tìm thấy và đã sửa khi kiểm:

- Thanh "Chọn mẫu này" ở trang thiệp mẫu che phần đáy của Xếp lớp và Chạm.
- Chạm cắt mất tên rất dài ở màn hình 320 px. Nay ảnh bìa nhỏ lại để nhường chỗ.
- Một nét mất vài giây để dựng nét khi có nhiều ảnh. Nay nhanh hơn khoảng 10 lần.

## Chưa kiểm tra

- [ ] **iPhone, Android thật và trình duyệt trong Zalo.** Đây là điều kiện "xong khi" của đợt này, cần chủ dự án.
- [ ] **Ảnh cưới thật**, ảnh HEIC của iPhone.
- [ ] **Mở bán năm mẫu mới** trên dịch vụ trung tâm thật, sau khi chủ dự án xem xong.
