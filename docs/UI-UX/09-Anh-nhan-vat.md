# Ảnh cặp đôi cho các mẫu thiệp

**Quy tắc (chốt 31/12/2026):** mọi ảnh cặp đôi trong mẫu thiệp được tạo từ hai nhân vật cố định. Không dùng ảnh người từ Unsplash hay nguồn khác.

- Cô dâu: [TTDN_FEMALE_01.png](../../demo/TTDN_FEMALE_01.png)
- Chú rể: [TTDN_MALE_01.png](../../demo/TTDN_MALE_01.png)

## Cách tạo cho mẫu mới

1. Tạo ảnh đôi trước từ hai ảnh nhân vật, chọn một tấm làm chuẩn trang phục.
2. Mỗi cảnh sau gửi kèm ảnh mặt gốc và tấm chuẩn đó. Ảnh mặt gốc luôn đứng trước.
3. Tạo ít nhất 2 phương án mỗi cảnh, loại tấm sai tay, sai hướng nhìn hoặc có người trùng mặt.

## Công cụ đã thử (31/12/2026)

Chạy trên máy, thư mục `D:\AI\flux2-klein`: stable-diffusion.cpp bản master-1352, FLUX.2 klein 4B Q8 và Qwen3-4B Q4 (hai mô hình đều Apache 2.0). Cài đặt: 864 × 1152, 4 bước, cfg 1.0, tắt `--vae-tiling` vì bật lên làm da và nền ngả màu. Mỗi ảnh mất khoảng 30 đến 45 giây khi card đồ họa trống.

**Đã chọn ảnh A ngày 31/12/2026.** Ba phương án nằm trong [assets/anh-doi](assets/anh-doi/so-sanh.png): A (seed 55, 4 ảnh tham chiếu), B (seed 55, 2 ảnh mặt), C (seed 62, 4 ảnh tham chiếu). Mô tả đã dùng (A và C thêm một câu cho hai ảnh toàn thân):

> Professional wedding photograph, 85mm lens, of the woman from image 1 and the man from image 2 standing side by side, close together, looking at the camera. Their faces, gentle closed-mouth smiles and hairstyles are identical to images 1 and 2: her loose updo with face-framing strands, his messy wavy black hair. Fair natural warm skin with fine skin texture. She wears a lacquer red silk Vietnamese ao dai with a high mandarin collar, long sleeves down to the wrists and delicate gold embroidered flowers across the chest, one small red flower in her hair, and holds a small bouquet of white lilies and pink tulips. He wears a matching lacquer red silk Vietnamese ao dai, a long tunic reaching below the knees, with a high mandarin collar and the same gold embroidered flowers on the chest. Framed from the knees up with space above their heads. Plain light grey studio background, soft even daylight.

## Ảnh đã dùng cho mẫu Thư son

Phần trong ngoặc vuông được thay bằng đoạn tương ứng:

- **cô dâu** (tham chiếu: mặt cô dâu, trang phục cắt từ ảnh A): The bride is the woman from image 1: identical face, gentle smile, loose dark updo with face-framing strands, one small red flower in her hair. She wears the red silk Vietnamese ao dai with high mandarin collar and gold embroidered flowers shown in image 2.
- **chú rể** (tham chiếu: mặt chú rể, trang phục cắt từ ảnh A): The groom is the man from image 1: identical face, messy wavy black hair. He wears the red silk Vietnamese ao dai with high mandarin collar and gold embroidered flower shown in image 2.
- **cả hai** (tham chiếu: hai ảnh mặt và ảnh A): The bride is the woman from image 1 and the groom is the man from image 2, with identical faces and hairstyles: her loose dark updo with face-framing strands and one small red flower, his messy wavy black hair. Both wear the matching long red silk Vietnamese ao dai with high mandarin collars and gold embroidered flowers shown in image 3.
- **chung**: Professional wedding photograph, natural light, realistic skin and hands. No text.

