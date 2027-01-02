> **Ngừng dùng từ 30/12/2026.** Gói, giá và phí khởi tạo trong tài liệu này là phương án cũ. Không gửi cho khách. Phương án hiện tại: [BRD](../BA/01-BRD.md).

# Kịch Bản Demo 15 Phút & Xử Lý Phản Đối (Bán Cho Studio / Tiệm In)

## Chuẩn bị trước cuộc gặp (5 phút)
1. Mở `/admin/settings` trên instance demo → đổi **Tên studio** và **Màu thương hiệu** khớp logo của khách hàng tiềm năng sắp gặp.
2. Chuẩn bị sẵn điện thoại mở sẵn 3 tab:
   - Tab 1: Trang chủ đại lý `/` (đã mang tên studio của họ)
   - Tab 2: Thiệp cưới mẫu `/thiep/minh-huong` (có countdown + nhạc nền + ảnh đẹp)
   - Tab 3: Panel quản trị `/admin`

---

## Kịch bản Demo 15 phút

### Phút 0–3: Mở đầu bằng website mang tên họ
- Đưa điện thoại cho chủ studio xem: *"Em dựng thử trước website thiệp cưới mang tên studio anh/chị rồi đây ạ."*
- Lướt qua 5 trang: Trang chủ → `/mau-thiep` (12 phong cách) → `/cap-doi` → `/bang-gia` → `/lien-he`.
- Nhấn mạnh: khách vào xem mẫu xong để lại số điện thoại → đổ thẳng vào admin, không bị rò khách sang nền tảng khác.

### Phút 3–8: Trải nghiệm thiệp trên điện thoại (điểm chốt cảm xúc)
- Mở `/thiep/minh-huong?g=...` (link mời cá nhân hóa): chỉ rõ dòng **"Kính gửi Bác Hùng"**, bộ **đếm ngược ngày cưới**, nút bật **nhạc nền**, album ảnh WebP tải siêu nhanh, và form **RSVP + Lời chúc**.
- Thử gửi 1 xác nhận tham dự ngay trước mặt họ → chuyển sang `/admin/invitations/[id]/rsvp` thấy thống kê nhảy ngay lập tức.

### Phút 8–12: Quy trình vận hành cực nhàn cho nhân viên studio
- Vào `/admin/invitations/[id]`: cho thấy chỉ cần điền form + kéo thả upload ảnh (tự nén WebP, tự tạo ảnh chia sẻ Zalo/Facebook `1200×630`).
- Bấm **"Tạo link xem thử"** → mở link như cặp đôi: *"Trước khi gửi khách, anh/chị gửi link này để cặp đôi soát tên, ngày giờ, địa chỉ. Họ chỉ xem, còn sửa và xuất bản vẫn do studio mình nắm."*

### Phút 12–15: Bài toán hoàn vốn & Chốt Pilot
- Chốt bằng con số: *"Mỗi tháng studio mình làm 10 cặp đôi, bán kèm thiệp online 250k là thêm 2,5 triệu/tháng — chưa tới 3 tháng là thu hồi toàn bộ phí setup gói Base 6,9 triệu. Tháng này em còn 2 suất Pilot giảm 40% còn 4,14 triệu để lấy case study, mình chốt luôn để chiều nay có web chạy nhé?"*

---

## Xử lý 3 phản đối phổ biến nhất

1. **"Anh quen dùng WordPress rồi, làm web thường có 2–3 triệu thôi."**
   → *"Web WordPress chỉ giới thiệu dịch vụ, muốn làm thiệp cho từng cặp đôi lại phải tự nhân bản trang, hay lỗi mobile và dễ bị hack plugin. Bên em đóng gói sẵn 3 màn hình quản trị siêu gọn, nhân viên mới học 15 phút là làm thiệp giao khách được ngay, không bao giờ phải lo bảo mật hay update."*
2. **"Sao phải đóng phí duy trì 2,4 triệu mỗi năm, anh muốn mua đứt sở hữu mãi?"**
   → *"Dữ liệu khách hàng và ảnh là anh sở hữu vĩnh viễn, xuất ra bất cứ lúc nào. 2,4 triệu/năm (tức 200k/tháng) chỉ là tiền thuê máy chủ riêng tốc độ cao, chứng chỉ SSL, backup hằng đêm và hỗ trợ kỹ thuật — rẻ hơn tự thuê hosting + IT bảo trì rất nhiều."*
3. **"Studio nhỏ, khách hỏi thiệp online chưa nhiều."**
   → *"Chính vì chưa nhiều nên mình mới nên đi gói Base suất Pilot 4,14 triệu — chỉ cần tặng kèm gói chụp ảnh cưới cao cấp để tăng giá trị chốt đơn, hoặc bán lẻ 15–17 bộ là hòa vốn hoàn toàn."*
