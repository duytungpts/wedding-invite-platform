# Thiết kế: gói mẫu thiệp và kho mẫu bán lẻ

- Bản mới hơn, chờ duyệt: [kiến trúc hệ thống](../../KIEN-TRUC-HE-THONG.md) thay một phần mục 8
- Ngày: 2026-12-30
- Trạng thái: hành vi F02–F04, F16, F17 theo [phạm vi đã duyệt ngày 30/12/2026](../../PHAM-VI-BAN-DAU.md). Giá, dung lượng, số lượt tặng vẫn là số thử
- Nền tảng: [design doc đường giữa](2026-12-29-middle-path-design.md). Tài liệu này thay phần gói và giá ở mục 5, và cách bật/tắt mẫu ở mục 6.7.

Ký hiệu: **[Chốt]** là chủ dự án đã quyết. **[Đề xuất]** là lựa chọn của người thiết kế, có thể sửa.

## 1. Mục đích

Tạo hai nguồn thu từ mỗi đại lý:

1. **Bán site theo gói** Basic, Pro, Ultra. Mỗi gói có sẵn một số mẫu thiệp. **[Chốt]**
2. **Bán lẻ mẫu ngoài gói**, thuộc các bộ sưu tập như New Release, New Vogue. Trả một lần, dùng mãi khi site còn hạn. **[Chốt]**

Hiện nay gói chỉ là nhãn. Đại lý nào cũng tạo được thiệp từ cả 18 mẫu demo.

## 2. Phạm vi

**Mục tiêu**
- Đại lý chỉ tạo được thiệp từ mẫu mình có quyền dùng.
- Mẫu có quyền dùng tự hiện trên trang chủ và trang Mẫu thiệp của đại lý.
- Chủ nền tảng tự đổi gói, bộ sưu tập, giá của mẫu mà không phải sửa code.
- Từ lúc duyệt đơn đến lúc mẫu mở trên site đại lý: dưới 5 phút.

**Chưa làm**
- Giới hạn số thiệp. **[Chốt theo trao đổi ngày 30/12]**
- Ví tiền, thanh toán tự động, thu tiền theo từng thiệp, đại lý tự tải mẫu lên, tự động tính tiền chênh khi nâng gói.

**Không được để xảy ra**
- Thiệp đã gửi khách bị tắt hoặc đổi giao diện do hạ gói, hoàn tiền hay ngừng bán mẫu.
- Đại lý mất mẫu đã mua khi site chính tạm mất kết nối.
- Khách của đại lý nhìn thấy giá sỉ hoặc mẫu đại lý chưa mua.

## 3. Các cách đã cân nhắc

| Cách | Ưu điểm | Nhược điểm |
|---|---|---|
| **1. Site chính giữ danh mục và quyền dùng, site đại lý hỏi về** | Đổi giá, đổi gói có tác dụng ngay. Tận dụng dịch vụ license đang có. | Phải xử lý khi mất kết nối |
| 2. Ghi gói và giá thẳng vào code | Ít việc nhất | Mỗi lần đổi giá phải cập nhật mọi site |
| 3. Gộp mọi đại lý vào một hệ thống chung | Quản lý tập trung hoàn toàn | Bỏ mô hình mỗi đại lý một site riêng, phải làm lại nhiều phần |

**Chọn cách 1. [Đề xuất]** Phần giao diện mẫu vẫn nằm trong code, nên mẫu mới cần một lần cập nhật phần mềm. Gói, giá và bộ sưu tập thì không cần.

## 4. Khái niệm

**Mỗi mẫu có đúng một quyền dùng:**

| Quyền dùng | Ai được dùng |
|---|---|
| Basic | Mọi gói |
| Pro | Pro, Ultra |
| Ultra | Ultra |
| Bán lẻ (kèm giá) | Đại lý đã mua hoặc được tặng |

**Bộ sưu tập** (New Release, New Vogue...) chỉ để trưng bày. Một mẫu có thể nằm trong nhiều bộ. Bộ sưu tập không ảnh hưởng quyền dùng.

**Trạng thái mẫu:** nháp, đang bán, ngừng bán. Ngừng bán chỉ ẩn khỏi kho; ai đã có quyền thì vẫn dùng.

**Công thức:**

```
Mẫu được dùng   = mẫu theo gói + mẫu đã mua + mẫu được tặng
Mẫu trên website = mẫu được dùng - mẫu đại lý tự ẩn
```

## 5. Các gói

Không thu phí khởi tạo. **[Chốt]** Giá, hạn mức và số mẫu là số khởi điểm để thử. **[Đề xuất]**

