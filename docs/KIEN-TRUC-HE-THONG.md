# Kiến trúc hệ thống

- Ngày: 31/12/2026
- Trạng thái: hướng “đại lý quản lý toàn bộ, cặp đôi chỉ xem” đã chốt, phần còn lại được đồng ý cho bắt đầu làm bản mẫu, cùng ngày 31/12/2026. Code theo tài liệu này bắt đầu ngày 01/01/2027, các điểm làm khác ghi ở [kế hoạch đợt 1](superpowers/plans/2027-01-01-dot-1-nen-tang.md).
- Phục vụ: [phạm vi bản đầu](PHAM-VI-BAN-DAU.md) (F01–F18)
- Thay thế: mục 6.1, 6.7 của [thiết kế nền tảng](superpowers/specs/2026-12-29-middle-path-design.md) và mục 8 của [thiết kế gói mẫu](superpowers/specs/2026-12-30-template-plans-store-design.md) ở những chỗ khác nhau

Mục 1–3 dành cho chủ dự án. Từ mục 4 dành thêm cho người xây dựng.

## 1. Tóm tắt

**Ý chính: nội dung của cặp đôi tách hẳn khỏi giao diện mẫu thiệp.** Studio nhập nội dung và ảnh một lần. Mẫu nào cũng đọc cùng một bộ dữ liệu đó.

| Nhờ vậy | Cụ thể |
|---|---|
| Thay ảnh không vỡ thiệp | Hệ thống tự xếp ảnh dọc vào khung dọc, ảnh ngang vào khung ngang |
| Đổi mẫu không phải nhập lại | Tên, lễ, ảnh, lời mời giữ nguyên |
| Thêm mẫu mới nhanh | Chỉ thêm một thư mục mẫu, không sửa màn hình tạo thiệp |
| Thiệp đã gửi không tự đổi | Khách xem bản đã xuất bản, không xem bản đang sửa dở |
| Một mẫu hợp nhiều kiểu ảnh | Màu lấy từ ảnh bìa, luôn đủ đậm để đọc |

**Giữ nguyên** các quyết định cũ: mỗi đại lý một site và một cơ sở dữ liệu riêng, nhập bằng biểu mẫu chứ không kéo thả bố cục, công nghệ hiện có (Next.js, PostgreSQL, Cloudflare).

## 2. Toàn cảnh

```mermaid
flowchart TB
  subgraph TT[Trung tâm: chủ nền tảng]
    OPS[Site chính<br/>đại lý, gói, mẫu, đơn mua]
    API[Dịch vụ trung tâm<br/>Cloudflare Worker]
    D1[(Dữ liệu gốc<br/>D1)]
    OPS --> API --> D1
  end
  subgraph MC[Máy chủ]
    CADDY[Cổng vào chung<br/>tên miền, HTTPS]
    A[Site đại lý A]
    B[Site đại lý B]
    PG[(PostgreSQL<br/>mỗi đại lý một CSDL)]
    IMG[(Kho ảnh<br/>mỗi đại lý một thư mục)]
    CADDY --> A & B
    A & B --> PG & IMG
  end
  A & B -- "hỏi quyền" --> API
  STUDIO([Studio]) --> CADDY
  DOI([Cặp đôi]) --> CADDY
  KHACH([Khách mời, mở từ Zalo]) --> CF[Cloudflare CDN] --> CADDY
  PG & IMG -- "mỗi đêm" --> R2[(Bản sao lưu R2)]
```

| Khối | Giữ dữ liệu gì | Hỏng thì sao |
|---|---|---|
| Trung tâm (site đại lý hỏi quyền mỗi 5 phút) | Đại lý, gói, hạn dùng, danh mục mẫu, giá, đơn mua, quyền dùng | Site đại lý chạy tiếp bằng quyền đã lưu. Thiệp không ảnh hưởng |
| Site đại lý | Thiệp, ảnh, khách mời, phản hồi, nội dung website | Chỉ đại lý đó bị ảnh hưởng. Khôi phục từ bản sao đêm trước |
| Máy chủ | Không giữ dữ liệu riêng ngoài các khối trên | Mọi đại lý trên máy đó ngừng đến khi khôi phục sang máy khác |

