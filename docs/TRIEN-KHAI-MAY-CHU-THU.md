# Đưa lên máy chủ thử

Viết ngày 01/01/2027, dành cho chủ dự án tự làm. Làm lần lượt từ trên xuống. Mỗi bước có dòng **Đúng khi**; chưa đúng thì dừng lại, đừng làm bước sau.

**Đã thử đến đâu:** bản đóng gói của site đã chạy được trên Windows với cơ sở dữ liệu trống, gồm tạo bảng, tạo tài khoản quản trị và nhận quyền từ trung tâm. **Chưa ai chạy** Docker, Caddy, sao lưu, khôi phục và Cloudflare. Lần đầu có thể vướng ở các phần này.

## Kết quả cuối cùng

| Phần | Chạy ở đâu |
|---|---|
| Dịch vụ trung tâm (gói, mẫu, đơn mua) | Cloudflare |
| Site chính, nơi bạn quản lý đại lý | Máy tính của bạn. Chưa cần đưa lên mạng khi mới có 1 đại lý |
| Site thử, sau đó là site của studio | Máy chủ thuê |

Khối lệnh ghi **Máy bạn** chạy trong PowerShell. Khối ghi **Máy chủ** chạy sau khi đã đăng nhập vào máy chủ. Chữ IN HOA là chỗ bạn thay bằng giá trị của mình.

## 0. Chuẩn bị

- [ ] **Commit và push toàn bộ thay đổi.** Máy chủ lấy phần mềm từ GitHub, phần chưa push sẽ không có trên đó.
- [ ] **Tài khoản Cloudflare**, bật xác thực hai bước.
- [ ] **Máy chủ** Ubuntu 24.04, chip x86 (amd64), từ 2 nhân, 4 GB RAM, 80 GB ổ đĩa. Chọn nơi đặt ở Việt Nam hoặc Singapore để khách mở nhanh.
- [ ] **Một tên miền** của bạn. Site thử dùng tên miền phụ, ví dụ `thu.TENMIEN.vn`. Site của studio sau này dùng tên miền của studio.
- [ ] **Phần mềm giữ mật khẩu** để cất các mã tạo ra bên dưới. Đừng gửi chúng qua chat hay ghi vào dự án.

## 1. Đưa dịch vụ trung tâm lên Cloudflare

**Máy bạn:**

```powershell
cd D:\Project\wedding-invite-platform\apps\license-worker
npx wrangler@latest login
npx wrangler@latest d1 create wedding-trung-tam
```

Lệnh cuối hỏi có tự thêm vào tệp cấu hình không: **chọn No**. Tệp đã có sẵn phần đó, thêm nữa sẽ bị trùng. Chép `database_id` in ra, thay cho `REPLACE_WITH_D1_DATABASE_ID` trong `wrangler.toml`. Mã này không phải bí mật, commit được.

```powershell
npx wrangler@latest d1 migrations apply wedding-trung-tam --remote
npx wrangler@latest deploy
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
npx wrangler@latest secret put ADMIN_API_TOKEN
```

- Lần deploy đầu, Cloudflare có thể hỏi bạn chọn tên cho địa chỉ `workers.dev`.
- Lệnh `node` in ra một mã ngẫu nhiên. Cất mã đó, rồi dán vào khi lệnh sau cùng hỏi.
- Ghi lại địa chỉ in ra khi deploy, dạng `https://wedding-license-worker.TEN.workers.dev`. Dưới đây gọi là ĐỊA_CHỈ_TRUNG_TÂM.

**Đúng khi:** mở `ĐỊA_CHỈ_TRUNG_TÂM/health` thấy `{"ok":true}`.

## 2. Nối site chính với trung tâm thật

