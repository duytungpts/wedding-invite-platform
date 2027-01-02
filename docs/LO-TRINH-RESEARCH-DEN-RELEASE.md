# Lộ trình từ research đến release

- Ngày lập: 30/12/2026
- **Đang ở: Giai đoạn 5, xây dựng, đợt 1.** Chủ dự án mở Cổng 4 ngày 01/01/2027. Phần mềm đợt 1 đã viết xong và qua kiểm thử trên máy; còn chờ máy chủ, ảnh thật và điện thoại thật. Chi tiết: [đợt 1](superpowers/plans/2027-01-01-dot-1-nen-tang.md).
- Chủ dự án quyết định ngày 30/12/2026: coi như đã qua Cổng 1 và Cổng 2 để đi tiếp. Nhu cầu, giá và việc mua lẻ mẫu đều chưa có bằng chứng.
- Chủ dự án quyết định ngày 31/12/2026: **chạy thử với 1 đại lý trước**, thay cho 3 đại lý giả định. Một studio quen đã đồng ý chạy thử, chưa ghi thông tin và chưa xác nhận bằng văn bản.

Code đang có (M1–M3) và 18 mẫu thiệp được xem là **bản thử nghiệm**: dùng để demo khi phỏng vấn, và là nền kỹ thuật để dùng lại ở Giai đoạn 5.

## 1. Toàn cảnh

```mermaid
flowchart TD
  G1[1. Khảo sát khách hàng] --> C1{Cổng 1<br/>Nhu cầu có thật?}
  C1 -- Đạt --> G2[2. Bán thử, chốt gói và giá]
  C1 -- Chưa rõ --> G1
  C1 -- Không --> X[Đổi hướng hoặc dừng]
  G2 --> C2{Cổng 2<br/>Có người đặt cọc?}
  C2 -- Đạt --> G3[3. Chốt phạm vi sản phẩm]
  C2 -- Chưa --> G2
  C2 -- Không --> X
  G3 --> C3{Cổng 3<br/>Duyệt phạm vi}
  C3 -- Đạt --> G4A[4A. Thiết kế màn hình]
  C3 -- Đạt --> G4B[4B. Thiết kế mẫu thiệp]
  G4A --> C4{Cổng 4<br/>Duyệt thiết kế}
  G4B --> C4
  C4 -- Đạt --> G5[5. Xây dựng]
  G5 --> G6[6. Kiểm thử và chuẩn bị vận hành]
  G6 --> C5{Cổng 5<br/>Đủ an toàn để chạy thật?}
  C5 -- Chưa --> G5
  C5 -- Đạt --> G7[7. Chạy thử với 1 đại lý]
  G7 --> C6{Cổng 6<br/>Đại lý dùng và trả tiền?}
  C6 -- Đạt --> G8[8. Release và vận hành]
  C6 -- Cần sửa --> G5
  C6 -- Không --> X
```

Mỗi cổng có ba kết quả: **đi tiếp**, **quay lại sửa** hoặc **dừng**. Không qua cổng khi còn thiếu điều kiện, trừ khi chủ dự án ghi rõ lý do.

## 2. Lịch dự kiến

Tết Nguyên đán rơi vào 06/02/2027, nên Giai đoạn 4 có hai tuần nghỉ. Đây là lịch đề xuất, phụ thuộc thời gian của chủ dự án, họa sĩ và các đại lý.

| Giai đoạn | Thời gian | Kết quả chính |
|---|---|---|
| 1. Khảo sát | Coi như xong | - |
| 2. Bán thử | Coi như xong | 1 studio đồng ý chạy thử |
| 3. Chốt phạm vi | Xong 30/12 | Phạm vi bản đầu, bộ tài liệu cập nhật |
| 4. Thiết kế | 14/01 – 28/02, nghỉ Tết 01/02 – 14/02 | Màn hình và 6 mẫu thiệp đã duyệt |
| 5. Xây dựng | 01/03 – 04/04 | Bản chạy được trên môi trường thử |
| 6. Kiểm thử, chuẩn bị | 05/04 – 18/04 | Danh sách kiểm tra đạt đủ |
| 7. Chạy thử | 19/04 – 30/05 | Số liệu từ 1 đại lý thật |
| 8. Release | Từ 07/06 | Mở bán, đủ 12 mẫu |