Site chính đọc và ghi thẳng vào dịch vụ trung tâm, không giữ bản riêng. Trước đây dự kiến lưu ở site chính rồi đồng bộ sang; bỏ bước đó thì không còn tình huống hai nơi lệch nhau.

## 3. Một tấm thiệp đi qua hệ thống

```mermaid
flowchart LR
  ND[Nội dung<br/>tên, lễ, lời mời] --> NHAP[Bản nháp]
  ANH[Kho ảnh<br/>của thiệp] --> NHAP
  NHAP --> XEP[Bộ xếp thiệp]
  MAU[Mẫu thiệp<br/>khung ảnh, chữ, chuyển động] --> XEP
  XEP --> XT[Xem trước]
  NHAP -- "bấm Xuất bản" --> CHOT[Bản đã xuất bản]
  CHOT --> XEP2[Bộ xếp thiệp] --> KM[Khách mời xem]
```

1. **Studio tạo thiệp:** nhập tên, ngày, chọn mẫu, thả tất cả ảnh vào một lần. Thiệp hiện ngay ở khung xem trước.
2. **Chỉnh ảnh:** chọn ảnh bìa, ảnh cô dâu, ảnh chú rể; kéo để đổi thứ tự. Ảnh nào cắt chưa đẹp thì bấm vào phần cần giữ (ảnh một người bấm vào mặt, ảnh đôi bấm giữa hai khuôn mặt), hoặc chọn hiện trọn ảnh.
3. **Xuất bản:** hệ thống chốt một bản cho khách xem. Sửa tiếp chỉ đổi bản nháp, đến khi bấm **Cập nhật thiệp**.
4. **Cặp đôi** mở link xem thử để soát bản nháp, báo chỗ cần sửa cho đại lý. Họ không sửa và không xuất bản được.
5. **Khách mời** luôn xem bản đã chốt gần nhất.

Quy tắc khi dữ liệu không như ý:

| Tình huống | Hệ thống làm gì |
|---|---|
| Chỉ có ảnh bìa | Bỏ phần album và ảnh chân dung, giữ tên và cha mẹ. Không để ô trống |
| Chưa có ảnh bìa | Cho lưu nháp, chưa cho xuất bản |
| 30 ảnh, dọc ngang lẫn lộn | Tự xếp thành nhiều hàng hoặc nhiều trang, giữ thứ tự |
| Nhiều ảnh hơn mức của mẫu | Báo rõ ảnh nào chưa hiện. Không tự xóa |
| Ảnh nhỏ hoặc mờ | Cảnh báo, vẫn cho dùng |
| Ảnh bìa ít màu | Dùng màu trung tính. Studio đổi được |
| Tên rất dài | Chữ tự nhỏ lại và xuống dòng, không bị cắt |

## 4. Bên trong site đại lý

```
Trang và API          nhận yêu cầu, kiểm tra dữ liệu, gọi nghiệp vụ
      |
Nghiệp vụ (core)      invitation | guest-response | media | agency | licensing
      |               không biết Next.js, CSDL hay thư viện ảnh
Cổng kết nối          PostgreSQL, kho ảnh, dịch vụ trung tâm

Mẫu thiệp             packages/templates, chỉ nhận dữ liệu đã xếp sẵn
```

Cách chia này đã có trong code và được giữ. Thay đổi lớn nằm ở `invitation`, `media` và `packages/templates`.

### 4.1 Dữ liệu nội dung thiệp

Một cấu trúc chung cho mọi mẫu, không chứa thông tin riêng của mẫu nào:

```ts
interface InvitationContent {
  schemaVersion: 1;
  couple: { bride: Person; groom: Person; weddingDate: string }; // YYYY-MM-DD
  events: CardEvent[];                 // 1–3 lễ
  message: string;                     // lời mời
  story: { heading: string; paragraphs: string[] } | null;
  photos: Photo[];                     // có thứ tự
  style: { mode: "photo" } | { mode: "preset"; id: string } | { mode: "custom"; accent: string };
  gift: GiftAccount[];                 // 0–2, nhà gái và nhà trai
  musicKey: string | null;
  show: { countdown: boolean; wishes: boolean; studio: boolean };
}
interface Person { name: string; father?: string; mother?: string }
interface CardEvent { label: string; startsAt: string; venue: string; address: string; mapUrl?: string }
interface Photo {
  assetId: string;
  role?: "cover" | "bride" | "groom";  // không có role thì thuộc album
  caption?: string;
  focus?: { x: number; y: number };    // 0–1, điểm phải giữ khi cắt
  fit?: "cover" | "contain";           // contain là hiện trọn ảnh
}
```

