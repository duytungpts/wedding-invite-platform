# Nguồn ảnh thử mẫu

Bốn bộ ảnh giả, mỗi bộ 6 ảnh, dùng để thử một mẫu thiệp với nhiều kiểu chụp. Tất cả tạo bằng FLUX.2 klein trên máy, từ hai nhân vật `demo/TTDN_FEMALE_01.png` và `demo/TTDN_MALE_01.png`. Không có ảnh khách thật.

| Bộ | bia | dau | re | ngang | tran | om |
|---|---|---|---|---|---|---|
| `vay` (váy cưới, vest) | v-bia_2 | v-dau_2 | v-re_1 | v-ngang_2 | v-tran_2 | v-om_1 |
| `bien` (bãi biển) | b-bia_1 | b-dau_2 | b-re_2 | b-ngang_2 | b-tran_2 | b-om_1 |
| `sen` (áo dài sáng) | Lấy từ [Đầm sen](../dam-sen/NGUON-ANH.md) | | | | | |
| `ao-dai` (áo dài đỏ) | Lấy từ bộ ảnh của Thư son | | | | | |

Số cuối tên ảnh là seed. Trong lệnh dưới, `r` nhận tên, rộng, cao, ảnh tham chiếu, câu lệnh.

## Câu lệnh ảnh bìa

```sh
. ./shots.sh
B=ref/FEMALE_m.png,ref/MALE_m.png,ref/FEMALE_b.png,ref/MALE_b.png
K="Their faces, gentle smiles and hairstyles are identical to images 1 and 2: her loose dark updo with face-framing strands, his messy wavy black hair. Image 3 and image 4 show the same woman and man at full length for body proportions only."
SEEDS="1 2"
r v-bia 864 1152 $B "Professional wedding photograph, 85mm lens, of the woman from image 1 and the man from image 2 standing close together, looking at the camera. She wears an elegant white satin wedding gown with long lace sleeves and a modest neckline, a long tulle veil, and holds a small white bouquet. He wears a classic black tuxedo with a black bow tie and white shirt. Plain light grey seamless studio background, bright soft high-key light. Framed from the knees up with space above their heads. $K No text."
r b-bia 864 1152 $B "Professional wedding photograph of the woman from image 1 and the man from image 2 standing close together barefoot on a sunny sandy beach, looking at the camera. She wears a simple flowing white long-sleeved chiffon wedding dress with a modest neckline. He wears a sand-beige linen suit with an open-collar white shirt. Bright turquoise sea and clear blue sky behind them, airy bright daylight. Framed from the knees up with space above their heads. $K No text."
```

## Câu lệnh các ảnh còn lại

```sh
. ./shots.sh
SEEDS="1 2"
C="The bride is the woman from image 1 and the groom is the man from image 2, with identical faces and hairstyles: her loose dark updo with face-framing strands, his messy wavy black hair. They wear exactly the clothes shown in image 3."
go(){ k=$1;A=$2;BG=$3;Z="$4 Realistic skin and hands, fine detail. No text."
r $k-dau 864 1152 $F,$A "Waist-up portrait of only the bride, one person, looking at the camera with a gentle smile. She is the woman from image 1 with identical face and hair, wearing the wedding dress from image 2. $BG $Z"
r $k-re 864 1152 $M,$A "Waist-up portrait of only the groom, one person, looking at the camera with a gentle smile, one hand adjusting his jacket. He is the man from image 1 with identical face and hair, wearing the suit from image 2. $BG $Z"
r $k-ngang 1152 864 $F,$M,$A "Horizontal photo: the bride and groom walk hand in hand towards the camera, laughing and looking at each other, both fully visible in the middle with space around. $BG $C $Z"
r $k-tran 864 1152 $F,$M,$A "The bride and groom face each other in profile, foreheads touching, eyes closed, smiling softly. $BG $C $Z"
r $k-om 864 1152 $F,$M,$A "The groom hugs the bride from behind, both laughing happily, waist-up. $BG $C $Z"; }
go v shot/v-bia_2.png "Plain light grey seamless studio background." "Professional wedding photograph, bright soft high-key studio light."
go b shot/b-bia_1.png "Sunny sandy beach with bright turquoise sea and clear blue sky." "Professional wedding photograph, airy bright daylight."
```
