# Đặc tả màn hình chính

Dùng cùng [mã màn hình](03-Screen-Inventory.md) trên frame và [kịch bản nghiệm thu](../BA/09-Acceptance-Criteria.md).

## A03 và A04

A03 thu hai tên, ngày cưới, phần tên trong đường dẫn và mẫu. Chỉ liệt kê mẫu được dùng. Hiện trước đường dẫn đầy đủ, gồm phần ngẫu nhiên hệ thống thêm. Tạo thành công mở A04. Khi có lỗi, giữ dữ liệu, đặt con trỏ tại trường lỗi. A04 trên desktop chia hai cột, biểu mẫu bên trái và mẫu di động bên phải. Trên điện thoại đặt nút xem trước cạnh Lưu. Bản nháp cần nhãn riêng. Đại lý xem trước ngay trong trang quản trị, gửi cặp đôi link xem thử (D1).

Mỗi lễ có tên, thời điểm và địa điểm. Xuất bản thiếu lễ thì dẫn tới nhóm lỗi. Tách link xem thử cho cặp đôi, hạn 30 ngày, khỏi link mời khách. Không hiển thị QR khi chưa cấu hình.

Khu vực khách mời trong A04:

```
Khách mời (3)                          [Dán danh sách] [Chép tất cả link]
Mai Anh           Đã mở 10/01          [Chép link]
Bác Hùng          Chưa mở              [Chép link]
Cô Lan            Chưa mở              [Chép link]
Link chung cho nhóm chat               [Chép link]
```

Nút chép báo “Đã chép”. Khi thiệp còn nháp, thay các nút bằng lời giải thích và nút Xuất bản. AC02–AC06.

## G01 và A05

G01 ưu tiên tên cặp đôi, lời mời, từng lễ và địa chỉ. Nếu khách chọn vắng, ẩn số người. Báo kết quả ngay sau gửi. Link cá nhân gửi lại thay lựa chọn trước, còn link chung có thể tạo phản hồi mới. Khi đóng phản hồi, giữ nội dung thiệp và thay biểu mẫu bằng dòng báo đã hết hạn (D2). Không hiện thông báo gia hạn của đại lý. Lời chúc mới cần thông báo chờ duyệt.

Nhạc phát sau khi khách chạm. Số tài khoản và QR chỉ tải khi khách bấm “Gửi mừng cưới”. Chân thiệp có tên studio, và nút để lại liên hệ ở mức B với ô đồng ý chưa chọn sẵn.

A05 hiển thị số phản hồi đi và vắng, tổng số người đi, số lời chúc đã duyệt và danh sách chờ riêng. Khi duyệt thành công, cập nhật danh sách và tổng. AC07–AC09, AC15, AC19–AC21, AC23, AC24.

## C01 và O02

C01 hiện bản nháp đúng như khách sẽ thấy, có nhãn “Bản xem thử, chưa gửi khách” và dòng nhắc soát tên, ngày giờ, địa chỉ. Nút xác nhận tham dự bị khóa. Link hết hạn thì hướng dẫn xin đại lý gửi lại. O02 dùng cho danh sách và đợt cập nhật. Thao tác với một đại lý nằm ở O03. Hiển thị nhóm đích và mã phiên bản trước khi gửi. Phân biệt đã ghi nhận, đã đồng bộ và đã triển khai (D4). AC06, AC13, AC14, AC16.

## A08, A09, O04 và O05

Phác thảo và quy tắc nằm ở mục 6 của [thiết kế gói mẫu](../superpowers/specs/2026-12-30-template-plans-store-design.md). Tại A08, cạnh công tắc ghi “Ẩn khỏi website, vẫn tạo thiệp được”. AC10, AC17, AC18, AC25, AC26.