- Ảnh tham chiếu bằng mã, không bằng đường dẫn. Không nhận ảnh từ website khác.
- Vị trí giữ gắn với **ảnh**, không gắn với ô của mẫu. Nhờ vậy đổi mẫu không mất chỉnh sửa.
- Tối đa một ảnh cho mỗi vai trò. Phần không có dữ liệu thì tự ẩn, nên `show` chỉ có ba công tắc.
- Tên mỗi người chỉ lưu ở `couple`. Hiện nay tên bị lưu ở hai nơi.

### 4.2 Hồ sơ mẫu

Mỗi mẫu khai báo những gì mình cần bằng dữ liệu, đặt cạnh giao diện:

```ts
interface TemplateManifest {
  id: string;            // "mot-net"
  version: number;       // tăng khi đổi bố cục
  name: string;
  album: { max: number; patterns: Pattern[] };
  presets: Preset[];     // đúng 3 bộ màu
}
type Pattern = string;   // "P" khung dọc 3:4, "L" khung ngang 4:3; "LPP" là một ngang, hai dọc
```

Mẫu nào cũng phải có khuôn `"P"` và `"L"`, để số ảnh nào cũng xếp được. Áp vào sáu mẫu:

| Mẫu | Một khuôn là | Khuôn | Tối đa (số khởi điểm) |
|---|---|---|---|
| Khối màu | Một hàng ảnh so le | P, L, PP, LPP, PPL | 20 |
| Thư son | Một hàng ảnh | P, L, PP, LPP, PPL | 18 |
| Xếp lớp | Một hàng ảnh trong lớp | P, L, PP, LL, LPP, PPL | 18 |
| Một nét | Một đoạn đường vẽ | P, L, PP, LPP | 16 |
| Song hành | Hai làn ảnh ngược chiều | P, L, PP, LPP, PPL | 20 |
| Chạm | Một dải ảnh trượt ngang | P, L | 24 |

Quyền dùng, giá và trạng thái bán **không** nằm trong hồ sơ này mà ở dịch vụ trung tâm, nên đổi giá không phải cập nhật phần mềm.

### 4.3 Bộ xếp thiệp

Một hàm thuần, chạy ở máy chủ, dùng chung cho xem trước và khách mời:

```ts
composeCard(content, assets, manifest): CardView
```

**Xếp album**
1. Phân loại từng ảnh theo rộng/cao: từ 1,15 trở lên là ngang; từ 0,87 trở xuống là dọc; ở giữa là vuông, vào khung nào cũng được.
2. Giữ thứ tự ảnh, chọn chuỗi khuôn có tổng điểm phạt thấp nhất: ảnh sai chiều khung phạt 100, lặp khuôn liền trước 0,3, khuôn một ảnh 0,2.
3. Ảnh vượt `max` được trả về trong danh sách riêng để màn hình tạo thiệp báo.

**Cắt ảnh:** đặt điểm giữ vào giữa khung, không vượt mép ảnh. Khi chưa ai chọn, điểm giữ là giữa chiều ngang và 30% từ trên xuống với ảnh dọc, 40% với ảnh ngang. Gọi `k` là tỉ lệ ảnh chia tỉ lệ khung. Nếu `k > 1` thì `object-position-x = clamp((x·k − 0,5) / (k − 1))`. Nếu `k < 1` thì làm tương tự theo chiều dọc với `1/k`.

**Màu:** tính từ ảnh bìa lúc tải lên, bỏ sắc da và vùng gần như không màu. Dưới 12% điểm ảnh có màu thì dùng màu trung tính. Kết quả gồm ba màu: đậm, nhạt, vừa. Màu studio tự nhập được chỉnh độ sáng về cùng mức với màu lấy từ ảnh.

**Đã thử nhanh trên máy ngày 31/12/2026:**

