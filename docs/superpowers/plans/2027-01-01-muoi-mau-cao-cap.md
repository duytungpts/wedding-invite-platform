# Mười mẫu cao cấp: khảo sát, thiết kế, kế hoạch

Yêu cầu gốc: bản mô tả mười mẫu ngày 01/01/2027. Tài liệu này ghi kết quả khảo sát, quyết định và tiến độ. Chưa commit.

## 1. Khảo sát

| Yêu cầu nhắc tới | Thực tế trong dự án | Cách làm |
|---|---|---|
| Theme, Section, Layout registry | Chưa có. Mỗi mẫu là một component React, khai báo trong `core/src/card/templates.ts` | Thêm vào hồ sơ mẫu: bảng màu, thứ tự phần, biến thể từng phần. Một bộ dựng chung cho cả mười mẫu |
| Animation engine | `templates/src/kit/motion.ts`: hiện khi cuộn, trôi ảnh, vạch chạy theo cuộn | Dùng lại |
| Visual editor | Màn hình soạn có mẫu, màu, ảnh, lễ, lời mời, nhạc, lưu tự động, xem trước điện thoại | Thêm khối dùng chung: thứ tự phần, ẩn hiện, kiểu trình bày, font, chuyển động, trang trí, chuyện tình, xem trước màn hình rộng |
| Hoàn tác | Chưa có | Thêm ở bộ giữ bản nháp |
| Chuyện tình yêu | Chưa có dữ liệu | Thêm trường `story`, tối đa 6 mốc, không bắt buộc |
| Marketplace | Danh mục ở dịch vụ trung tâm, trang Mẫu thiệp của studio | Thêm 10 dòng ở trạng thái nháp, kèm ảnh chụp thật của mẫu |
| Bố cục máy tính | Thiệp cũ luôn rộng 430 px | Mười mẫu mới dùng hết chiều ngang, sáu mẫu cũ và Nhung đen giữ nguyên, từ 02/01/2027 có nền ảnh bìa mờ ở hai bên |

Giữ nguyên: bản đã xuất bản, số tài khoản chỉ tải khi khách bấm, không ghi tên gói cho cặp đôi, ảnh không bị cắt mặt, nội dung thiếu thì phần đó tự ẩn.

Mọi trường mới trong nội dung thiệp đều không bắt buộc, nên thiệp đã lưu vẫn đọc được.

## 2. Quyết định