| | Basic | Pro | Ultra |
|---|---|---|---|
| Giá/năm | 3,9 triệu | 5,9 triệu | 9,9 triệu |
| Số thiệp | Không giới hạn | Không giới hạn | Không giới hạn |
| Mẫu có sẵn khi ra mắt | 5 | 8 | 10 |
| Lượt chọn mẫu bán lẻ tặng kèm | 0 | 2/năm | 6/năm |
| Dung lượng ảnh | 5 GB | 15 GB | 40 GB |

**18 mẫu hiện có chỉ là demo, không phát hành. [Chốt]** Chúng ở trạng thái nháp và không hiện với đại lý.

**Đợt ra mắt gồm 12 mẫu mới [Đề xuất]:** 10 mẫu trong gói và 2 mẫu bán lẻ. Mỗi mẫu có 3 bộ màu; đổi màu không tính là mẫu khác. Giá bán lẻ khởi điểm: 300.000–500.000đ/mẫu.

## 6. Người dùng thấy gì

### 6.1 Site chính (trang vận hành)

**Mẫu thiệp**

```
Mẫu                 Quyền dùng   Giá        Bộ sưu tập          Trạng thái
(mẫu mới)           Basic        -          -                   Đang bán
(mẫu mới)           Ultra        -          New Vogue           Đang bán
(mẫu mới)           Bán lẻ       400.000đ   New Release         Nháp
```

- Sửa được quyền dùng, giá, bộ sưu tập, trạng thái.
- Tạo, đổi tên, sắp xếp bộ sưu tập.
- Không cho chuyển mẫu đang bán lên quyền cao hơn (Basic → Pro, Pro → Ultra, hoặc từ gói sang bán lẻ), vì sẽ lấy mất mẫu của đại lý đang dùng. Chuyển xuống thì được.

**Đơn mua mẫu:** danh sách chờ duyệt gồm đại lý, mẫu, giá, mã chuyển khoản, ngày. Nút **Duyệt** và **Từ chối** (kèm lý do).

**Đại lý:** đổi gói; xem mẫu đã mua, được tặng và số lượt tặng còn lại; tặng mẫu thủ công; thu hồi mẫu khi hoàn tiền.

### 6.2 Trang quản trị của đại lý

**Mẫu của tôi:** các mẫu được dùng, ghi rõ có từ gói, đã mua hay được tặng. Mỗi mẫu có công tắc hiện/ẩn trên website.

**Kho mẫu mới**

```
[Tất cả] [New Release] [New Vogue]

+----------------+  +----------------+  +----------------+
|   ảnh mẫu      |  |   ảnh mẫu      |  |   ảnh mẫu      |
| Tên mẫu        |  | Tên mẫu        |  | Tên mẫu        |
| 400.000đ       |  | Có trong Ultra |  | Chờ duyệt      |
| [Xem thử][Mua] |  | [Xem thử]      |  | [Hủy yêu cầu]  |
+----------------+  +----------------+  +----------------+
```

- **Xem thử** mở thiệp với dữ liệu mẫu và chữ "Xem thử". Chỉ người đã đăng nhập quản trị xem được.
- **Mua** hiện giá, tài khoản ngân hàng của chủ nền tảng và mã chuyển khoản.
- Nếu còn lượt tặng, có thêm nút **Dùng 1 lượt tặng**. Lượt tặng được mở ngay, không cần duyệt.

**Tạo thiệp mới** chỉ liệt kê mẫu được dùng.

### 6.3 Website của đại lý

- Trang chủ có thêm mục "Mẫu thiệp" với tối đa 8 mẫu, kèm nút "Xem tất cả". Hiện nay trang chủ chưa có mục này.
- Trang Mẫu thiệp hiện toàn bộ mẫu được dùng và không bị ẩn. Có thể lọc theo bộ sưu tập.
- Không hiện giá sỉ, tên gói hoặc mẫu chưa mua.

## 7. Quy tắc nghiệp vụ

1. Quyền dùng được kiểm tra ở máy chủ khi **tạo thiệp**, không chỉ ẩn trên giao diện.
2. Thiệp đã tạo luôn sửa, xuất bản và hiển thị được, kể cả khi đại lý không còn quyền với mẫu đó.
3. Nâng gói có hiệu lực khi chủ nền tảng đổi gói. Hạ gói áp dụng từ kỳ gia hạn.
4. Hạ gói không ảnh hưởng mẫu đã mua hoặc đã nhận tặng.
5. Hạ gói làm dung lượng vượt hạn mức: ảnh cũ giữ nguyên, chỉ chặn tải thêm.
6. Site hết hạn thì trang quản trị bị khóa như quy định hiện tại. Gia hạn thì mẫu đã mua trở lại đầy đủ.
7. Giá được ghi lại lúc gửi yêu cầu. Đổi giá sau đó không ảnh hưởng yêu cầu đang chờ.
8. Mỗi mẫu chỉ có một yêu cầu đang chờ của một đại lý. Không mua được mẫu đã có quyền dùng.
9. Yêu cầu có bốn trạng thái: chờ duyệt, đã duyệt, từ chối, đã hủy. Duyệt hai lần không tạo hai quyền.
10. Lượt tặng tính theo năm sử dụng của site, không cộng dồn sang năm sau.
11. Thu hồi mẫu chỉ chặn tạo thiệp mới từ mẫu đó.