| Ý tưởng | Kết quả |
|---|---|
| Xếp 0–40 ảnh ngẫu nhiên, 40.000 lượt, hai bộ khuôn | Không mất, thừa hay lệch chiều ảnh nào |
| Tự tìm điểm giữ bằng chế độ `attention` của sharp | **Loại.** Khoảng một nửa trong 24 ảnh bị cắt vào đầu, có ảnh mất hẳn mặt |
| Điểm giữ mặc định 30%/40% | 24/24 ảnh giữ được mặt, kể cả khi cố tình cắt ngược chiều |
| Chữ màu đậm trên trắng và trên nền nhạt, đủ 360 sắc | Tương phản thấp nhất 7,6 và 6,9; mức cần là 4,5 |

24 ảnh thử đều có người ở gần giữa. Ảnh lệch hẳn một bên vẫn cần studio bấm chọn điểm giữ. Nhận diện khuôn mặt tự động để sau chạy thử, nếu studio phải sửa tay nhiều.

### 4.4 Cấu trúc thư mục mẫu

```
packages/templates/src/
  kit/        khung ảnh, biến màu, hiệu ứng xuất hiện
  blocks/     lịch, đếm ngược, bản đồ, mừng cưới, xác nhận, lời chúc, nhạc, chân thiệp
  khoi-mau/   manifest.ts  index.tsx  style.css
  mot-net/    ...
  catalog.ts  danh sách mẫu, tải từng mẫu khi cần
```

- **Khối dùng chung** giữ phần xử lý và khả năng tiếp cận; mẫu chỉ đổi kiểu dáng qua biến màu, font và lớp CSS. Sửa lỗi xác nhận tham dự một lần là mọi mẫu được sửa.
- Mẫu chỉ nhận `CardView`. Không đọc CSDL, không tự tính màu, không tự chọn ảnh.
- Khách chỉ tải mã của mẫu mình đang xem.
- Font đặt trong hệ thống, đủ dấu tiếng Việt, không gọi Google Fonts.

**Luật bố cục rút ra từ ba bản phác:**
1. Chiều cao thiệp do nội dung quyết định. Bản phác Một nét đang vẽ trên khung cao cố định 3.330 px, nên khi làm thật phải chia nét vẽ thành đoạn theo từng phần. Mỗi đoạn vào và ra ở cùng một vị trí để nối liền.
2. Hình bám theo dữ liệu phải tính từ dữ liệu, ví dụ vòng khoanh ngày cưới hiện đang đặt sẵn ở ô 20.
3. Không đặt chữ lên ảnh. Không cần ảnh tách nền.
4. Tắt chuyển động thì vẫn thấy đủ nội dung.

### 4.5 Bản nháp, bản xuất bản, phiên bản mẫu

| Dữ liệu | Ý nghĩa |
|---|---|
| `draft` | Nội dung đang sửa |
| `revision` | Số lần lưu. Lưu dựa trên bản cũ thì bị từ chối và báo “Thiệp vừa được người khác sửa” |
| `published` | Bản chốt đầy đủ: nội dung, bảng màu, mã mẫu kèm phiên bản |

- Trang thiệp, ảnh chia sẻ, hạn nhận phản hồi và trang Cặp đôi đều đọc từ `published`.
- Mẫu đổi bố cục thì tăng `version` và giữ cả bản cũ. Thiệp đã xuất bản giữ phiên bản cũ đến khi studio bấm cập nhật.
- Khi khởi động, site đối chiếu mẫu đang dùng với mẫu có trong phần mềm. Thiếu thì báo không khỏe để dừng đợt cập nhật. Không thay ngầm bằng mẫu khác.
- Danh sách khách lưu riêng, không ghi cùng nội dung thiệp.

### 4.6 Ảnh

```
Chọn nhiều ảnh → kiểm tra loại, cỡ, hạn mức → xoay đúng chiều, xóa dữ liệu vị trí chụp
→ lưu bản gốc tối đa 2560 px và các bản 480, 960, 1600 px → ghi kích thước, màu vào CSDL
```

