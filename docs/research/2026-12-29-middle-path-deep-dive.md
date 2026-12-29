# Đào sâu đường giữa — bạn host, đại lý tự quản nội dung (2026-12-29)

Trạng thái: đang đào sâu để ra quyết định. Chưa chốt, chưa có design doc.

Tóm tắt phương án: mỗi đại lý một instance riêng (DB + app + domain riêng) trên hạ tầng của bạn, cấp phát tự động bằng 1 lệnh; đại lý tự quản 100% nội dung và khách. Thu tiền: setup một lần + duy trì năm. Dùng chung engine với A1 (schema có `agency_id` từ đầu) để chuyển multi-tenant sau này là việc cơ học.

## A. Giá cụ thể & kinh tế đơn vị (ước tính)

### Bảng giá niêm yết

| Khoản | Base | Pro |
|---|---|---|
| Setup một lần | 6,9 triệu | 12,9 triệu |
| Duy trì năm (trả trước) | 2,4 triệu | 2,4 triệu + ưu tiên hỗ trợ |
| Include | 12 mẫu có sẵn, logo/màu riêng, domain riêng, panel đại lý, training 1 buổi | Base + 2 mẫu thiết kế riêng (độc quyền), email domain, SLA 8h |

Thêm trên: pack mẫu premium +1,5tr · mẫu riêng +3tr · đào tạo thêm 500k/buổi · khôi phục data ngoài lịch +500k.

Đối chiếu thị trường: website cưới template 1,5–3tr, chuyên nghiệp 3,5–7tr, thiết kế riêng 7–25tr → Base 6,9tr = đỉnh phân khúc template, hợp lý vì kèm app thiệp. Pilot: −40% cho 2 đại lý đầu đổi case study + testimonial.

### Chi phí thực mỗi đại lý

- Hạ tầng (container 512MB + DB + backup + SSL): ~120–200k/tháng ở ≤20 đại lý → 1,4–2,4tr/năm; ở 40 đại lý rơi về ~1–1,5tr/năm
- Bàn giao: ~nửa ngày công (Base); duy trì sau đó ~0 ngày thường

→ Duy trì 2,4tr ≈ hòa vốn hạ tầng ở quy mô nhỏ; margin thật ở phí setup + mật độ scale. Cấu trúc: setup nuôi năm đầu, duy trì nuôi hạ tầng, scale nuôi lãi.

### Doanh thu theo quy mô

| Số đại lý | Năm 1 (setup) | Từ năm 2 (duy trì) |
|---|---|---|
| 5 (pilot) | ~35–45tr | ~10tr |
| 10 | ~75–95tr | ~20–24tr |
| 20 | ~160–190tr | ~45tr |
| 40 | +mới ~100tr | ~90tr |

Break-even hạ tầng: ~3 đại lý duy trì = 1 VPS.

## B. Quy trình provision

```powershell
npm run provision -- --agency hoangkim --domain hoangkimthiep.vn --plan pro
```
Bước tự động (<1 phút): db:create → app:deploy (container tag cố định) → dns:ssl (CNAME + cert tự cấp) → seed:content (12 mẫu + trang bán) → license:issue (mã + hạn 12 tháng) → invite:admin (link mật khẩu qua Zalo/email) → monitor:enroll (health 1 phút, backup 03:00).

Phần tay duy nhất: 2–4 giờ branding + 1 buổi đào tạo 30 phút. Đại lý chạy bán được trong ngày ký.

Hướng ngược: hết hạn → read-only 30 ngày → archive + dump data → tắt container. Khôi phục từ archive = 1 lệnh.

## C. Hợp đồng & điều khoản

1. Phạm vi: instance + mẫu theo gói + training 1 buổi + tài liệu; KHÔNG gồm nhập liệu hằng ngày
2. Thanh toán: 50% ký / 50% bàn giao; duy trì năm trả trước
3. Thời hạn: 12 tháng; nhắc trước 30 ngày; trễ → read-only 30 ngày (thiệp đã gửi vẫn mở tới hết ngày cưới); archive + giữ data 12 tháng
4. Dữ liệu: thuộc đại lý, xuất bất cứ lúc nào (CSV/JSON + ảnh)
5. IP mẫu: dùng trong instance, không copy ra ngoài; mẫu riêng (Pro) đại lý sở hữu + độc quyền
6. SLA: lỗi nền tảng fix 24h làm việc (Pro 8h); câu hỏi nội dung 48h qua ticket; không hứa uptime %, ghi "backup hằng đêm, khôi phục trong 24h"
7. Nội dung thiệp: đại lý chịu trách nhiệm

## D. Quy trình bán

- Target: tiệm in + studio nhỏ tỉnh (kiểu Thiệp Hoàng Kim, ~7–10 cặp/tháng). Pitch: "10 cặp/tháng × 250k = 2,5tr/tháng doanh thu mới — hòa vốn sau 3 tháng"
- Demo 15 phút: clone demo agency mang branding chính họ trước cuộc gặp, mở trên điện thoại
- 3 phản đối: "WP quen rồi" (admin 3 màn hình, không lo hack/update) · "sở hữu mãi" (sở hữu DATA mãi; duy trì = hosting + backup + update) · "khách ít" (Base + pilot −40%)
- Kênh: đi tỉnh lẻ trực tiếp, thợ chụp cưới giới thiệu, group FB studio, TikTok case study

## So với A1 (để nhớ khi chốt)

| | Đường giữa | A1 |
|---|---|---|
| Triển khai | per-agency instance | shared multi-tenant (`agency_id`) |
| Thu tiền | setup một lần + duy trì năm | subscription/credit tháng |
| Năm đầu 20 ĐL | ~160–190tr (cash sớm, dễ chốt) | ~chậm hơn, khó chốt hơn nhưng lặp cao (~360tr/năm nếu giữ) |
| Dữ liệu tập trung | ❌ (trừ phone-home) | ✅ |

Khuyến nghị hiện tại: đường giữa làm bước đệm doanh thu năm đầu, engine chung để mở A1 sau. Chưa chốt — chờ quyết định.