1. Chép tệp `apps/ops/.env.local` thành `apps/ops/.env.may-ban.local` để sau này quay về bản chạy thử trên máy.
2. Sửa `apps/ops/.env.local`:

   ```
   CENTRAL_URL=ĐỊA_CHỈ_TRUNG_TÂM
   CENTRAL_ADMIN_TOKEN=mã vừa tạo ở bước 1
   OPS_ADMIN_TOKEN=mật khẩu vào site chính, từ 16 ký tự
   WEB_IMAGE=wedding-web:1
   ```

   Xóa dòng `SITE_PROTOCOL=http` nếu có.
3. **Máy bạn**, tại thư mục dự án:

   ```powershell
   pnpm --filter @wedding/ops build
   pnpm --filter @wedding/ops exec next start -p 3005
   ```

4. Mở http://localhost:3005, vào **Mẫu thiệp**. Sáu mẫu đang là Nháp, chuyển thành **Đang bán**.

**Cẩn thận ở trang Mẫu thiệp:** đây là dữ liệu thật. Mẫu đã bán không quay về nháp được, cũng không chuyển lên gói cao hơn được. Giữ quyền dùng đúng như đang có: Khối màu, Thư son, Xếp lớp là Basic; Một nét, Song hành, Nhung đen, Eternal Champagne, Seoul in Love, Hỷ Sự, Secret Garden, La Vie en Rose là Pro; Chạm, The Wedding Editorial, Our Little Film, Love Gazette, Mediterranean Summer, The White Symphony là Ultra.

**Đúng khi:** trang Mẫu thiệp hiện 7 mẫu, đều đang bán.

## 3. Chuẩn bị máy chủ

Đăng nhập bằng tài khoản `root` mà nhà cung cấp đưa: `ssh root@IP_MAY_CHU`.

### 3.1 Tài khoản làm việc, tường lửa, bộ nhớ đệm

**Máy chủ:**

```sh
apt update && apt upgrade -y && apt install -y git curl ca-certificates ufw restic unattended-upgrades
adduser wedding
usermod -aG sudo wedding
ufw allow OpenSSH && ufw allow 80/tcp && ufw allow 443/tcp && ufw enable
fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
timedatectl set-timezone Asia/Ho_Chi_Minh
```

Nếu nhà cung cấp có tường lửa riêng trên trang quản lý, mở cổng 22, 80 và 443 ở đó nữa.

### 3.2 Docker