- Nhận JPG, PNG, WebP, tối đa 25 MB mỗi ảnh và 60 ảnh mỗi thiệp (số khởi điểm). Thư viện hiện tại không đọc được HEIC của iPhone, nên báo rõ cách đổi sang JPG. Cần thử tải ảnh từ iPhone và Samsung thật.
- Ảnh hỏng một tấm không làm hỏng cả lượt tải.
- Không xóa được ảnh đang dùng trong bản nháp hoặc bản đã xuất bản.
- Dung lượng cộng từ CSDL thay vì quét ổ đĩa mỗi lần tải.
- Chỉ đại lý tải ảnh. Ảnh nhận qua Zalo thường bị nén, nên cảnh báo ảnh nhỏ cần nói rõ là hãy xin ảnh gốc.
- Ảnh chia sẻ Zalo: ảnh một bên, tên và ngày trên khối màu một bên. Đường dẫn có mã theo nội dung, để cập nhật thiệp thì ứng dụng chat nhận ra ảnh mới.

### 4.7 Màn hình tạo thiệp

- Biểu mẫu dựng theo `InvitationContent`, **giống nhau cho mọi mẫu**. Hồ sơ mẫu chỉ cho biết ba bộ màu và số ảnh tối đa.
- Tự lưu bản nháp sau khi ngừng gõ một giây.
- Khung xem trước mở đúng trang thiệp thật ở chế độ nháp, không dựng giao diện xem trước riêng.
- Đổi mẫu thì xem trước đổi ngay và giữ mọi nội dung.

## 5. Dữ liệu

**Site đại lý (PostgreSQL).** Bảng nào cũng có `agency_id`. Chỉ ghi phần thay đổi:

| Bảng | Thay đổi |
|---|---|
| `invitations` | Thêm `draft`, `revision`, `published`, `review_token`, `review_expires_at`. Bỏ `config`; `template_id` thành mã kèm phiên bản |
| `couples` | Gộp vào nội dung thiệp, chỉ giữ `contact`. Ngày cưới có cột riêng ở `invitations` để sắp xếp |
| `media_assets` | Mới: kích thước, dung lượng, các phiên bản ảnh, bảng màu |
| `entitlement_snapshot` | Mới: gói, hạn, mẫu được dùng và nguồn của mẫu ngoài gói, lúc lấy gần nhất |
| `agency_profile` | `enabled_templates` thành `hidden_templates`; thêm `contact` (điện thoại, Zalo, địa chỉ, Facebook) |
| `guests`, `guest_responses`, `view_events`, `invitation_summary`, `site_pages`, `contact_leads` | Giữ; thêm các trường trong [từ điển dữ liệu](BA/08-Data-Dictionary.md) |

**Trung tâm (D1):** `agencies` (gồm mã và gói), `templates`, `collections`, `template_collections`, `purchase_requests`, `entitlements`, `payment_account`. Số lượt tặng đã dùng đếm từ `entitlements`, không lưu riêng.

Chưa có dữ liệu khách thật, nên không cần chuyển đổi từ cấu trúc cũ. Từ lần đổi sau, mỗi `schemaVersion` có một hàm nâng cấp chạy khi đọc.

## 6. Kết nối chính

| Kết nối | Ai gọi | Ghi chú |
|---|---|---|
| `PUT /api/admin/invitations/{id}/draft` | Studio | Gửi kèm `revision` |
| `POST /api/admin/invitations/{id}/publish` | Studio | Kiểm tra đủ hai tên, một lễ đủ thông tin, ảnh bìa |
| `POST /api/admin/invitations/{id}/media` | Studio | Mỗi yêu cầu một ảnh |
| `POST /api/admin/invitations/{id}/review-link` | Studio | Tạo link xem thử 30 ngày, thay link cũ |
| Trang `/xem-thu/{token}` | Cặp đôi | Chỉ đọc bản nháp. Không có kết nối ghi nào cho cặp đôi |
| Trang `/mau-thiep/{id}` | Cặp đôi | Chạy mẫu thật với nội dung và ảnh mẫu |
| `POST /api/invitations/{slug}/rsvp`, `/wish` | Khách | Giới hạn lượt theo quy tắc hiện có |
| `POST /api/invitations/{slug}/gift` | Khách | Chỉ trả số tài khoản khi khách bấm |
| `GET /v1/entitlements` | Site đại lý | Mã license trong header, không trên đường dẫn |
| `/v1/admin/*` | Site chính | Mã quản trị |

