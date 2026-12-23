# Aolumi — back-end

NestJS 12 + Prisma 6 + Better Auth.

## Chạy lần đầu

```bash
pnpm install
cp .env.example .env        # điền giá trị (dịch vụ dev)
pnpm db:deploy              # áp dụng migration
pnpm prisma db execute --schema prisma/schema.prisma --file prisma/sql/02_pg_cron.sql   # một lần mỗi môi trường, xem dưới
pnpm start:dev              # http://localhost:4000/api
```

## pg_cron — dọn user chưa xác minh

`prisma/sql/02_pg_cron.sql` xoá user chưa xác minh email sau 7 ngày (3h sáng giờ VN hằng ngày; pg_cron chạy theo UTC nên lịch là 20:00 UTC).
Bật extension `pg_cron` trong Supabase Dashboard trước. **Không** đưa vào migration:
shadow DB của `prisma migrate dev` không tạo được pg_cron.

## Sửa schema

Có object viết tay mà Prisma không biết (danh sách đầy đủ ở đầu `prisma/sql/05_udemy_curriculum.sql`):

- **Luôn xuất hiện trong mọi `migrate dev --create-only`/`migrate diff`, phải xoá tay:**
  `DROP INDEX uq_sections_position`, `uq_items_position`, `uq_questions_position`.
- **Prisma không nhìn thấy (partial index, CHECK `chk_*`) nên sẽ không sinh lệnh cho chúng —
  đừng viết SQL động vào chúng:** `idx_courses_embedding`, `uq_course_primary_topic`, `idx_qa_unanswered`, `uq_skill_attempt_in_progress`, `idx_skill_questions_active`,
  các partial index ở init (`idx_certificates_active`,
  `idx_submissions_inflight`, `uq_submissions_inflight_user`, `idx_reports_open`, `idx_payment_events_unprocessed`) và các CHECK `chk_*`.

Migration `udemy_curriculum` chỉ an toàn khi các bảng curriculum/quiz/exercise/courses/order_items rỗng
(cột NOT NULL không default, map enum `CourseStatus` cũ không có) — môi trường có dữ liệu phải viết migration riêng.

Migration `exercise_grading` cũng chỉ an toàn khi các bảng `exercises`, `exercise_starter_codes`, `submissions`, `submission_results`
rỗng — đếm trước khi deploy prod (`SELECT count(*)` từng bảng); có dữ liệu thì phải viết migration riêng.

**Không dùng `prisma migrate dev` (hay `pnpm db:migrate`) để áp dụng**: nó luôn thấy 3 unique DEFERRABLE
ở trên là lệch và sẽ tự sinh + áp `DROP INDEX` cho chúng, mất ràng buộc position mà không báo gì.
`migrate dev` cũng không chạy được trong môi trường không tương tác. Quy trình:

```bash
f=prisma/migrations/$(date -u +%Y%m%d%H%M%S)_<ten>/migration.sql; mkdir -p "$(dirname "$f")"
pnpm prisma migrate diff \
  --from-url "$(node --env-file=.env -e 'process.stdout.write(process.env.DIRECT_URL)')" \
  --to-schema-datamodel prisma/schema.prisma --script > "$f"
# mở $f, xoá 3 dòng DROP INDEX uq_*_position và mọi câu lệnh động tới các object trên
pnpm db:deploy                                     # = prisma migrate deploy
```

## Admin đầu tiên

Không có endpoint tự nâng quyền. Đăng ký, xác minh email, rồi chạy:

```sql
UPDATE "user" SET role = 'admin' WHERE email = 'you@example.com';
```

## OAuth Google / GitHub

Provider thiếu key thì back-end bỏ hẳn provider đó (FE hiện "tạm thời chưa khả dụng").

- Google Cloud Console → Credentials → OAuth client (Web application)
  - Authorized JavaScript origins: `FE_URL` (dev `http://localhost:3000`)
  - Authorized redirect URIs: `{BETTER_AUTH_URL}/api/auth/callback/google` (dev `http://localhost:4000/api/auth/callback/google`)
- GitHub → Settings → Developer settings → OAuth Apps
  - Homepage URL: `FE_URL`
  - Authorization callback URL: `{BETTER_AUTH_URL}/api/auth/callback/github`
- Điền `GOOGLE_CLIENT_ID/SECRET`, `GITHUB_CLIENT_ID/SECRET` vào `.env`, restart.

