# Quy trình nghiệp vụ

## 1. Từ tư vấn đến sau lễ

```mermaid
flowchart TD
 A[Cặp đôi xem thiệp mẫu và gửi yêu cầu] --> B[Đại lý tư vấn và nhận thông tin]
 B --> C[Chọn mẫu được dùng và tạo nháp]
 C --> P[Xem trước trong trang quản trị]
 P --> E[Gửi link xem thử cho cặp đôi]
 E --> D{Cặp đôi cần sửa gì không?}
 D -->|Có, báo qua Zalo| C
 D -->|Không| H{Đủ hai tên và một lễ?}
 H -->|Thiếu| C
 H -->|Đủ| I[Xuất bản]
 I --> G[Dán danh sách khách và chép link riêng]
 G --> J[Tự gửi qua Zalo hoặc tin nhắn]
 J --> K{Còn nhận phản hồi?}
 K -->|Có| L[Khách xác nhận hoặc gửi lời chúc]
 L --> N[Đại lý duyệt lời chúc và xem số phản hồi]
 N --> O[Nhắc khách chưa trả lời]
 K -->|Không| Q[Thiệp vẫn xem được, báo đã đóng phản hồi]
```

Tư vấn và gửi link diễn ra ngoài hệ thống. Đại lý có thể tạo thiệp trực tiếp khi đã có khách. Việc nhắc khách thuộc mức B.

## 2. Bán và bàn giao site

```mermaid
flowchart TD
 A[Đại lý chọn gói và thanh toán] --> B[Tạo hồ sơ ở site chính]
 B --> C[Tạo site, tên miền, tài khoản]
 C --> D{Mở và đăng nhập được?}
 D -->|Chưa| C
 D -->|Được| E[Bàn giao và hướng dẫn]
 E --> F[Gia hạn hằng năm]
 F --> G{Đã trả tiền?}
 G -->|Có| E2[Cộng 12 tháng, áp dụng hạ gói nếu có]
 G -->|Không| H[Site hết hạn theo BR15]
```

## 3. Mua mẫu ngoài gói (mức B)

```mermaid
flowchart TD
 A[Đại lý xem thử mẫu bán lẻ] --> B{Còn lượt tặng và muốn dùng?}
 B -->|Có| C[Trừ một lượt, mở mẫu ngay]
 B -->|Không| D[Gửi yêu cầu, giá được ghi lại]
 D --> E[Chuyển khoản theo mã]
 E --> F{Chủ nền tảng kiểm tra tiền}
 F -->|Đã nhận| G[Duyệt, mẫu mở trong 5 phút]
 F -->|Không| H[Từ chối kèm lý do]
```

## 4. Vận hành

- Thêm hồ sơ ở site chính chưa có nghĩa là site đã chạy. Chỉ báo sẵn sàng theo BR16.
- Sau 30 ngày hết hạn, site được lưu trữ nếu không còn thiệp nào trong thời hạn của BR15. Dữ liệu lưu trữ giữ 12 tháng.
- Cập nhật phần mềm theo đợt, xem kết quả từng site và quay về phiên bản trước khi cần.
