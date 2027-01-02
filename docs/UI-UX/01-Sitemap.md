# Sơ đồ điều hướng

```mermaid
flowchart LR
 subgraph Website đại lý
 W01[W01 Trang chủ] --> W02[W02 Kho mẫu] --> W06[W06 Thiệp mẫu] --> W05[W05 Liên hệ]
 W01 --> W03[W03 Cặp đôi] & W04[W04 Giá] & W05
 end
 subgraph Quản trị đại lý
 A01[A01 Đăng nhập] --> A02[A02 Danh sách thiệp]
 A02 --> A03[A03 Tạo] --> A04[A04 Biên tập]
 A02 --> A04 & A05[A05 Phản hồi]
 A02 --> A08[A08 Mẫu của tôi] --> A09[A09 Kho mẫu mới]
 A02 --> A10[A10 Khách hỏi] & A11[A11 Báo cáo tháng]
 A02 --> A07[A07 Website] & A06[A06 Thương hiệu]
 end
 subgraph Site chính
 O01[O01 Đăng nhập] --> O02[O02 Đại lý] --> O03[O03 Chi tiết đại lý]
 O02 --> O04[O04 Mẫu thiệp] & O05[O05 Đơn mua mẫu]
 O02 --> O02b[O02 Cập nhật phần mềm]
 end
 A04 -. Link xem thử .-> C01[C01 Cặp đôi soát thiệp]
 A04 -. Link riêng hoặc link chung .-> G01[G01 Thiệp]
 G01 -. Tên studio .-> W01
```

Site chính là ứng dụng riêng. Nét đứt là bàn giao qua link. A09, A10, A11, O05 thuộc mức B.

Bấm thử: [website và quản trị đại lý](prototype-tao-thiep.html), [site chính](prototype-site-chinh.html).

**Menu quản trị đại lý:** Thiệp · Mẫu thiệp · Khách hỏi · Báo cáo · Website · Cài đặt. Khi chạy thử chỉ hiện các mục đã có.