## 3. Từng giai đoạn

### Giai đoạn 1. Khảo sát khách hàng (coi như xong)

**Đã có:** nghiên cứu đối thủ, giá, pháp lý sơ bộ, mẫu thiệp được dùng nhiều.
**Còn thiếu:** tiếng nói trực tiếp của khách hàng.

| Việc | Người làm |
|---|---|
| Lập danh sách 25 studio và tiệm in để liên hệ | Claude chuẩn bị, bạn duyệt |
| Phỏng vấn 8 studio, 4 tiệm in | Bạn |
| Hỏi 5 cặp đôi sắp cưới hoặc mới cưới | Bạn |
| Dùng thử Suji Love, HiWeb, CineLove như một đại lý thật | Bạn, Claude ghi so sánh |
| Tổng hợp phỏng vấn, tìm điểm lặp lại | Claude |

**Cần trả lời được:**
- Đại lý đang bán hay tặng thiệp online? Mỗi tháng bao nhiêu cặp?
- Họ đang dùng bên nào, trả bao nhiêu, bực nhất điều gì?
- Họ trả tiền vì mẫu đẹp, thương hiệu riêng hay khách mới?
- Họ có mua lẻ từng mẫu không, ở mức giá nào?

Câu hỏi chi tiết có trong [báo cáo hướng phát triển](research/2026-12-30-huong-phat-trien-du-an.md).

**Cổng 1:**
- [ ] Đủ 12 cuộc phỏng vấn đại lý, có ghi chép
- [ ] Ít nhất 6 nơi gặp cùng một vấn đề mà sản phẩm giải quyết được
- [ ] Ít nhất 5 nơi đang trả tiền hoặc sẵn sàng trả tiền cho thiệp online
- [ ] Chọn được một nhóm khách đầu tiên: studio hoặc tiệm in

### Giai đoạn 2. Bán thử, chốt gói và giá (coi như xong)

Bán trước khi xây, dùng bản thử nghiệm và ảnh phác thảo.

| Việc | Người làm |
|---|---|
| Làm bảng giá Basic, Pro, Ultra và bản giới thiệu 1 trang | Claude |
| Chuẩn bị bản demo mang tên studio sắp gặp | Claude |
| Chào bán cho các nơi quan tâm nhất ở Giai đoạn 1 | Bạn |
| Thử hai mức giá và hỏi về mua lẻ mẫu | Bạn |
| Tính lại chi phí hạ tầng và điểm hòa vốn | Claude |

Khi nhận cọc, nói rõ sản phẩm đang phát triển, ngày bàn giao dự kiến và điều kiện hoàn cọc.

**Cổng 2:**
- [ ] Ít nhất 1 đại lý cam kết chạy thử (trước đây là 3). Chuyển sang kiểm tra ở Cổng 4
- [ ] Chốt giá và quyền lợi ba gói
- [ ] Có bằng chứng về nhu cầu mua lẻ mẫu. Nếu không có, chuyển kho bán lẻ sang sau release
- [ ] Mỗi gói vẫn có lãi sau chi phí hạ tầng và hỗ trợ

### Giai đoạn 3. Chốt phạm vi sản phẩm (xong)

Bản đã duyệt: [Phạm vi bản đầu](PHAM-VI-BAN-DAU.md).

**Tóm tắt phạm vi bản đầu:**

| Có trong bản đầu | Để sau |
|---|---|
| Site riêng cho đại lý, tự hiện mẫu theo gói | Editor kéo thả |
| Tạo, xem trước, xuất bản thiệp | CRM, quản lý lịch chụp |
| Link riêng từng khách, RSVP, lời chúc, QR mừng cưới | Ví tiền, thanh toán tự động |
| Tên studio trên thiệp, ghi nhận khách hỏi đến từ thiệp nào | Gửi Zalo tự động |
| Quản lý gói, quyền dùng mẫu ở site chính | File in QR hàng loạt cho tiệm in |
| Kho mẫu bán lẻ, duyệt đơn thủ công (làm cuối cùng) | App riêng, bán thẳng cho cặp đôi |