1. **Một bộ dựng, mười hồ sơ.** `templates/src/collection/` có mỗi phần một tệp với các biến thể. Mỗi mẫu có một tệp CSS và bộ hình trang trí SVG tự vẽ.
2. **Màu chữ.** Nhiều màu Primary trong yêu cầu quá nhạt để làm chữ (ví dụ #C4A575 trên #FAF7F2). Các màu đó chỉ dùng cho hình trang trí và nét kẻ; chữ dùng màu Text hoặc Secondary đủ tương phản.
3. **Font.** Dùng bảy bộ chữ có sẵn trong dự án. Thêm bộ mới cần chủ dự án đồng ý tải.
4. **Hỷ Sự** mở phong bì tự động, không bắt khách bấm.
5. **Xác nhận tham dự** nằm thẳng trong thiệp, không phải hộp thoại. Mừng cưới vẫn là hộp thoại để bảo vệ số tài khoản.
6. **Gói** (chủ dự án duyệt ngày 02/01/2027): Pro năm mẫu, Ultra năm mẫu. Đều để nháp cho tới khi mở bán ở site chính.

## 3. Ma trận khác biệt

| Mẫu | Mở đầu | Chữ | Ảnh | Album | Trang trí | Chuyển động | Xác nhận | Kết | Máy tính |
|---|---|---|---|---|---|---|---|---|---|
| Eternal Champagne | Ảnh trong khung viền đôi, chữ lồng ở trên | Noto Serif Display, căn giữa | Viền vàng lệch | Lưới đối xứng | Nét vàng, chữ lồng | Nét kẻ mở từ giữa | Thẻ viền đôi | Chữ lồng lớn | Cân đối, hai ảnh hai bên lời mời |
| Seoul in Love | Ảnh dọc lệch phải, chữ tay đè mép | Josefin Sans mảnh, Ephesis | Ảnh trần, lề rộng | Xếp lệch so le | Chữ viết tay | Hiện nhẹ, ảnh thu dần | Ô bo mềm | Lời viết tay | Ảnh và chữ hai cột so le |
| The Wedding Editorial | Bìa tạp chí, tên tràn mép | Noto Serif Display cực lớn | Chồng lên nhau | Lưới 12 cột lệch | Số phần cỡ lớn | Che rồi lộ ảnh | Dòng kẻ trần | Trang bìa sau | Lưới 12 cột |
| Hỷ Sự | Phong bì đỏ mở, Song Hỷ | Yeseva One | Vòm viền vàng | Hàng đối xứng | Mây, sen, Song Hỷ | Phong bì, mây trôi | Khung đỏ vàng | Song Hỷ trên nền đỏ | Hai họ hai bên trục |
| Secret Garden | Ảnh trong vòm lá | Fraunces | Vòm, bo tự nhiên | Xếp so le nhiều cột | Cành lá vẽ nét | Lá đung đưa, nét tự vẽ | Khung lá | Vòng lá | Vòm lớn giữa hai cành |
| La Vie en Rose | Vòng hoa màu nước, tên cong | Imperial Script | Khung bầu dục | Bầu dục xen kẽ | Hoa màu nước | Cánh hoa rơi | Nền hồng, hoa góc | Bó hoa | Vòng hoa rộng, chữ hai bên |
| Our Little Film | Tựa phim trên ảnh kín màn hình | Josefin Sans giãn chữ | Tỉ lệ 2.39:1, tối | Dải phim | Dải đen, mã thời gian | Phóng chậm, mờ dần | Nền tối, dòng kẻ | Danh sách cuối phim | Ảnh tràn ngang |
| Love Gazette | Trang nhất báo | Fraunces đậm, cột báo | Chấm in, ảnh lấy liền | Ảnh lấy liền xoay nhẹ | Con dấu, đường kẻ báo | Dấu đóng xuống, ảnh xoay vào | Bưu thiếp | Dòng rao cuối báo | Báo nhiều cột |
| Mediterranean Summer | Cửa vòm, mặt trời | Yeseva One, Josefin Sans | Vòm kiến trúc | Vòm lệch cỡ | Gạch hoa, mặt trời, ô-liu | Vòm mở từ dưới | Nền đất nung | Hoàng hôn | Hàng vòm |
| The White Symphony | Chữ khổng lồ, ảnh trắng đen bên dưới | Be Vietnam Pro mảnh, rất lớn | Trắng đen | Lưới kiến trúc | Chỉ một nét kẻ | Nét chạy, chữ trượt lên | Chỉ đường kẻ | Hai tên hai góc | Lưới 12 cột, khoảng trắng |

Thứ tự phần mặc định của từng mẫu nằm trong `core/src/card/templates.ts`.

## 4. Các bước

- [x] A. Dữ liệu: `story`, `layout`, `look`, hồ sơ mẫu có bảng màu và phần; kiểm thử.
- [x] B. Bộ dựng chung và các biến thể.
- [x] C. Mười mẫu: CSS, hình trang trí; xem ảnh chụp 390 và 1440 px từng mẫu.
- [x] D. Màn hình soạn.
- [x] E. Danh mục trung tâm, ảnh giới thiệu, trang mẫu.
- [x] F. Kiểm tám cỡ màn hình, nội dung khó, tốc độ, khả năng tiếp cận; báo cáo và chấm điểm.

## 5. Kết quả kiểm tra

Ảnh tổng hợp: [điện thoại](../../UI-UX/assets/muoi-mau-dien-thoai.jpg), [máy tính](../../UI-UX/assets/muoi-mau-may-tinh.jpg). Ảnh dài từng mẫu: `apps/web/public/templates/<mẫu>-dai.webp`.

| Kiểm tra | Kết quả |
|---|---|
| Kiểm thử đơn vị | 406/406 |
| Kiểm thử cơ sở dữ liệu | 34/34 |
| Kiểm thử toàn hệ thống trên trình duyệt | 77/77 |
| Kiểm kiểu, lint | Sạch |
| Tràn hoặc cắt chữ, tên dài, lời mời dài, ba lễ, ba mốc chuyện | Không có, cả mười mẫu ở 320, 375, 390, 430, 768, 1024, 1440, 1920 px |
| Chiều cao thiệp đổi khi cuộn | Không đổi, cả mười mẫu |

### Tốc độ

Đo bằng Chromium trên máy phát triển, màn hình 390 px, bộ xử lý chậm 4 lần, mạng 1,6 Mbps trễ 150 ms, không dùng bộ nhớ đệm, mỗi mẫu một lượt.

| Chỉ số | Đo được | Mục tiêu |
|---|---|---|
| LCP | 1,0 – 1,3 giây | ≤ 2,5 giây |
| CLS, tính cả khi cuộn hết thiệp | 0,001 – 0,040 | ≤ 0,1 |
| Thời gian luồng chính bị chặn lúc tải | 249 – 299 ms | Không đặt |
| Dung lượng lúc mở, sau khi cuộn hết | 299 – 466 KB, 543 – 930 KB | Không đặt |

Chưa đo: INP, điểm Lighthouse (máy không có sẵn công cụ), điện thoại thật, máy chủ thật.

### Khả năng tiếp cận

- Kiểm tự động trên nội dung mẫu: chữ trên nền đặc đạt 4,5:1, chữ lớn đạt 3:1; mỗi trang một tiêu đề chính, không nhảy cấp; ảnh đều có thuộc tính mô tả; không trùng mã định danh.
- Chữ nằm trên ảnh hoặc nền chuyển màu (mở đầu của Our Little Film, Secret Garden, Mediterranean Summer) chỉ xem bằng mắt.
- Khi đại lý tự chọn màu, độ tương phản của mười mẫu này chưa được kiểm riêng.
- Người bật giảm chuyển động thấy đủ nội dung ngay. Chưa thử với trình đọc màn hình, chưa chạy axe.

### Lỗi tìm ra và đã sửa

- Tên lớp `in` dùng cho cả khung nội dung và dấu "đã cuộn tới", làm phần lời mời của Secret Garden phình gấp đôi khi cuộn.
- Hiệu ứng `len` trùng tên giữa Xếp lớp và phong bì Hỷ Sự, làm phong bì mở sai. Có bài kiểm thử chặn trùng tên.
- Tên dài che mặt ở Our Little Film, tràn màn hình đầu ở Love Gazette trên máy tính.
- Love Gazette nhảy bố cục lúc tải (0,214, nay 0,001).
- Chữ phụ ở Seoul in Love và La Vie en Rose dưới 4,5:1.

## 6. Chấm điểm

Tự chấm theo thang của yêu cầu, dựa trên ảnh chụp đã xem và số đo ở mục 5. Đây là đánh giá của người làm, chưa phải ý kiến khách. Tốc độ và tiếp cận bị trừ điểm vì còn phần chưa đo. Lượt chấm đầu Eternal Champagne được 88,5 và La Vie en Rose 89,5 nên đã sửa: thêm quạt nan vàng, khung lệch, ngày cỡ lớn; đổi chữ bay cỡ nhỏ sang chữ có chân.

| Mẫu | Thẩm mỹ 20 | Độc đáo 15 | Chữ 10 | Bố cục 10 | Ảnh 10 | Điện thoại 10 | Nhất quán 5 | Chuyển động 5 | Tốc độ 5 | Tiếp cận 5 | Trang soạn 5 | Tổng |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Eternal Champagne | 18 | 12,5 | 9,5 | 9 | 9 | 9,5 | 5 | 4 | 4 | 4,5 | 5 | **90** |
| Seoul in Love | 18 | 13 | 9 | 9 | 9 | 9,5 | 5 | 4 | 4 | 4,5 | 5 | **90** |
| The Wedding Editorial | 19 | 13,5 | 10 | 9,5 | 9 | 9,5 | 5 | 4,5 | 4 | 4,5 | 5 | **93,5** |
| Hỷ Sự | 19 | 13,5 | 9 | 9 | 9,5 | 9,5 | 5 | 5 | 4 | 4,5 | 5 | **93** |
| Secret Garden | 18,5 | 13,5 | 9 | 9 | 9,5 | 9,5 | 5 | 4,5 | 4 | 4,5 | 5 | **92** |
| La Vie en Rose | 18 | 13,5 | 9 | 9 | 9 | 9 | 5 | 4,5 | 4 | 4,5 | 5 | **90,5** |
| Our Little Film | 18,5 | 14 | 9 | 9 | 8,5 | 9 | 5 | 4,5 | 4 | 4 | 5 | **90,5** |
| Love Gazette | 18,5 | 14,5 | 9,5 | 9 | 9 | 9,5 | 5 | 4,5 | 4 | 4,5 | 5 | **93** |
| Mediterranean Summer | 18,5 | 14 | 9 | 9 | 9,5 | 9,5 | 5 | 4,5 | 4 | 4,5 | 5 | **92,5** |
| The White Symphony | 18 | 14 | 9,5 | 9,5 | 9 | 9,5 | 5 | 4 | 4 | 4,5 | 5 | **92** |

## 7. Thêm hoặc sửa một mẫu

- Hồ sơ mẫu (màu, font, thứ tự và kiểu từng phần): `packages/core/src/card/collection.ts`. Danh sách kiểu: `sections.ts` cùng thư mục.
- Bộ dựng: `packages/templates/src/collection/collection.tsx`. Hình tự vẽ và tiêu đề: `art.tsx`. Mỹ thuật từng mẫu: `looks-light.css`, `looks-strong.css`.
- Trang soạn: `apps/web/src/components/admin/editor/layout.tsx`. Danh mục: `apps/license-worker/migrations/0004_muoi_mau_cao_cap.sql`.
- Đổi thiết kế thì chạy lại `e2e/chup-mau.mjs`.

Hình trang trí đều là SVG vẽ trong dự án; font đã có giấy phép OFL trong `apps/web/public/fonts`.

## 8. Giới hạn còn lại

- Từ 02/01/2027 mỗi mẫu có bộ ảnh riêng, xem `docs/UI-UX/09-Anh-nhan-vat.md`. Điểm ở mục 6 chấm với ảnh cũ.
- Tiêu đề các phần cố định theo mẫu, đại lý chưa đổi được.
- Xem trước cỡ máy tính mở ở trang riêng qua nút Xem trước, không nằm cạnh ô soạn.
- Hoàn tác giữ 50 bước, mất khi tải lại trang.
- Mười mẫu này chưa có nút Lưu vào lịch.
- Mười mẫu đã duyệt nhưng còn ở trạng thái nháp, chờ mở bán ở site chính.