## 7. Yêu cầu xuyên suốt

| Nhóm | Mức cần đạt |
|---|---|
| Tốc độ | Lighthouse di động từ 90. Trước khi khách bấm mở, tải tối đa 500 KB gồm cả ảnh bìa (số khởi điểm). Bản đồ và nhạc chỉ tải khi bấm |
| Chuyển động | Không giật khi giả lập máy chậm 4 lần |
| Tiếp cận | Chữ tương phản từ 4,5; dùng được bằng bàn phím; có chế độ giảm chuyển động |
| Riêng tư | Không cho công cụ tìm kiếm lập chỉ mục; đường dẫn có phần ngẫu nhiên; số tài khoản không nằm trong mã trang |
| Hết hạn | Khách vẫn xem được thiệp. Chỉ khóa quản trị và phản hồi theo BR15 |
| Mất kết nối trung tâm | Dùng quyền đã lưu tối đa 30 ngày, kể cả sau khi khởi động lại |

**Mỗi mẫu phải qua bộ thử tự động trước khi đưa bạn duyệt:** 4 bộ ảnh; album 0, 1, 2, 7, 30 ảnh; toàn ảnh ngang; toàn ảnh dọc; tên rất dài; thiếu cha mẹ; 1 và 3 lễ; màn hình 320, 390, 1280 px. Đạt khi không tràn ngang, không ô trống, không cắt chữ và đủ mọi phần đang bật.

## 8. Triển khai và vận hành

- **Một cổng vào chung** (Caddy) cho cả máy chủ, một PostgreSQL chung với CSDL và tài khoản riêng cho từng đại lý.
- **Một phiên bản phần mềm** cho mọi đại lý. Cập nhật site thử trước, rồi site đại lý.
- **Sao lưu mỗi đêm** cả CSDL và ảnh. Không tìm thấy thư mục ảnh thì phải báo lỗi. Khôi phục thử trước khi chạy thử.
- **Theo dõi:** site có mở được không, tuổi bản sao lưu, dung lượng ổ đĩa, lần cuối lấy được quyền.

Chạy thử cần một máy chủ với hai site: site thử và site của studio.

## 9. Bản thử nghiệm hiện tại lệch ở đâu

Tìm thấy khi đọc code ngày 31/12/2026, chưa chạy thử để tái hiện từng lỗi. Đợt 1 đã sửa cả danh sách; riêng cổng vào, sao lưu, font và lệnh tạo site chưa chạy trên máy chủ thật.

| Mức | Vấn đề | Chỗ | Hướng xử lý |
|---|---|---|---|
| Cao | Khách mở link riêng làm hệ thống ghi lại **toàn bộ** thiệp. Nếu studio lưu đúng lúc đó, nội dung vừa sửa có thể mất | `guest-response/use-cases.ts`, `RecordView` | 4.5, chỉ ghi giờ mở của khách |
| Cao | Sao lưu tìm ảnh ở thư mục khác với nơi lưu ảnh, không thấy thì **bỏ qua im lặng** | `infra/scripts/backup.sh` | Mục 8 |
| Cao | Khởi động lại đúng lúc mất kết nối trung tâm thì site bị coi là hết hạn | `adapters/license.ts` | Lưu quyền vào CSDL |
| Cao | Mỗi đại lý có một cổng vào riêng chiếm cùng cổng mạng, nên một máy chủ chỉ chạy được một đại lý | `infra/docker-compose.prod.yml` | Mục 8 |
| Cao | Site hết hạn và quá hạn phản hồi thì khách **không xem được thiệp**, trái BR15 | `thiep/[slug]/page.tsx` | Chỉ đóng phản hồi |
| Vừa | Sửa thiệp đã gửi thì khách thấy ngay cả nội dung dở dang | `invitations/[id]/actions.ts` | 4.5 |
| Vừa | Không tìm thấy mẫu thì tự đổi sang mẫu “Cổ điển” | `thiep/[slug]/page.tsx` | 4.5 |
| Vừa | Ảnh là danh sách đường dẫn dán tay; mẫu Đỏ Son ngầm hiểu hai ảnh đầu album là chú rể và cô dâu | `template-config.schema.ts`, `red-vow.tsx` | 4.1 |
| Vừa | Máy chủ không cài font, chữ trên ảnh chia sẻ có thể không hiện | `Dockerfile`, `og-image.ts` | Kèm font, kiểm tra trên máy chủ thật |
| Vừa | Lệnh tạo site chưa có phần tạo CSDL và chạy site thật, kể cả khi bật chế độ thật | `provisioner/src/cli.ts` | Làm ở đợt 1 |

