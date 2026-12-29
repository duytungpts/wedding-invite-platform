# Nghiên cứu thị trường — thiệp cưới điện tử (2026-12-29)

Nghiên cứu OSINT thụ động (chỉ đọc trang công khai + REST API công khai + tìm kiếm web), không có bất kỳ probe bảo mật nào.

## 1. prowedding.vn — vendor B2B mô hình "nhân bản WordPress"

- Vai trò: bán **website cho studio cưới** (B2B) + **app thiệp điện tử tích hợp sẵn**
- Công nghệ: WordPress 6.8.8, theme riêng `prowedding` v1.2.92, nội dung render bằng JS (REST API trả `content.rendered` gần trống, ACF trống → dữ liệu nằm client-side)
- Trang public (wp-json): chỉ 4 trang — `trang-chu`, `trang-mau`, `demo`, `mau-thiep-cuoi-dien-tu`
- Tính năng quảng bá cho studio: form đặt lịch/tư vấn, album ảnh, danh sách dịch vụ + bảng giá, blog SEO, dashboard quản lý, tuỳ chỉnh màu thương hiệu, SEO chuyên nghiệp, **tích hợp ứng dụng Thiệp Điện Tử**
- Marketing: "GIẢM 20% CHO TẤT CẢ KHÁCH HÀNG ĐĂNG KÝ TRƯỚC 20/10" → đón mùa cưới bằng pre-order; giá không công khai chi tiết
- **Manh mối kiến trúc quan trọng:** URL wp-login `prowedding.vn/thiepmoidientu2/wp-login.php` → có một cài WordPress thứ hai trong thư mục con `/thiepmoidientu2/` = bản staging/nhân bản sản phẩm thiệp điện tử rồi deploy ra domain riêng cho từng đại lý

## 2. thiepmoidientu.com — bản triển khai đại lý đang chạy thật

- Chủ: "Thiệp Cưới Hoàng Kim" — 38 Võ Nguyên Giáp, Tân Mỹ, TP Bắc Giang · 0976772345
- Chân dung khách hàng của prowedding: **tiệm in thiệp truyền thống mở rộng sang thiệp điện tử**
- WordPress 6.9.4, theme `wedding-studio`; cấu trúc slug gần giống hệt prowedding (`/trang-mau/`, `/mau-thiep-cuoi-dien-tu/`) → cùng một dòng sản phẩm được nhân bản
- Gallery ~100+ cặp đôi thật từ 4/2025 → 3/2026 ≈ **7–10 cặp/tháng cho một đại lý tỉnh**
- Tính năng thiệp: đếm ngược, Maps, album, câu chuyện + timeline, gửi lời chúc + quà, **RSVP xác nhận khách**, đa mẫu (cổ điển, Korea, cổ trang, luxury...)

## 3. cinelove.me — SaaS B2C freemium (đối thủ công nghệ nhất)

- Công nghệ: **Next.js** (chunks `/_next/static`, deploy Vercel `dpl_`), asset CDN riêng `assets.cinelove.me`, font riêng SN Pro
- Mô hình: **B2C freemium** — "tạo thiệp miễn phí 5 phút", nâng gói Basic/Premium **từ 199.000đ**
- Kho **188 mẫu thiệp**, cập nhật thường xuyên; **editor kéo-thả** không ràng buộc mẫu
- Tính năng: cá nhân hoá tên từng khách mời; RSVP (số người đi cùng, tổng đến/không đến để **chốt số bàn**); lời chúc + bình luận + quà ngay trên thiệp; **biết từng khách đã mở thiệp (gói Premium)**; nhạc nền thư viện hoặc upload; QR chuyển khoản; khách mời chọn quà ảo có animation → **quy đổi tiền thật, rút về tài khoản ngân hàng** (cần xử lý dòng tiền trung gian)
- Hiện số liệu công khai ("số liệu cập nhật 10/2026"), showcase khách tại `/thiep-cuoi/khach-hang`
- Marketing: Instagram `@cinelove.me`, Facebook video "làm thiệp 5 phút bằng 1 chiếc điện thoại", được đưa trên unikorn.vn

## 4. Giá thị trường thiệp điện tử B2C (per couple)

| Nhà cung cấp | Gói | Giá bán | Giá gốc |
|---|---|---|---|
| aWedding | Một nhà / Hai nhà 1 link / Hai nhà 2 link | 149k / 199k / 249k | 299k / 399k / 499k |
| aWedding | VIP thiết kế riêng | 686k | — |
| MeWedding | Basic (6 tháng, 20 ảnh) | 168k | 298k |
| MeWedding | Pro (2 năm, RSVP, video, photobook) | 295k | 450k |
| MeWedding | VIP (trọn đời, domain riêng, không logo) | 450k | 990k |
| WeddingCard | chuẩn | 99k–149k | giao trong 24h |

Phụ phí phổ biến (margin thật): thiệp hỏa tốc 50–100k; song ngữ 100k/ngôn ngữ; tách link hai nhà 50–286k; sửa sau quota miễn phí 15k/lần; đổi mẫu 50k; mua lẻ tính năng 30–150k; custom design 450k–2tr.

## 5. Benchmark giá website B2B (VN)

- Template: 1,5–3 triệu (ItGroup); website cưới hỏi từ ~3,5 triệu (Phuct Digital)
- Chuyên nghiệp: 3,5–7 triệu; trọn gói từ 2,9 triệu có hợp đồng (SiteUp); 4,99 triệu (123Website)
- Thiết kế riêng: 15–25 triệu (Mona Media)
- Subscription: từ 499k/tháng (Sapo)

## 6. Kết luận then chốt

1. prowedding = **B2B nhân bản WP thủ công** (N bản cài, update/bảo mật rải rác, không dashboard tập trung); CineLove = **SaaS một codebase B2C tự phục vụ**; chưa ai kết hợp **SaaS chuẩn + tầng đại lý white-label** → khoảng trống thị trường mục tiêu.
2. Sản phẩm cốt lõi (web thiệp) là web app nhỏ, chi phí biên ≈ 0; khó khăn nằm ở **kênh bán** chứ không phải công nghệ.
3. Đơn vị kinh tế tham chiếu: đại lý tỉnh ~10 cặp/tháng × 200k ≈ 2tr/tháng doanh thu thiệp — đủ thuyết phục khi chào bán.
4. MVP nên: QR chuyển khoản trực tiếp (bỏ ví quà tặng ảo của CineLove — rủi ro pháp lý/dòng tiền), giữ RSVP + thống kê làm tính năng thu phí.

## Sources

- https://prowedding.vn/ · https://prowedding.vn/demo/ · wp-json wp/v2/pages (id 6, 517, 692, 2)
- https://thiepmoidientu.com/ · wp-json wp/v2/pages
- https://cinelove.me/ · https://cinelove.me/thiep-cuoi/khach-hang · https://cinelove.me/template/thiep-cuoi-2
- https://awedding.vn/bang-gia · https://www.mewedding.vn/bang-gia · https://weddingcard.io.vn/bang-gia
- https://itgroup.vn/bao-gia-thiet-ke-web-to-chuc-su-kien-event · https://phuctdigital.com/dich-vu-thiet-ke-trang-web-dich-vu-cuoi-hoi
- https://www.sapo.vn/blog/chi-phi-thiet-ke-website · https://mona.media/bang-gia-thiet-ke-website · https://siteup.vn · https://123website.com.vn/bang-phi-thiet-ke-website
- https://unikorn.vn/p/cinelove · https://www.instagram.com/cinelove.me