## 8. Dữ liệu và kết nối

**Site chính là nơi giữ dữ liệu gốc** về danh mục, gói, quyền dùng và đơn mua. Dữ liệu cần cho site đại lý được đẩy lên dịch vụ license.

| Kết nối | Nội dung |
|---|---|
| Kiểm tra license (mở rộng) | Thêm: mẫu đã mua, mẫu được tặng, lượt tặng còn lại, dung lượng |
| Lấy danh mục (mới) | Quyền dùng, giá, bộ sưu tập, trạng thái của các mẫu |
| Gửi/hủy yêu cầu mua, dùng lượt tặng (mới) | Xác thực bằng mã license gửi trong header, không đặt trên đường dẫn |
| Danh sách và xử lý yêu cầu (mới) | Chỉ dành cho site chính, dùng mã quản trị |

**Yêu cầu kỹ thuật:**
- Giá do dịch vụ trung tâm lấy từ danh mục, không nhận giá từ site đại lý.
- Dùng lượt tặng phải được xử lý tuần tự cho từng đại lý để hai lần bấm không trừ sai. Kho dữ liệu KV hiện tại không bảo đảm việc này, nên đơn mua và quyền dùng cần nơi lưu có giao dịch (ví dụ Cloudflare D1).
- Site đại lý làm mới quyền dùng mỗi 5 phút. Hiện nay license được lưu tạm 24 giờ.
- Site đại lý lưu bản quyền dùng gần nhất trong database. Khi mất kết nối hoặc khởi động lại, dùng bản này; không bao giờ coi lỗi kết nối là "không có mẫu nào".
- Mẫu có trong danh mục nhưng phiên bản site chưa có giao diện thì không hiện.
- Site chính phải báo lỗi khi đồng bộ thất bại và cho thử lại. Hiện nay lỗi này bị bỏ qua.

**Chuyển đổi dữ liệu:**
- Tên gói cũ `base` và `standard` thành Basic; `pro` thành Pro.
- Danh sách mẫu được bật chuyển thành danh sách mẫu bị ẩn, bắt đầu trống, để mẫu mới trong gói tự hiện.
- Chưa có đại lý nào đang chạy **[Chốt]**, nên không cần giữ quyền với mẫu cũ.
- Dung lượng theo gói thay cho giá trị đặt lúc tạo site; vẫn dùng giá trị cũ khi chưa có thông tin gói.

## 9. Chia giai đoạn

| Giai đoạn | Kết quả | Nghiệm thu |
|---|---|---|
| 1. Gói có tác dụng thật | Danh mục, quyền dùng theo gói, trang chủ có mẫu, trang "Mẫu của tôi" | Đại lý Basic thấy đúng các mẫu Basic đang bán và không tạo được thiệp Pro dù gửi yêu cầu trực tiếp |
| 2. Kho mẫu bán lẻ | Bộ sưu tập, xem thử, yêu cầu mua, duyệt, lượt tặng | Duyệt đơn, mẫu mở dưới 5 phút; bấm duyệt hai lần chỉ có một quyền |

Chạy thử với 6 mẫu khi xong giai đoạn 1. Bán chính thức khi có đủ 10 mẫu trong gói. Giai đoạn 2 cần xong cùng lúc với 2 mẫu bán lẻ đầu tiên. Việc thiết kế mẫu chạy song song và có tài liệu riêng.

## 10. Kiểm thử chính

- Tính quyền dùng cho cả ba gói, kết hợp mua, tặng, ẩn, ngừng bán.
- Hạ gói và thu hồi: thiệp cũ vẫn mở, sửa và xuất bản được.
- Mất kết nối, khởi động lại khi mất kết nối: mẫu vẫn đủ.
- Đại lý này không đọc hoặc gửi được yêu cầu thay đại lý khác.
- Hai lần dùng lượt tặng cùng lúc khi chỉ còn một lượt: chỉ một lần thành công.
- Luồng đầy đủ: gửi yêu cầu → duyệt → mẫu hiện trên trang chủ → tạo thiệp.

## 11. Để người triển khai tự quyết

Tên bảng, tên đường dẫn, bố cục chi tiết, cách sinh mã chuyển khoản, cách sắp xếp 8 mẫu trên trang chủ.

## 12. Việc liên quan, làm riêng

- Đại lý chưa lấy được link mời riêng của từng khách. Nên sửa trước khi bán.
- Tài liệu bán hàng và hợp đồng đang ghi gói và giá cũ. Cập nhật sau khi giá mới được duyệt.
