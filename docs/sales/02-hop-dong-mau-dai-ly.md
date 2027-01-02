> **Ngừng dùng từ 30/12/2026.** Gói, giá và phí khởi tạo trong tài liệu này là phương án cũ. Không gửi cho khách. Phương án hiện tại: [BRD](../BA/01-BRD.md).

# Khung Hợp Đồng Cung Cấp Nền Tảng Thiệp Cưới Điện Tử Cho Đại Lý

*(Bản mẫu thương mại dùng cho giai đoạn Pilot — rà soát thông tin pháp nhân trước khi ký chính thức)*

---

## Điều 1. Phạm vi dịch vụ
Bên Cung Cấp (Nền tảng) khởi tạo và vận hành **01 hệ thống độc lập** (website công khai 5 trang + trang quản trị tạo thiệp + cơ sở dữ liệu riêng + lưu trữ ảnh theo hạn mức gói) mang thương hiệu của Bên Sử Dụng (Đại lý), kèm **01 buổi đào tạo bàn giao** và tài liệu hướng dẫn.
- Dịch vụ **không bao gồm** việc nhập liệu nội dung thiệp hằng ngày thay cho Đại lý.

## Điều 2. Phí dịch vụ & Thanh toán
1. **Phí khởi tạo (1 lần):** Thanh toán **50%** ngay khi ký hợp đồng và **50%** khi bàn giao hệ thống chạy trên tên miền.
2. **Phí duy trì hằng năm:** **2.400.000 đ / năm**, thanh toán trả trước cho chu kỳ 12 tháng tiếp theo (đã bao gồm máy chủ, SSL, sao lưu hằng đêm và cập nhật sửa lỗi nền tảng).

## Điều 3. Thời hạn, Gia hạn & Chính sách Quá hạn
1. Thời hạn sử dụng là **12 tháng** kể từ ngày bàn giao. Hệ thống gửi nhắc gia hạn trước **30 ngày**.
2. Trường hợp quá hạn thanh toán duy trì:
   - Hệ thống chuyển sang trạng thái **Read-only (`lapsed`) trong 30 ngày**: trang quản trị tạm khóa tạo/sửa mới và website hiển thị thông báo gia hạn. **Cam kết đặc biệt:** toàn bộ thiệp cưới đã xuất bản vẫn hiển thị bình thường và nhận RSVP cho đến hết ngày cưới của từng cặp đôi.
   - Sau 30 ngày quá hạn không gia hạn: hệ thống đóng băng (**`archived`**), nén toàn bộ cơ sở dữ liệu + ảnh lưu trữ dự phòng trong **12 tháng**. Đại lý có thể gia hạn để khôi phục nguyên trạng bất cứ lúc nào trong thời gian lưu trữ.

## Điều 4. Quyền sở hữu Dữ liệu
Toàn bộ danh sách cặp đôi, lời chúc, xác nhận tham dự (RSVP), danh sách khách liên hệ và hình ảnh tải lên thuộc **quyền sở hữu hoàn toàn của Đại lý**. Đại lý có quyền yêu cầu xuất toàn bộ dữ liệu (JSON/CSV + thư mục ảnh) bất cứ lúc nào.

## Điều 5. Quyền sở hữu Trí tuệ (Mẫu thiệp)
- Các mẫu thiệp có sẵn trong thư viện được cấp quyền sử dụng trong phạm vi hệ thống của Đại lý, không được sao chép mã nguồn ra ngoài nền tảng.
- Đối với mẫu thiết kế riêng thuộc **Gói Pro**, Đại lý giữ quyền sử dụng độc quyền mẫu đó trên nền tảng.

## Điều 6. Hỗ trợ kỹ thuật & Sao lưu (SLA)
- Lỗi kỹ thuật phát sinh từ nền tảng được xử lý trong **24 giờ làm việc** (Gói Base) hoặc **8 giờ làm việc** (Gói Pro). Câu hỏi hướng dẫn sử dụng phản hồi trong 48 giờ.
- Hệ thống thực hiện **sao lưu tự động hằng đêm** (database + media) ra lưu trữ dự phòng độc lập, cam kết mục tiêu khôi phục nội bộ trong vòng **24 giờ** khi có sự cố phần cứng. *(Lưu ý: giai đoạn pilot không cam kết mức % uptime cố định).*

## Điều 7. Trách nhiệm Nội dung
Đại lý chịu trách nhiệm hoàn toàn về tính hợp pháp và bản quyền đối với toàn bộ hình ảnh, nội dung văn bản do Đại lý hoặc cặp đôi đăng tải lên thiệp cưới.