| Việc | Người làm |
|---|---|
| Cập nhật tài liệu nghiệp vụ trong `docs/BA` theo kết quả khảo sát | Claude |
| Sửa và duyệt [thiết kế gói mẫu](superpowers/specs/2026-12-30-template-plans-store-design.md) | Claude viết, bạn duyệt |
| Rà soát code cũ: giữ, sửa hay bỏ từng phần | Claude |
| Viết tiêu chí nghiệm thu cho từng chức năng | Claude viết, bạn duyệt |

**Cổng 3:**
- [x] Bạn duyệt danh sách "có trong bản đầu" và "để sau"
- [x] Mỗi chức năng có tiêu chí nghiệm thu
- [x] Các tài liệu không còn mâu thuẫn về gói, giá và quyền dùng mẫu. Tài liệu bán hàng cũ đã gắn cảnh báo ngừng dùng, viết lại trước khi chào bán

### Giai đoạn 4. Thiết kế (đang làm)

Hai nhánh chạy song song.

**4A. Màn hình**
1. Sơ đồ trang cho ba nơi: site chính, quản trị đại lý, website đại lý.
2. Phác thảo các luồng chính: tạo thiệp, gửi link khách, xem phản hồi, mua mẫu.
3. Bản mẫu bấm được, cho 3 người thử làm việc thật, ít nhất 1 người đang làm ở studio. Dùng [kịch bản thử](UI-UX/07-Kich-ban-thu.md).

**4B. Mẫu thiệp**
1. Làm **một mẫu chuẩn** để chốt mức chất lượng: [Thư son](UI-UX/08-Mau-Thu-son.md), hướng 1 của Phong bì dấu sáp. Đã chọn ngày 31/12/2026.
2. Vẽ hướng thiết kế cho các mẫu còn lại, hỏi studio và cặp đôi trước khi làm kỹ.
3. Hoàn thiện 6 mẫu cho đợt chạy thử: 3 Basic, 2 Pro, 1 Ultra.
4. Lập hồ sơ bản quyền ảnh, font, nhạc, hình minh họa cho từng mẫu.

| Vai trò | Người làm |
|---|---|
| Ý tưởng, bố cục, bản mẫu bấm được | Claude |
| Hình minh họa và họa tiết riêng | Họa sĩ thuê ngoài |
| Duyệt thẩm mỹ, mời người thử | Bạn |

**Cổng 4:**
- [ ] 3 người, ít nhất 1 người đang làm ở studio, tự tạo và gửi được một thiệp trên bản mẫu mà không cần chỉ dẫn
- [x] 6 thiết kế mẫu được duyệt, có cả trường hợp tên dài, ảnh xấu, ít ảnh (01/01/2027)
- [ ] Có quyền thương mại với mọi ảnh, font, nhạc, hình vẽ
- [x] Có 1 đại lý thật đồng ý chạy thử (theo xác nhận của chủ dự án ngày 31/12/2026)

**Chủ dự án mở cổng ngày 01/01/2027 khi hai điều kiện đầu chưa đủ:** chưa có 3 người thử trên bản mẫu, và hồ sơ giấy phép font, nhạc chưa xong. Hai việc này vẫn phải làm trước khi chạy thử với studio. Nếu người thử vướng ở màn hình tạo thiệp thì sửa trên sản phẩm thật.

### Giai đoạn 5. Xây dựng

Làm theo từng phần dùng được, mỗi phần bạn xem và nghiệm thu trước khi sang phần sau.