## 10. Quyết định và lý do

| Quyết định | Đã cân nhắc | Vì sao chọn |
|---|---|---|
| Nội dung chung cho mọi mẫu | Mỗi mẫu một biểu mẫu riêng | Đổi mẫu không mất dữ liệu, không phải làm lại màn hình cho từng mẫu |
| Tự xếp ảnh theo khuôn | Kéo thả tự do; ô ảnh cố định | Kéo thả chậm và dễ xấu. Ô cố định vỡ khi thiếu hoặc thừa ảnh |
| Bấm chọn điểm giữ | Tự nhận diện mặt ngay | Mặc định đã đủ tốt với ảnh thử |
| Mẫu nằm trong phần mềm | Mẫu dạng dữ liệu tải từ xa | Chuyển động như lật album cần code. Đổi lại, mẫu mới cần một lần cập nhật |
| Chốt bản đầy đủ khi xuất bản | Lưu toàn bộ lịch sử sửa | Một nháp và một bản chốt là đủ. Chưa ai cần xem lịch sử |
| Dữ liệu gốc ở dịch vụ trung tâm | Lưu ở site chính rồi đồng bộ | Bớt một chỗ có thể lệch dữ liệu |
| Đại lý sửa và xuất bản, cặp đôi chỉ xem | Cặp đôi tự sửa và xuất bản | Đại lý bán dịch vụ trọn gói và chịu trách nhiệm nội dung. Ít phần phải xây hơn. Chốt ngày 31/12/2026 |
| Mỗi đại lý một site | Một hệ thống chung nhiều đại lý | Đã chốt. Xem lại khi có 20 đại lý |

## 11. Rủi ro cần kiểm tra sớm

1. **Next.js có tách được mã và CSS theo từng mẫu không.** Đo ngay ở mẫu đầu tiên. Không được thì mỗi mẫu có đường dẫn dựng riêng.
2. **Lật trang 3D trong Zalo trên Android đời thấp.** Thử trên máy thật; có bản chuyển trang phẳng để thay.
3. **Tải 30 ảnh một lúc:** mạng chậm, ảnh HEIC, ảnh máy ảnh rất nặng.

## 12. Thứ tự làm

Thiết kế đi trước, code chỉ bắt đầu sau Cổng 4.

| Bước | Việc | Xong khi |
|---|---|---|
| Bây giờ | Duyệt tài liệu này | Bạn đồng ý |
| Thiết kế 1 | Bản mẫu màn hình tạo thiệp có tải ảnh, chọn vai trò, điểm giữ, đổi mẫu | Bạn tự thả ảnh thật vào và thấy thiệp thay đổi |
| Thiết kế 2 | Hoàn thiện Một nét, Khối màu và các mẫu được duyệt thêm theo mục 4 | Qua bộ thử ở mục 7 |
| Code đợt 1 | Nền: dữ liệu nội dung, nháp và xuất bản, link xem thử, ảnh, bộ xếp thiệp, cổng vào chung, sao lưu, các lỗi mức Cao | Tạo và gửi thiệp cho 3 người bằng một mẫu |
| Code đợt 2 | Dịch vụ trung tâm, gói và quyền dùng mẫu, trang thiệp mẫu trên website đại lý | Đổi gói, site đại lý đổi mẫu trong 5 phút |
| Code đợt 3 | Các mẫu chạy thử còn lại | Mở tốt trên iPhone, Android, Zalo |
| Code đợt 4, 5 | Như [lộ trình](LO-TRINH-RESEARCH-DEN-RELEASE.md) | Như lộ trình |

Phần nền chuyển lên trước so với lộ trình cũ, vì mẫu nào cũng đứng trên nó.
