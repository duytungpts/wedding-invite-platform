# Đợt 2: gói, quyền dùng mẫu, tạo site và website đại lý

- Ngày: 01/01/2027. Phạm vi F01–F04.
- Dựa trên [kiến trúc đã duyệt](../../KIEN-TRUC-HE-THONG.md), [thiết kế gói mẫu](../specs/2026-12-30-template-plans-store-design.md), bản mẫu [site chính](../../UI-UX/prototype-site-chinh.html) và [site đại lý](../../UI-UX/prototype-tao-thiep.html).
- **Xong khi:** đổi gói ở site chính, site đại lý đổi mẫu trong 5 phút.

## Các phần

| # | Phần | Kiểm bằng |
|---|---|---|
| 1 | Dịch vụ trung tâm (`apps/license-worker`): đại lý, gói, danh mục mẫu, quyền dùng | Kiểm thử với cơ sở dữ liệu SQLite, cùng loại với D1 |
| 2 | Site đại lý lấy quyền mỗi 5 phút, lưu lại để chạy tiếp khi mất kết nối | Kiểm thử với đồng hồ giả và khởi động lại |
| 3 | Chặn tạo thiệp hoặc đổi sang mẫu ngoài gói, dung lượng theo gói | Kiểm thử đơn vị, gửi thẳng yêu cầu vào máy chủ |
| 4 | Site chính (`apps/ops`): đại lý, đổi gói, gia hạn, khóa, tạo site, danh mục mẫu | Trình duyệt, gồm lúc dịch vụ trung tâm bị ngắt |
| 5 | Quản trị đại lý: Mẫu thiệp, Cài đặt có logo và màu, Website | Trình duyệt |
| 6 | Website đại lý: mẫu ở trang chủ, xem tất cả, trang thiệp mẫu | Trình duyệt ở 320, 390 và 1280 px |
| 7 | Lệnh tạo site nhận mã của đại lý | Kiểm tra lệnh. Chạy thật cần máy chủ |

## Khác với tài liệu thiết kế

| Điểm | Làm thế nào | Lý do |
|---|---|---|
| Bảng `agencies` và `licenses` | Gộp một bảng | Mỗi đại lý có đúng một mã và một gói |
| Mua, tặng, bộ sưu tập, giá bán lẻ | Để đợt 5 | Mức B trong phạm vi |
| Nâng quyền của mẫu | Chỉ khi mẫu còn là nháp | Mẫu ngừng bán vẫn có đại lý đang dùng, nâng quyền sẽ lấy mất mẫu của họ |
| Mẫu chưa có trong phần mềm | Nằm ở trạng thái nháp, mở bán ở site chính khi thiết kế xong | Danh mục không hứa mẫu chưa dùng được |
| Tạo site | Site chính tạo hồ sơ và mã, đưa ra lệnh chạy trên máy chủ, rồi tự kiểm tra site | Site chính không giữ quyền điều khiển máy chủ |
| Màn hình cập nhật phần mềm | Bỏ bản cũ. Cập nhật bằng `site.sh update` | Bản cũ chỉ đổi con số, không cập nhật thật |

## Kết quả

- Đổi gói ở site chính thì site đại lý có mẫu mới ở lần hỏi quyền kế tiếp. Site hỏi 5 phút một lần, bài kiểm tra rút còn 1 giây.
- Kiểm thử đạt: 168 bài đơn vị, 27 bài với PostgreSQL, 23 bài trên trình duyệt.
- Đã xem website, quản trị và site chính ở 320, 390 và 1280 px, không trang nào tràn ngang.

## Chưa kiểm tra

- [ ] **Dịch vụ trung tâm trên Cloudflare.** Mới chạy bằng SQLite trên máy. Cần tài khoản của chủ dự án.
- [ ] **Tạo site trên máy chủ thật** bằng lệnh site chính đưa ra.
- [ ] **Danh sách từ 9 mẫu trở lên** trên website. Từ đợt 3 có sáu mẫu, đã xem đủ sáu trên trình duyệt.