Prod: bắt buộc `COOKIE_DOMAIN` (vd `.skillpath.tuandt.me`) — FE (`proxy.ts`) phải đọc được cookie session do back-end set.

## RabbitMQ (CloudAMQP)

Mail đi qua queue `mail.send` → `MailConsumer` (cùng process) → Brevo. Lỗi tạm (429/5xx/mạng) chờ 60s ở
`mail.retry` rồi thử lại, tối đa 4 lần; hỏng hẳn vào `mail.dead` (giữ 3 ngày) + Sentry. Không publish được thì
gửi thẳng Brevo.

- `RABBITMQ_URL` bắt buộc ở mọi môi trường boot `AppModule` (kể cả e2e/CI). Dev dùng instance CloudAMQP riêng.
- Xem mail hỏng: CloudAMQP → RabbitMQ Manager → Queues → `mail.dead` → Get messages.
- Arguments của queue (TTL, DLX) bất biến: sửa `MAIL_QUEUES` trong `src/infra/rabbit.module.ts` thì phải
  **xoá queue đó trên RabbitMQ Manager** rồi khởi động lại, nếu không consumer lỗi `PRECONDITION_FAILED`.
- `RABBITMQ_CONSUMERS=off` tắt consumer (vitest e2e đặt sẵn); publish vẫn chạy → e2e nào không mock
  `MailService` sẽ để job nằm trong `mail.send` của instance dev (dev server đang chạy sẽ gửi chúng).

## Chạy Piston (chấm bài code)