| Tệp | Kích thước | Seed | Mô tả đã dùng |
|---|---|---|---|
| doi | 864 × 1152 | 55 | Ảnh A, mô tả ở trên |
| co-dau | 960 × 960 | 2 | Head and shoulders portrait of a bride. [cô dâu] She looks at the camera. Space above her head. Plain light grey studio background. [chung] |
| chu-re | 864 × 1120 | 2 | Head and shoulders portrait of a groom. [chú rể] Soft closed-mouth smile, looking at the camera. Space above his head. Plain light grey studio background. [chung] |
| cai-hoa | 896 × 1040 | 2 | Waist-up photo of a bride touching the red flower in her hair with one raised hand, looking away to the side with a happy smile. [cô dâu] Cream draped curtain behind her. [chung] |
| cam-hoa | 896 × 992 | 2 | Waist-up photo of a bride holding a bouquet of white lilies and pink tulips at her waist with both hands. [cô dâu] Behind her, softly blurred red and white flower arrangements and cream drapes. [chung] |
| ben-hoa | 800 × 1136 | 1 | Three-quarter length photo of a bride and groom standing hand in hand beside an arch of red roses and green leaves with cream drapes, smiling at the camera. [cả hai] [chung] |
| ruoc-dau | 1200 × 800 | 1 | At the flower-decorated doorway of a Vietnamese family house, the groom on the left hands a bouquet of white lilies to the bride on the right. They look at each other and smile. [cả hai] A few adult relatives in cream ao dai softly out of focus in the background. [chung] |
| gia-tien | 800 × 1200 | 11 | Profile view photo. The bride and the groom stand shoulder to shoulder, both facing to the left in the same direction, both turned towards a dark wooden Vietnamese ancestral altar with lit candles, incense and fruit at the left edge of the picture. The groom is nearer the altar and the bride is behind him, closer to the camera. Both press their palms together in front of their chests, eyes lowered. [cả hai] Warm candle light. [chung] |
| khach | 1120 × 800 | 12 | Group photo. The bride and groom in red stand in the centre, laughing. Around them are four adult friends in plain cream white ao dai without embroidery: on the left a man with short cropped hair and glasses and a woman with a black bob haircut, on the right a woman with long straight hair and a heavier man with a round face and buzz cut. [cả hai] Behind them a backdrop of red and white flowers. [chung] |
| hon | 800 × 1200 | 13 | Outdoor photo. The tall groom bends down and kisses the top of the bride's forehead at her hairline; his lips touch her forehead, her face is below his chin. Her eyes are closed and she smiles; she faces the camera slightly. She holds a bouquet of white lilies. [cả hai] Blurred hands of adult guests hold up red envelopes around them, bright daylight. [chung] |
| cau-thang | 800 × 1200 | 1 | Photo from a high angle of the bride and groom sitting close together on the steps of an old Vietnamese terrazzo staircase with a wooden handrail, looking at each other. [cả hai] A plain pale pink wall fills the upper half of the picture. [chung] |
| nam-tay | 832 × 1040 | 13 | Close-up photo from the side: a man and a woman stand next to each other seen from waist to thigh, holding hands between them. Exactly two hands are visible: her slender left hand clasped in his larger right hand, hanging down naturally at their sides. A thin gold ring on her finger. No faces. Both wear the red silk ao dai from image 1. Softly blurred green garden background. [chung] |
| ket | 800 × 1200 | 2 | Black and white photograph. Dark silhouettes of the bride and groom facing each other in profile, foreheads almost touching, holding hands, in front of a tall bright window in a dark room. [cả hai] High contrast backlight, monochrome. [chung] |

Hoa và cánh hoa hiện có được giữ lại vì không có người.

## Mười bảy bộ ảnh của trang mẫu (02/01/2027)

Mỗi mẫu một bộ riêng 9 ảnh: bìa, cô dâu, chú rể, 2 ảnh ngang, 4 ảnh dọc. Bốn bộ cũ (áo dài đỏ, váy cưới, biển, đầm sen) vẫn để khách đổi thử.

- **Công cụ:** ImageGen có sẵn trong Codex, đăng nhập bằng tài khoản ChatGPT. Mỗi ảnh gửi kèm hai ảnh nhân vật, từ ảnh thứ hai trở đi kèm thêm ảnh bìa của bộ để giữ trang phục.
- **Mô tả từng cảnh:** [assets/bo-anh-mau.mjs](assets/bo-anh-mau.mjs).
- **Ảnh gốc PNG:** `.data/anh-mau-goc/` trên máy của chủ dự án, không đưa vào git (khoảng 380 MB). Ảnh dùng trên web nằm ở `apps/web/public/mau-anh`, bản nhỏ ở `nho/`.
- **Model gọi ImageGen:** model nhẹ dùng được và tốn ít lượt hơn khoảng một nửa, nhưng phải ghi rõ `num_last_images_to_include`, nếu không mặt sẽ lệch.
- **Thêm ảnh xong:** chạy `scripts/sample-photos.ts` trong `apps/web`, rồi `e2e/chup-mau.mjs` cho mẫu đó.

Mẫu nào dùng bộ nào: `OWN_SETS` trong `apps/web/src/lib/sample-card.ts`.

## Kiểm tra trước khi đưa vào thiệp

- Mặt giống ảnh gốc khi đặt cạnh nhau; không trẻ đi, không đổi kiểu tóc.
- Đủ năm ngón, tay nắm tự nhiên; hai áo cùng màu và họa tiết giữa các ảnh.
- Không có chữ lạ trên phông nền hoặc bao lì xì.
- `doi`, `co-dau`, `chu-re` tách nền sạch ở phần tóc.
- Tên tệp đúng như bảng.

## Trước khi phát hành

- Ghi lại công cụ đã dùng và xác nhận điều khoản cho phép dùng thương mại.
- Xác nhận nguồn của hai ảnh nhân vật. Nếu dựng từ người thật thì cần văn bản đồng ý của họ.
- Ghi rõ trên trang mẫu rằng đây là ảnh minh họa, không phải khách hàng thật.