| Đợt | Nội dung | Bạn nghiệm thu bằng cách |
|---|---|---|
| 1 | Sửa nền tảng: link riêng từng khách, xem trước bản nháp, tên studio trên thiệp, bảo vệ dữ liệu | Tạo thiệp và gửi link có tên cho 3 người |
| 2 | Gói và quyền dùng mẫu, trang chủ đại lý hiện mẫu | Đổi gói ở site chính, xem site đại lý đổi theo |
| 3 | 6 mẫu thiệp chạy thử | Mở trên iPhone, Android, trong Zalo |
| 4 | Khách hỏi từ thiệp, báo cáo cho studio | Gửi thử một yêu cầu, thấy đúng nguồn |
| 5 | Kho mẫu bán lẻ | Gửi đơn, duyệt, mẫu mở trong 5 phút |

Claude lập kế hoạch, code và kiểm thử. Bạn nghiệm thu, tự commit và push.

### Giai đoạn 6. Kiểm thử và chuẩn bị vận hành

**Cổng 5, danh sách bắt buộc:**

*Sản phẩm*
- [ ] Tất cả tiêu chí nghiệm thu của bản đầu đều đạt
- [ ] Thiệp mở tốt trên iPhone, Android và trình duyệt trong Zalo, Messenger
- [ ] Trang thiệp đạt Lighthouse mobile từ 90 điểm

*An toàn dữ liệu*
- [ ] Thiệp không lên Google, đường dẫn khó đoán, có chống quét hàng loạt
- [ ] Đại lý này không xem được dữ liệu của đại lý khác
- [x] Có ô đồng ý và lưu nhật ký khi thu số điện thoại (đợt 4, 01/01/2027)

*Vận hành*
- [ ] Tạo được site đại lý mới trên máy chủ thật
- [ ] Đã khôi phục thử thành công từ bản sao lưu
- [ ] Có cảnh báo khi site hỏng và cách quay lại phiên bản cũ

*Kinh doanh, pháp lý*
- [ ] Hợp đồng, bảng giá, chính sách hoàn tiền khớp với sản phẩm
- [ ] Chuyên gia pháp lý và kế toán đã rà hợp đồng, dữ liệu cá nhân, đăng ký kinh doanh và thủ tục website
- [ ] Có hướng dẫn sử dụng và kênh hỗ trợ

### Giai đoạn 7. Chạy thử với 1 đại lý

| Tuần | Việc |
|---|---|
| 1 | Bàn giao site, hướng dẫn, làm thiệp đầu tiên cùng đại lý |
| 2–5 | Đại lý tự dùng với cặp đôi thật. Gọi hỏi mỗi tuần, sửa lỗi nghiêm trọng ngay |
| 6 | Tổng kết số liệu, đề nghị ký hợp đồng năm |

**Đo:** số thiệp xuất bản, thời gian làm một thiệp, số lần cần hỗ trợ, mẫu được chọn nhiều, số khách hỏi trên 1.000 lượt xem.

**Cổng 6:**
- [ ] Đại lý xuất bản ít nhất 10 thiệp thật
- [ ] Đại lý trả tiền để dùng tiếp
- [ ] Không còn lỗi làm hỏng thiệp hoặc mất dữ liệu
- [ ] Đại lý tự làm thiệp mà không cần hỗ trợ hằng ngày
- [ ] Đại lý đồng ý làm câu chuyện khách hàng

Một đại lý đủ để biết sản phẩm dùng được hay không, chưa đủ để kết luận về giá và nhu cầu chung. Vì vậy Giai đoạn 8 mở bán theo bước nhỏ.

Nếu chạy thử rơi vào mùa ít cưới, giảm yêu cầu xuống 5 thiệp hoặc kéo dài thời gian, không bỏ qua cổng.

### Giai đoạn 8. Release và vận hành

1. **Mở bán có giới hạn:** 2–3 đại lý trả tiền trước, xem lại giá và gói, rồi mới lên 5–10. Bàn giao từng nơi.
2. **Mở bán rộng:** khi việc bàn giao ổn định và đủ 12 mẫu.
3. **Nhịp hằng tháng:** ra 1–2 mẫu, xem số liệu, gọi 3 đại lý (hoặc tất cả khi chưa đủ 3), chọn việc cho tháng sau.
4. **Mốc 20 đại lý:** đánh giá lại kiến trúc mỗi đại lý một site riêng và chi phí.