Bài tập code chạy trong [Piston](https://github.com/engineer-man/piston) (tự host, không mạng, giới hạn CPU/RAM/số tiến trình).

```bash
docker compose -f piston/docker-compose.yml up -d   # image pin theo digest, bind 127.0.0.1:2000
bash piston/install-runtimes.sh                     # cài node 20.11.1, python 3.12.0, gcc 10.2.0, java 15.0.2, mono 6.12.0; chạy lại được (đã có thì bỏ qua)
curl -s http://127.0.0.1:2000/api/v2/runtimes       # phải thấy javascript 20.11.1, python 3.12.0, c++ 10.2.0, java 15.0.2, csharp 6.12.0
```

- Cài lần đầu mất ~6 phút (tải package, nằm trong volume `piston_packages` — tạo lại container không mất).
- `PISTON_URL` mặc định `http://127.0.0.1:2000`. Version runtime phải khớp `LANGUAGES` ở `src/exercise/code-runner.ts`.
- Chưa chạy Piston: chạy thử / kiểm lời giải báo lỗi; bài nộp vẫn vào hàng đợi, consumer thử lại rồi báo `internal_error`.
- Nâng Piston: đổi digest trong `piston/docker-compose.yml` (hành vi response có thể đổi — chạy lại e2e chấm bài).

## Triển khai Piston trên EC2

Chạy trên máy riêng, các bước dựng ở [`deploy/README.md`](deploy/README.md#máy-piston-riêng-chấm-bài-code). `privileged: true` là bắt buộc của Piston,
sandbox thủng = root trên host, nên máy này không gắn IAM role, không chứa secret, và chỉ máy API vào được cổng 2000.

- Đổi loại máy thì sửa cùng lúc `cpus`, `mem_limit`, `PISTON_MAX_CONCURRENT_JOBS` (`piston/docker-compose.yml`) và `prefetchCount` (`src/infra/rabbit.module.ts`): mỗi job một CPU.
- Python có sẵn numpy, pandas, scipy, sympy. Thêm thư viện phải cài vào Python của Piston: `docker exec piston-piston-1 /piston/packages/python/3.12.0/bin/pip3 install <gói>`. Sandbox không có mạng nên code học viên không tự cài được.
- Kotlin không bật: Piston biên dịch lại ở mỗi test, kotlinc tốn khoảng 9 giây CPU mỗi lần.

`RABBITMQ_CONSUMERS=off` tắt cả consumer chấm bài lẫn `MailConsumer` (không tắt riêng được). Thông báo realtime đã có (`src/notifications/notifications.gateway.ts`, socket.io path `/socket.io`, xác thực cookie + kiểm `Origin` = `FE_URL`);
tách worker / nhiều instance thì thêm `@socket.io/redis-adapter`; reverse proxy / tunnel phía trước API phải cho WebSocket upgrade ở `/socket.io/`. Chạy nhiều instance API thì ngoài redis adapter còn cần sticky session (cho polling) hoặc ép `transports: ['websocket']`. FE và API phải khác origin như cấu hình hiện tại: GET polling cùng origin không mang header `Origin` nên sẽ bị từ chối `forbidden`.

## Ngân hàng câu kỹ năng

`pnpm seed:skills` (sau `pnpm db:deploy`, **ở mọi môi trường kể cả prod**) nạp câu hỏi đánh giá kỹ năng từ `prisma/skill-bank/data/*.ts`.
Chỉ chèn cho topic chưa có câu nào, chạy lại vô hại; sửa câu đã nạp thì sửa qua màn admin `/admin/skill-bank`, không sửa file seed.

## Test

```bash
pnpm test        # unit
pnpm test:e2e    # cần .env trỏ tới DB + Redis + RabbitMQ dev; mail được mock
```

## CORS cho bucket R2 `private`

Trình xem PDF (PDF.js) `fetch` thẳng link ký từ trình duyệt, nên bucket `private` phải cho phép **GET** từ origin FE:
dev `http://localhost:3000`, prod là origin FE thật. Thiếu CORS thì PDF không tải được (lỗi chỉ hiện ở console trình duyệt).

## Vận hành trên EC2

Máy `skillpath-api` (`ap-southeast-1`) chạy app bằng Docker Compose ở `/opt/skillpath` (`compose.yaml`, `deploy.sh`, `.env`).
Dựng máy lần đầu và luồng CI: `deploy/README.md`.

### Vào máy

EC2 console → instance `skillpath-api` → Connect → Session Manager → Connect, rồi:

```bash
sudo -i               # /opt/skillpath chỉ root đọc được
cd /opt/skillpath
```

Các lệnh dưới chạy trong thư mục này bằng root. Không `sudo -i` thì thay `docker compose` bằng
`sudo docker compose -f /opt/skillpath/compose.yaml`.

Bật/tắt máy: EC2 console → Instance state → Start/Stop. Start xong ~1–2 phút, `skillpath.service` tự chạy `deploy.sh`
(kéo image mới nhất, migrate, khởi động).

### Kiểm tra nhanh

```bash
docker compose ps                       # api và cloudflared phải "Up"
curl -fsS http://127.0.0.1:4000/api     # API trả lời trong máy
uptime -s                               # máy bật từ lúc nào (UTC)
docker stats --no-stream                # RAM từng container (api trần 1200 MB)
free -h && df -h /                      # RAM + swap, ổ đĩa
```

Từ ngoài: `https://api-learn.tuandt.me/api`.

### Log

```bash
docker compose logs -f --tail 100 api                      # theo dõi trực tiếp
docker compose logs -t --since 2h api                      # 2 giờ gần nhất, kèm giờ
docker compose logs -t --since 24h api | grep -E "ERROR|WARN"
docker compose logs --tail 50 cloudflared                  # tunnel ổn: có "Registered tunnel connection"
journalctl -u skillpath                                    # deploy lúc boot
```

- Giờ trong log là UTC, cộng 7 ra giờ VN.
- Log nằm theo container: container bị tạo lại (deploy bản mới, đổi `.env`) là mất log cũ; mỗi container giữ tối đa 3 × 10 MB.
  Cần giữ thì lưu trước: `docker compose logs -t api > /root/api-$(date +%F-%H%M).log`.

### Đổi biến môi trường

```bash
cp .env .env.bak-$(date +%F)            # sao lưu
nano .env                               # chưa có nano: dnf install -y nano
docker compose up -d                    # tạo lại container với biến mới
curl -fsS http://127.0.0.1:4000/api
```

- `docker compose restart` **không** đọc lại `.env`, phải dùng `up -d`.
- Giá trị chứa `$` phải bọc nháy đơn: `KEY='abc$def'`.
- Thiếu biến bắt buộc thì API không lên: `docker compose logs --tail 50 api` xem thiếu gì, sửa rồi `up -d` lại;
  hỏng thì `cp .env.bak-<ngày> .env && docker compose up -d`.
- Sửa xong cập nhật luôn bản sao `.env` ở Mac.

### Khởi động lại, deploy lại

```bash
docker compose restart api              # giữ nguyên image và biến, API ngừng vài giây
./deploy.sh                             # kéo image latest → migrate → up → chờ API trả lời
```

- Rollback: GitHub Actions → run của commit cũ → Re-run all jobs (đẩy lại `latest` về commit đó rồi deploy).
- `deploy.sh` lỗi ở bước pull: PAT GHCR hết hạn → làm lại bước 8 trong `deploy/README.md`.
- Lỗi ở bước migrate: container cũ vẫn chạy. Xem trạng thái migration:
  ```bash
  docker compose run --rm --no-deps api node_modules/.bin/prisma migrate status
  ```

### Chạy SQL

DB là Supabase dùng chung dev/prod nên tiện nhất là Supabase → SQL Editor. Máy không có `psql`; cần chạy từ trong container thì:

```bash
docker compose exec -T api node -e '
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
p.$queryRawUnsafe(process.argv[1]).then(console.log).finally(() => p.$disconnect());
' "SELECT count(*)::int AS n FROM courses WHERE status = 'published'"
```

Mở shell trong container: `docker compose exec api sh`.

### Job nền gợi ý khoá

| Job | Lịch | Log khi chạy xong |
|---|---|---|
| CF (`CourseSimilarityService`) | 3h sáng giờ VN + mỗi lần API khởi động | `Độ giống khoá: X cặp từ Y ghi danh` |
| Embedding (`CourseEmbeddingService`) | đầu mỗi giờ + mỗi lần API khởi động | `Đã tạo embedding cho N khoá`, **chỉ khi có khoá đổi nội dung**; không có gì đổi thì không ghi gì |

```bash
docker compose logs -t --since 48h api | grep -E "CourseSimilarityService|CourseEmbeddingService|Scheduler"
```

Lỗi của lượt cron 3h ghi dưới `[Scheduler]`. Kiểm khoá nào chưa có embedding:

```sql
SELECT count(*) FILTER (WHERE embedding IS NULL) AS chua_co, count(*) AS tong
FROM courses WHERE status = 'published';
```

Thử cho embedding chạy: `UPDATE courses SET "embeddingHash" = NULL WHERE id = '<id khoá>';` rồi `docker compose restart api`,
log phải có `Đã tạo embedding cho 1 khoá`. Tắt BE trên Mac khi thử: DB chung, máy nào chạy trước thì máy đó tạo.

### Supabase sập: chạy DB tạm trên EC2

Phương án dự phòng (ví dụ đúng buổi bảo vệ): dựng Postgres ngay trên EC2 từ bản dump gần nhất, trỏ API sang đó.
Chỉ cứu được dữ liệu **tới lúc dump** — không có dump thì DB mới trống. Nên phần A phải làm trước, lúc Supabase còn sống.

Máy là `t3.small` (2 GB + swap 1 GB): api 1200 MB + DB 400 MB + cloudflared 128 MB, vừa đủ cho buổi demo, không để chạy lâu.

#### A. Chuẩn bị (làm trước, khi Supabase còn chạy)

1. Supabase → SQL Editor, ghi lại extension nằm ở schema nào (thường là `public` hoặc `extensions`), dùng ở bước B3:
   ```sql
   SELECT e.extname, n.nspname FROM pg_extension e JOIN pg_namespace n ON n.oid = e.extnamespace
   WHERE e.extname IN ('vector', 'pg_trgm', 'unaccent');
   ```
2. Vào máy (`sudo -i`, `cd /opt/skillpath`), kéo sẵn image để lúc sự cố khỏi tải:
   ```bash
   docker pull postgres:17-alpine && docker pull pgvector/pgvector:pg17
   ```
3. Dump schema `public` (gồm cả bảng `_prisma_migrations`). Làm lại **tối hôm trước buổi bảo vệ** để dữ liệu mới nhất:
   ```bash
   mkdir -p backup
   export $(grep '^DIRECT_URL=' .env | tr -d "'\"")
   docker run --rm -v /opt/skillpath/backup:/backup postgres:17-alpine \
     pg_dump "$DIRECT_URL" -n public --no-owner --no-privileges -Fc -f /backup/skillpath-$(date +%F).dump
   ls -lh backup/                          # file phải nặng vài MB trở lên, không phải 0
   ```
   Muốn có thêm bản ở laptop: chạy đúng lệnh `docker run … pg_dump` trên laptop (Docker Desktop, `DIRECT_URL` lấy từ `.env` dev).
4. Nên diễn tập một lần: làm B2 → B3 → B4 rồi dừng (không làm B5), kiểm số liệu, xong xoá bằng lệnh ở phần C bước 3.

#### B. Khi Supabase sập

1. Xác nhận đúng là DB: `docker compose logs --tail 50 api` có `P1001` / `Can't reach database server`, và
   [status.supabase.com](https://status.supabase.com) báo sự cố. Chỉ mạng máy mình lỗi thì không cần làm gì trên EC2.
2. Vào máy (`sudo -i`, `cd /opt/skillpath`), bật Postgres chung network với api:
   ```bash
   PGPASS=$(openssl rand -hex 16); echo "$PGPASS" > /root/pg-pass.txt
   docker run -d --name skillpath-db --network skillpath_default --restart unless-stopped --memory 400m \
     -e POSTGRES_USER=skillpath -e POSTGRES_PASSWORD="$PGPASS" -e POSTGRES_DB=skillpath \
     -v skillpath-pgdata:/var/lib/postgresql/data \
     pgvector/pgvector:pg17 -c shared_buffers=64MB -c max_connections=30
   until docker exec skillpath-db pg_isready -U skillpath; do sleep 1; done
   ```
   Container này chạy ngoài compose nên CI deploy (ghi đè `compose.yaml`, `--remove-orphans`) không xoá nó.
3. Tạo extension **đúng schema đã ghi ở A1** (dưới là trường hợp `extensions`; nếu là `public` thì bỏ dòng `CREATE SCHEMA` và đổi `WITH SCHEMA public`):
   ```bash
   docker exec -i skillpath-db psql -U skillpath -d skillpath <<'SQL'
   CREATE SCHEMA IF NOT EXISTS extensions;
   CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;
   CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;
   CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA extensions;
   ALTER DATABASE skillpath SET search_path = public, extensions;
   SQL
   ```
4. Nạp dump mới nhất rồi kiểm số liệu:
   ```bash
   docker cp backup/$(ls -t backup | head -1) skillpath-db:/tmp/db.dump
   docker exec skillpath-db pg_restore -U skillpath -d skillpath --no-owner --no-privileges /tmp/db.dump
   docker exec skillpath-db psql -U skillpath -d skillpath \
     -c 'SELECT (SELECT count(*) FROM courses) AS khoa, (SELECT count(*) FROM "user") AS nguoi_dung'
   ```
   Lỗi `schema "public" already exists` bỏ qua được. Số khoá / người dùng phải khớp lúc dump; ra 0 là nạp hỏng.
5. Trỏ API sang DB mới:
   ```bash
   cp .env .env.bak-supabase
   URL="postgresql://skillpath:$PGPASS@skillpath-db:5432/skillpath"
   sed -i -e "s#^DATABASE_URL=.*#DATABASE_URL='$URL'#" -e "s#^DIRECT_URL=.*#DIRECT_URL='$URL'#" .env
   docker compose up -d
   curl -fsS http://127.0.0.1:4000/api     # rồi mở https://api-learn.tuandt.me/api và thử đăng nhập trên web
   ```

Trong lúc chạy DB tạm: tắt BE trên laptop (laptop vẫn trỏ Supabase); job xoá user chưa xác minh (`pg_cron`) không chạy, không ảnh hưởng demo.

#### C. Supabase sống lại: quay về

1. `cp .env.bak-supabase .env && docker compose up -d`, kiểm `curl -fsS http://127.0.0.1:4000/api`.
2. Dữ liệu tạo ra trong lúc chạy DB tạm **không** tự về Supabase (buổi demo thì bỏ được).
3. Gỡ DB tạm: `docker rm -f skillpath-db && docker volume rm skillpath-pgdata && rm /root/pg-pass.txt`.

### Lưu ý khi EC2 đang bật

- Không chạy `pnpm dev:tunnel` trên Mac (chung tunnel, Cloudflare chia request ngẫu nhiên giữa 2 máy); chạy dev với
  `RABBITMQ_CONSUMERS=off` (chung RabbitMQ, không thì Mac ăn mất message mail).
- DB dùng chung dev/prod: không tạo migration xoá/đổi tên cột trên nhánh chưa merge.
- Lỗ hổng image: Actions → run → job `scan` → bước Trivy scan (bảng CRITICAL/HIGH, chỉ cảnh báo).