Các lệnh này theo [hướng dẫn chính thức của Docker](https://docs.docker.com/engine/install/ubuntu/):

```sh
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
tee /etc/apt/sources.list.d/docker.sources <<END
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
END
apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
usermod -aG docker wedding
mkdir -p /srv/wedding/sites/caddy && chown -R wedding:wedding /srv/wedding
```

Gõ `exit`, rồi đăng nhập lại bằng `ssh wedding@IP_MAY_CHU`. **Từ đây trở đi luôn dùng tài khoản này.**

**Đúng khi:** `docker run --rm hello-world` in lời chào, không báo lỗi quyền.

### 3.3 Lấy phần mềm về

Nếu kho GitHub để riêng tư, tạo khóa chỉ đọc. **Máy chủ:**

```sh
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -N ""
cat ~/.ssh/id_ed25519.pub
```

Trên GitHub, vào kho, chọn **Settings → Deploy keys → Add deploy key**, dán dòng vừa in, **không** tích "Allow write access". Rồi:

```sh
git clone -b develop git@github.com:duytungpts/wedding-invite-platform.git ~/app
cd ~/app
ls -l infra/scripts
```

**Đúng khi:** ba tệp `.sh` đều có chữ `x` ở đầu dòng, dạng `-rwxr-xr-x`. Thiếu thì chạy `git config core.fileMode false && chmod +x infra/scripts/*.sh`.

### 3.4 Đóng gói site, bật cổng vào và cơ sở dữ liệu

**Máy chủ**, trong `~/app`:

```sh
docker build -t wedding-web:1 .
docker network create wedding
(umask 077; echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)" > /srv/wedding/server.env)
docker compose -p wedding-server --env-file /srv/wedding/server.env -f infra/docker-compose.server.yml up -d
docker ps
```

**Đúng khi:** `docker ps` có `wedding-postgres` (ghi *healthy*) và `wedding-caddy` (ghi *Up*, không phải *Restarting*).

Kiểm tra máy chủ gọi được trung tâm: `curl ĐỊA_CHỈ_TRUNG_TÂM/health`.

## 4. Tạo site thử

1. Ở nơi quản lý tên miền, thêm bản ghi **A** cho `thu` trỏ về IP máy chủ. Nếu tên miền nằm ở Cloudflare, chọn **DNS only** (đám mây xám). Bật đám mây cam thì phần mềm coi nhiều khách là một người, và chặn nhầm lượt gửi lời chúc.
2. Trên **máy bạn**, gõ `nslookup thu.TENMIEN.vn` cho đến khi thấy đúng IP máy chủ.
3. Ở site chính, chọn **Thêm đại lý**: tên "Studio thử", tên miền `thu.TENMIEN.vn`, email của bạn, gói **Ultra** để xem được cả 7 mẫu.
4. Trong trang đại lý vừa tạo, bấm **Chép lệnh**, rồi dán vào **máy chủ** tại `~/app`.
5. Lệnh in ra mật khẩu quản trị **một lần duy nhất**. Cất ngay. Hiện chưa có chức năng quên mật khẩu.
6. Ở site chính, bấm **Kiểm tra site**.

**Đúng khi:** cả ba dòng kiểm tra đều đạt, và bạn đăng nhập được ở `https://thu.TENMIEN.vn/admin`.

## 5. Kiểm tra trước khi cho studio dùng

Dùng ảnh bạn có quyền dùng và tên khách bịa. Chưa nhập khách mời thật.

### Trên điện thoại thật

Làm trên ít nhất một iPhone và một Android:

| Việc | Đạt khi |
|---|---|
| Tạo một thiệp, tải khoảng 15 ảnh chụp thật (cả dọc và ngang) | Ảnh đúng chiều, không mất mặt. Ảnh HEIC của iPhone sẽ bị từ chối và được nhắc đổi sang JPG |
| Gửi link xem thử qua Zalo, mở ngay trong Zalo | Thiệp hiện đủ, không có nút xuất bản hay sửa |
| Xuất bản, tạo link cho 3 khách, gửi qua Zalo | Tin nhắn hiện ảnh và tên cặp đôi, dấu tiếng Việt không lỗi |
| Mở từng link khách trong Zalo và Messenger | Đúng tên từng khách, nhạc chỉ phát sau khi bấm, cuộn mượt |
| Gửi lời chúc và trả lời tham dự, rồi trả lời lại | Trang quản trị hiện câu trả lời mới nhất, không bị tính hai lần |
| Gửi yêu cầu từ thiệp và từ trang Liên hệ | Mục Khách hỏi ghi đúng nguồn của từng người |
| Xem lần lượt cả 7 mẫu với cùng bộ ảnh đó | Không tràn ngang, không cắt chữ |

### Gói và mẫu

| Việc | Đạt khi |
|---|---|
| Tạo thêm một đại lý thử gói Basic bằng tên miền phụ thứ hai, rồi nâng lên Pro | Trong 5 phút, site đó có thêm Một nét và Song hành. Gói đã nâng thì chỉ hạ được khi gia hạn |
| Khóa một site thử, rồi mở lại | Khi khóa, studio không tạo được thiệp nhưng khách vẫn mở được thiệp cũ |
| Đăng nhập site thứ nhất, thử mở đường dẫn quản trị của một thiệp ở site thứ hai | Không xem được |

### Sức chịu và tốc độ

- Chạy `docker restart wedding-web-MA_DAI_LY`. Thiệp phải mở lại được sau khoảng một phút, ảnh còn nguyên.
- Khởi động lại cả máy chủ bằng `sudo reboot`. Mọi site phải tự chạy lại.
- Mở một thiệp bằng Chrome trên máy tính, chọn **Lighthouse → Mobile**. Mục tiêu từ 90 điểm về tốc độ.

Ghi lại lỗi kèm ảnh chụp, tên máy và ứng dụng đang mở, rồi gửi tôi sửa một lượt.

## 6. Sao lưu và khôi phục

**Bắt buộc xong trước khi có dữ liệu của cặp đôi thật.**

### 6.1 Nơi cất bản sao lưu

Trên Cloudflare, mở **R2**, tạo bucket tên `wedding-sao-luu` và một mã truy cập R2 có quyền đọc, ghi trên riêng bucket đó. Cloudflare có thể yêu cầu thêm thẻ thanh toán khi bật R2. Xem giá trên trang của họ trước khi bật.

**Máy chủ:** gõ `(umask 077; nano /srv/wedding/backup.env)` và điền:

```
RESTIC_REPOSITORY=s3:https://MA_TAI_KHOAN.r2.cloudflarestorage.com/wedding-sao-luu
RESTIC_PASSWORD=một mật khẩu dài do bạn tạo
AWS_ACCESS_KEY_ID=mã truy cập R2
AWS_SECRET_ACCESS_KEY=mã bí mật R2
AWS_DEFAULT_REGION=auto
```

**Cất `RESTIC_PASSWORD` ở nơi khác ngoài máy chủ.** Mất nó thì không mở được bản sao lưu nào. Sau đó chạy một lần:

```sh
set -a; . /srv/wedding/backup.env; set +a
restic init
~/app/infra/scripts/backup.sh --all
restic snapshots
```

**Đúng khi:** mỗi site có một dòng trong danh sách.

### 6.2 Chạy mỗi đêm

Gõ `crontab -e` và thêm một dòng:

```
0 2 * * * set -a; . /srv/wedding/backup.env; set +a; $HOME/app/infra/scripts/backup.sh --all >> /srv/wedding/backup.log 2>&1
```

Sáng hôm sau xem `tail /srv/wedding/backup.log`. Hiện chưa có tin báo khi sao lưu lỗi, nên mỗi tuần xem lại một lần.

### 6.3 Khôi phục thử

**Chỉ làm trên site thử.** Lệnh khôi phục ghi đè mọi dữ liệu hiện có của site đó. Xóa một thiệp hoặc sửa tên trước để thấy rõ kết quả.

```sh
cd ~/app
set -a; . /srv/wedding/backup.env; set +a
restic restore latest --tag agency:MA_DAI_LY --target ~/khoi-phuc
tar -cf ~/khoi-phuc.tar -C "$(dirname "$(find ~/khoi-phuc -name db.dump)")" db.dump media.tar.gz
infra/scripts/restore.sh MA_DAI_LY ~/khoi-phuc.tar --ghi-de
```

**Đúng khi:** dữ liệu trở về như lúc sao lưu và ảnh mở được. Xong thì xóa `~/khoi-phuc` và `~/khoi-phuc.tar`, vì trong đó có thông tin khách.

Dữ liệu ở trung tâm sao lưu riêng, mỗi tuần một lần trên **máy bạn**, trong `apps/license-worker`. Cất tệp này ngoài thư mục dự án vì có mã của các đại lý:

```powershell
npx wrangler@latest d1 export wedding-trung-tam --remote --output "$HOME\trung-tam.sql"
```

## 7. Theo dõi

- Đăng ký một dịch vụ kiểm tra website, cho gọi `https://thu.TENMIEN.vn/api/health` mỗi 5 phút và báo qua email.
- Mỗi tuần xem dung lượng bằng `df -h /`. Quá 80% thì tăng ổ đĩa, hoặc chạy `docker image prune` để bỏ các lớp đóng gói thừa.
- Site chính báo **Mất kết nối** khi một site không hỏi quyền quá 15 phút.

## 8. Cập nhật phiên bản mới

Làm theo đúng thứ tự, tăng số sau dấu hai chấm mỗi lần:

1. Nếu có thay đổi ở trung tâm, trên **máy bạn**, trong `apps/license-worker`: chạy lại lệnh `d1 migrations apply … --remote`, rồi `deploy`.
2. **Máy chủ:**

   ```sh
   cd ~/app && git pull
   docker build -t wedding-web:2 .
   set -a; . /srv/wedding/backup.env; set +a; infra/scripts/backup.sh --all
   infra/scripts/site.sh update MA_SITE_THU wedding-web:2
   ```

3. Mở thử site thử, tạo và mở một thiệp. Ổn rồi mới chạy `site.sh update` cho site của studio.
4. Đổi `WEB_IMAGE` trong `apps/ops/.env.local` để đại lý tạo sau dùng bản mới.

Bản mới không chạy được thì lệnh tự quay về bản cũ. Muốn tự quay về, chạy `site.sh update` với số cũ. Cơ sở dữ liệu không quay lại theo, nên cần bản sao lưu ở bước 2.

Nếu `infra/caddy/Caddyfile` có thay đổi, chạy lại lệnh `docker compose … up -d` ở mục 3.4, thêm `--force-recreate caddy` ở cuối.

## 9. Khi gặp lỗi

| Hiện tượng | Xem gì |
|---|---|
| `docker build` dừng với chữ *Killed* | Thiếu bộ nhớ. Kiểm tra `free -h` có dòng Swap 4 GB |
| `site.sh` báo *Permission denied* | Xem lại mục 3.3 về chữ `x` |
| Trình duyệt báo không an toàn | Tên miền chưa trỏ đúng, hoặc cổng 80, 443 bị chặn. Xem `docker logs wedding-caddy` |
| Lệnh tạo site dừng giữa chừng | Xem `docker logs wedding-web-MA_DAI_LY`, sửa nguyên nhân rồi dọn theo lệnh bên dưới và tạo lại |
| Kiểm tra site báo chưa lấy được quyền | `LICENSE_WORKER_URL` hoặc `LICENSE_KEY` sai. Xem có chép đúng lệnh của đại lý đó không |
| Không thấy mẫu nào để tạo thiệp | Mẫu còn là Nháp ở site chính, hoặc gói không có mẫu đó |

**Dọn một site thử tạo hỏng, hoặc mất mật khẩu site thử.** Các lệnh này **xóa vĩnh viễn** dữ liệu và ảnh của site. Không dùng cho site đang có khách. Trong tên `wedding_MA`, thay dấu `-` của mã bằng `_`.

```sh
cd ~/app
docker compose -p wedding-MA_DAI_LY --env-file /srv/wedding/sites/MA_DAI_LY/.env -f infra/docker-compose.prod.yml down -v
docker exec wedding-postgres psql -U postgres -c "drop database if exists wedding_MA with (force)" -c "drop role if exists wedding_MA"
rm -r /srv/wedding/sites/MA_DAI_LY
rm -f /srv/wedding/sites/caddy/MA_DAI_LY.caddy
```

Sau đó chạy lại lệnh tạo site đã chép ở site chính.

## 10. Trước khi giao cho studio

- [ ] Mục 5 đạt trên cả iPhone và Android
- [ ] Đã khôi phục thử thành công, và sao lưu đêm đã chạy ít nhất hai lần
- [ ] Có nơi báo khi site hỏng
- [ ] Ba bản nhạc đã được bạn nghe và duyệt
- [ ] Câu đồng ý khi khách để lại số điện thoại, và thời gian lưu, đã có người rà pháp lý xem
- [ ] Đã thống nhất [điều kiện chạy thử](pilot/01-Gap-studio-chay-thu.md) với studio

Xong thì lặp lại mục 4 với tên miền của studio, đăng nhập thử, bấm **đánh dấu bàn giao**, rồi gửi tài khoản cho họ qua kênh riêng.