**Chỉ số theo dõi:** đại lý trả tiền, tỷ lệ gia hạn, doanh thu gói, doanh thu mẫu lẻ, thiệp mỗi đại lý mỗi tháng, chi phí mỗi đại lý.

## 4. Quyết định đã chốt

- Bán site riêng cho từng đại lý theo gói Basic, Pro, Ultra.
- Không thu phí khởi tạo.
- Không giới hạn số thiệp.
- Mẫu bán lẻ trả một lần, dùng mãi khi site còn hạn.
- 18 mẫu hiện có chỉ là demo.

Nếu đợt chạy thử cho kết quả ngược lại, các quyết định này được xem xét lại tại Cổng 6.

## 5. Quyết định còn mở

| Câu hỏi | Chốt ở |
|---|---|
| Ngân sách họa sĩ, nhạc, pháp lý, máy chủ | Trước khi thuê họa sĩ ở Giai đoạn 4 |
| Giá 3,9 / 5,9 / 9,9 triệu có phù hợp? | Hỏi đại lý thật ở Giai đoạn 4, xem lại ở Cổng 6, chốt sau 2–3 đại lý trả tiền đầu tiên |
| Đại lý có mua lẻ mẫu không? | Hỏi ở Giai đoạn 4, đo ở Giai đoạn 7 |
| Đứng tên cá nhân, hộ kinh doanh hay công ty? | Trước khi thu tiền |

## 6. Việc tiếp theo

- [x] Bạn duyệt [phạm vi bản đầu](PHAM-VI-BAN-DAU.md)
- [x] Claude cập nhật `docs/BA` theo phạm vi đã duyệt
- [ ] Bạn gặp studio chạy thử theo [tài liệu buổi gặp](pilot/01-Gap-studio-chay-thu.md) và điền mục 6 của tài liệu phạm vi
- [x] Claude chuẩn bị bản mẫu tạo thiệp và 3 hướng cho mẫu chuẩn
- [x] Bạn duyệt tạm [Thư son](UI-UX/mau-thu-son.html) ở mức Basic (31/12/2026)
- [x] Không cần họa sĩ vẽ dấu sáp nữa, vì Thư son dựng lại không dùng dấu sáp
- [x] Claude nghiên cứu lại [mẫu thiệp của CineLove](research/2026-12-31-mau-thiep-cinelove.md), sau khi mẫu Đêm hoa đăng và Đầm sen không được duyệt
- [x] Bạn duyệt [kiến trúc hệ thống](KIEN-TRUC-HE-THONG.md)
- [x] Claude dựng [bản mẫu bấm được](UI-UX/prototype-tao-thiep.html) với 3 mẫu Khối màu, Một nét và Chạm chạy từ dữ liệu và ảnh thật, có hiệu ứng khi cuộn. Mẫu Cuốn album bị loại ngày 31/12/2026
- [x] Bạn duyệt 3 mẫu Khối màu (Basic), Một nét (Pro), Chạm (Ultra) (31/12/2026)
- [x] Claude thêm nhạc nền cho 3 mẫu, 3 bản tự tạo, xem [hồ sơ nhạc](UI-UX/12-Nhac-nen.md)
- [ ] Bạn nghe thử và duyệt 3 bản nhạc
- [ ] Bạn thử 6 mẫu với ảnh cưới thật và trên điện thoại thật, cả trong Zalo
- [x] Claude dựng lại Thư son để nhận ảnh cưới bất kỳ, thêm Xếp lớp (Basic) và Song hành (Pro), xem [sáu mẫu chạy thử](UI-UX/13-Sau-mau-chay-thu.md) (01/01/2027)
- [x] Claude dựng đủ màn hình còn lại của đại lý và [site chính](UI-UX/prototype-site-chinh.html) (01/01/2027)
- [x] Bạn duyệt Thư son bản mới, Xếp lớp và Song hành, mở Cổng 4 (01/01/2027)
- [ ] Bạn cho 3 người làm theo [kịch bản thử](UI-UX/07-Kich-ban-thu.md)
- [ ] Claude lưu giấy phép từng font vào hồ sơ mẫu
