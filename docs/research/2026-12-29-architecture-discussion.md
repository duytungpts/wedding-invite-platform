# Thảo luận kiến trúc — bản nâng cấp mô hình bán website cho đại lý (2026-12-29)

Trạng thái: **chưa chốt phương án** — đang chờ quyết định kênh bán (A1/A2). Chưa viết design doc, chưa build gì.

## 1. Bối cảnh & lý do nâng cấp

Yêu cầu của chủ kênh: tập trung mảng **bán website cho đại lý** (kiểu prowedding), nâng cấp lên phiên bản tốt hơn — đánh giá tính khả thi.

Phát hiện chính:
- Kiến trúc prowedding hiện tại = **nhân bản thủ công**: mỗi đại lý một bản WordPress riêng (staging `/thiepmoidientu2/` → deploy domain riêng). Hệ quả: 10 đại lý = 10 bản cài phải update/backup/bảo mật riêng, không dashboard tập trung, deploy tay, app thiệp khoá vào từng bản WP.
- Điểm mạnh cần giữ: chi phí nhân bản ≈ 0, đại lý quen WordPress, **mẫu thiệp đẹp là thứ bán hàng**.
- CineLove chứng minh hướng SaaS khả thi trên thị trường VN (Next.js + Vercel + CDN + freemium).
- Khoảng trống: **SaaS chuẩn + tầng đại lý white-label** — chưa ai làm.
- Ưu thế sẵn có của chủ kênh: backend Node.js + pipeline media (FFmpeg/Remotion) + kinh nghiệm dựng Web Studio.

## 2. Ba phương án nền tảng

| | A. Multi-tenant SaaS | B. WordPress thuê hoá | C. Hybrid |
|---|---|---|---|
| Hình thái | 1 codebase Node/React, tenant = đại lý; link thiệp per-couple; custom domain cho đại lý | 1 plugin/theme core + license server + auto-deploy + dashboard tập trung kiểu MainWP | SaaS cho app thiệp + generator site marketing tĩnh cho đại lý |
| Time-to-revenue | 6–10 tuần build MVP | 2–4 tuần | Nặng nhất |
| Hàng rào cạnh tranh | Cao (dashboard + dữ liệu tập trung) | Thấp (chỉ là prowedding làm gọn) | Trung bình |
| Vận hành | Nhẹ (update 1 lần) | N cửa bảo mật, update drift | 2 hệ thống |

**Khuyến nghị: A** — hàng rào nằm ở dashboard + dữ liệu khách tập trung (thứ prowedding không có). B chỉ thắng khi cần tiền trong 1–2 tháng tới.

## 3. Kênh bán — hai phương án (QUYẾT ĐỊNH ĐANG PENDING)

### A1 — Chỉ đại lý (portal white-label thuần)

Một câu: cặp đôi **không bao giờ** tự đăng ký; đại lý là tài khoản duy nhất, tạo thiệp giúp khách, trả tiền nền tảng theo credit/subscription.

Luồng tiền:
```
Cặp đôi ──(200–450k/thiệp)──▶ ĐẠI LÝ (studio/tiệm in)
                                    │
ĐẠI LÝ ──(credit pack / gói tháng)──▶ NỀN TẢNG (bạn)
        vd: gói 50 thiệp ≈ 2tr → ~40k/thiệp; hoặc 1tr/tháng trong quota
```
- Bạn **không đụng tiền cặp đôi** → không ví, không trung gian thanh toán, không rủi ro dòng tiền; QR mừng cưới chuyển khoản thẳng vào tài khoản chủ nhà.
- Dashboard đại lý: thương hiệu riêng (logo/màu/domain), số dư credit, danh sách cặp đôi + trạng thái, **RSVP tổng hợp chốt số bàn**, xuất danh sách khách Excel.
- Cặp đôi nhận: link thiệp + trang sửa nội dung đơn giản (magic link có hạn, không tài khoản).

### A2 — Đại lý + B2C song song

Một câu: cùng engine thiệp, hai mặt tiền — B2C free → 199k/450k kiểu CineLove + portal white-label cho đại lý.

```
Cặp đôi tự vào ──▶ [ B2C: free → Basic 199k → Premium 450k ]
(SEO/TikTok/FB)              │
                             ├── cùng engine thiệp ──┐
ĐẠI LÝ ──────────▶ [ Portal white-label: credit/tháng ] │
                                                        ▼
                                     NỀN TẢNG (thu cả 2 kênh)
```
- Phải xử lý **xung đột kênh**: giá lẻ B2C luôn cao hơn giá credit đại lý, hoặc chỉ mở B2C từ giai đoạn 2.
- Cần content/SEO vài tháng trước khi B2C có khách; support hàng trăm cặp đôi mùa cưới.

### So sánh

| | A1: Chỉ đại lý | A2: Song song |
|---|---|---|
| Time-to-first-revenue | Nhanh — chốt vài studio là doanh thu lặp | Chậm — B2C cần traffic |
| Support | Vài chục hợp đồng đại lý | Hàng trăm cặp đôi mùa cưới |
| Ceiling | Giới hạn số studio | Cao hơn (CineLove chứng minh B2C chạy được) |
| Độ phức tạp | Thấp | Cao (payment, chống lấn kênh) |

**Khuyến nghị: A1 trước** — mở B2C sau khi ≥10 đại lý chạy (engine có sẵn, mở mặt tiền B2C chỉ là thêm frontend + payment).

## 4. Quyết định định hướng kiến trúc tổng thể (bản nháp, chờ design doc)

- Multi-tenant: `Agency` → `Couple` → `Invitation` (template config JSON + media) → `Guest` → sự kiện `RSVP/Wish/View`
- Rendering: thiệp server-rendered mobile-first, templates = React components + JSON schema; media pipeline resize/trim (tận dụng kinh nghiệm FFmpeg)
- Domain: subdomain per agency/couple + custom domain (Cloudflare for SaaS hoặc Caddy on-demand TLS)
- 3 tầng app: admin nền tảng (license/doanh thu) · portal đại lý (cặp đôi, mẫu, RSVP) · trang sửa của cặp đôi (magic link)
- MVP bỏ: ví quà tặng ảo rút tiền thật, custom domain tự serve (để giai đoạn 2), thiệp song ngữ
- MVP giữ: editor từ mẫu + tuỳ biến cơ bản, cá nhân hoá tên khách, RSVP, lời chúc, QR chuyển khoản, thống kê lượt xem/ai mở thiệp (tính năng premium của đại lý)

## 5. Giả định (cần chủ kênh xác nhận/correct khi viết design doc)

- Build solo + AI hỗ trợ, chấp nhận ~6–10 tuần trước khi bán đại lý đầu tiên
- Stack Node/React (khớp kỹ năng hiện có)
- B2C chưa cần ngay từ đầu
