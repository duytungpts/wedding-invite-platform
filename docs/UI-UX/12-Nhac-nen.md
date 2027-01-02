# Nhạc nền

## Ba bản nhạc

| Tên trong trang sửa | Mẫu dùng sẵn | Dài | Nguồn bài |
|---|---|---|---|
| Nắng sớm, guitar | Khối màu, Xếp lớp | 1 phút 09 | Claude viết mới cho dự án |
| Prelude, piano | Một nét, Song hành | 1 phút 45 | Prelude Đô trưởng BWV 846, J. S. Bach, mất 1750 |
| Canon, piano | Chạm, Thư son | 1 phút 20 | Canon Rê trưởng, Johann Pachelbel, mất 1706 |

## Bản quyền

- Hai bài cổ điển đã hết thời hạn bảo hộ. Bản chuyển soạn được viết lại, không chép từ bản của người khác.
- Âm thanh do máy tính tổng hợp bằng [tao_nhac.py](assets/nhac/tao_nhac.py). Không dùng bản thu hay mẫu tiếng nhạc cụ của ai.
- Bốn file cũ trong `apps/web/public/music` không dùng để bán: ba file chỉ dài 4 giây, file `red-vow.mp3` chưa có hồ sơ nguồn gốc.
- Nếu muốn tiếng đàn thật, cần mua bản thu có giấy phép thương mại cho phép dùng trong sản phẩm bán lại.

## Cách hoạt động

- Nhạc chỉ tải và phát sau lần chạm đầu tiên của khách. Trình duyệt chặn nhạc tự phát, và cuộn không được tính là chạm.
- Nút bật tắt luôn ở góc trên bên phải. Khách đã tắt thì nhạc không tự bật lại.
- Khách chuyển sang ứng dụng khác thì nhạc dừng, quay lại thì phát tiếp.
- Studio chọn trong trang sửa thiệp: theo mẫu, một trong ba bản, hoặc không có nhạc. Không cho tải nhạc lên, để tránh vi phạm bản quyền.
