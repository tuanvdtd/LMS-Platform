# Aolumi

Aolumi là nền tảng khoá học IT trực tuyến. Người dùng tự đăng khoá, moderator duyệt trước khi khoá lên catalog. Hệ thống chấm quiz và bài code tự động, đo năng lực theo từng topic bằng Elo, rồi gợi ý khoá học kèm lý do cụ thể.

Đây là sản phẩm của một đồ án tốt nghiệp.

- Web: <https://learn.aolumi.tech>
- API: <https://api.aolumi.tech/api>
- Tài liệu API (Swagger): <https://api.aolumi.tech/api/docs>, cần tên đăng nhập và mật khẩu, xem [Tài liệu API](#tài-liệu-api)

## Mục lục

- [Tính năng](#tính-năng)
- [Kiến trúc](#kiến-trúc)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Chạy trên máy local](#chạy-trên-máy-local)
- [Biến môi trường](#biến-môi-trường)
- [Tài liệu API](#tài-liệu-api)
- [Dữ liệu mẫu](#dữ-liệu-mẫu)
- [Kiểm thử](#kiểm-thử)
- [Triển khai](#triển-khai)
- [Tài liệu khác](#tài-liệu-khác)

## Tính năng

**Học viên**

- Tìm khoá theo danh mục, topic và từ khoá (gõ không dấu vẫn ra), mua qua giỏ hàng bằng Stripe Checkout, yêu cầu hoàn tiền trong 7 ngày.
- Học bằng video HLS, PDF, quiz và bài tập code. Có ghi chú theo mốc video và hỏi đáp với giảng viên.
- Nộp bài code bằng JavaScript, Python, C++, Java hoặc C#. Code chạy trong sandbox không có mạng, giới hạn CPU và bộ nhớ.
- Làm bài đánh giá kỹ năng: 20 câu trong 25 phút, câu sau chọn theo kết quả câu trước.
- Nhận gợi ý khoá theo lỗ hổng kỹ năng, mục tiêu, nghề nghiệp và nội dung tương tự.
- Nhận chứng chỉ PDF có mã QR để người khác xác thực.

**Giảng viên**

- Soạn khoá gồm video, tài liệu, quiz, bài code, giá bán và mã giảm giá.
- Xem doanh thu, phễu chuyển đổi, tiến độ học, chất lượng câu hỏi và danh sách học viên có nguy cơ bỏ học.
- Muốn bán khoá có phí thì phải qua duyệt hồ sơ và xác minh danh tính bằng Didit. Khoá miễn phí không cần bước này.

**Moderator và admin**

- Moderator duyệt khoá và hồ sơ giảng viên trong danh mục được giao, xử lý báo cáo vi phạm.
- Admin quản lý người dùng, moderator, đơn hàng, hoàn tiền, chi trả theo kỳ và ngân hàng câu hỏi kỹ năng.

## Kiến trúc

```mermaid
flowchart LR
  U[Trình duyệt] --> FE[Next.js<br/>Vercel]
  U -->|REST + Socket.IO| CF[Cloudflare]
  FE --> CF
  CF --> API[NestJS<br/>EC2, Docker]
  API --> PG[(PostgreSQL + pgvector<br/>Supabase)]
  API --> RD[(Redis)]
  API <--> MQ[[RabbitMQ]]
  API -->|chấm bài code| PT[Piston<br/>EC2 riêng]
  API --> ST[Cloudflare R2<br/>ảnh, PDF]
  API --> S3[S3 + MediaConvert<br/>video]
  S3 --> CDN[CloudFront<br/>HLS có ký]
  CDN --> U
  API --> EXT[Stripe, Didit,<br/>Brevo, Gemini]
```

| Phần | Công nghệ |
|---|---|
| Front-end | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Zustand, Recharts, Tiptap, Video.js, Rive |
| Back-end | NestJS 12, TypeScript, Prisma 6, Better Auth, Zod, Socket.IO |
| Dữ liệu | PostgreSQL có pgvector, Redis (phiên đăng nhập, giới hạn tần suất), RabbitMQ (hàng đợi mail và chấm bài) |
| Lưu trữ, video | Cloudflare R2, AWS S3, MediaConvert, CloudFront |
| Dịch vụ ngoài | Stripe, Didit (xác minh danh tính), Brevo (email), Gemini (embedding), Sentry |
| Hạ tầng | Docker Compose trên EC2, GitHub Actions, Vercel, Cloudflare |

Một số luồng xử lý chính:

- **Chấm bài code:** API lưu bài nộp và đẩy vào hàng đợi `submission.grade`. Consumer gọi Piston chạy từng test, ghi kết quả rồi báo cho học viên qua Socket.IO. Piston không phản hồi thì bài chờ 30 giây ở `submission.retry` rồi chấm lại, tối đa 3 lần.
- **Video:** trình duyệt tải thẳng video lên S3 bằng link ký sẵn. MediaConvert mã hoá sang HLS 1080/720/480 và gọi webhook khi xong. CloudFront phát video bằng link có chữ ký.
- **Gợi ý khoá:** một job chạy lúc 3 giờ sáng tính độ giống giữa các khoá theo lượt ghi danh, một job chạy mỗi giờ tạo embedding cho khoá vừa đổi nội dung.

## Cấu trúc thư mục

```text
LMS-Platform/
├── back-end/                  API NestJS
│   ├── src/                   mỗi thư mục là một module nghiệp vụ
│   ├── prisma/                schema, migration, seed, script đo gợi ý
│   ├── test/                  kiểm thử e2e
│   ├── piston/                sandbox chạy code
│   └── deploy/                cấu hình và script triển khai EC2
├── it-course-platform/        web Next.js
│   ├── src/app/               route: (student), (auth), learn, instructor, admin…
│   ├── src/components/        component dùng chung
│   ├── src/lib/api/           hàm gọi API theo từng nghiệp vụ
│   └── rive/                  script sinh hoạt ảnh Rive
├── .github/workflows/         CI/CD cho back-end
├── PRODUCT.md                 người dùng, phạm vi, nguyên tắc sản phẩm
└── DESIGN.md                  màu, chữ và quy ước giao diện
```

Hai phần cài đặt và chạy độc lập, không dùng chung workspace.

## Chạy trên máy local

### Yêu cầu

- Node.js 24 và pnpm 12
- Docker, để chạy sandbox chấm bài code
- PostgreSQL có các extension `vector`, `pg_trgm`, `unaccent` (Supabase có sẵn cả ba)
- Redis và RabbitMQ
- Tài khoản Cloudflare R2, AWS S3, Stripe (test mode), Didit (sandbox) và Brevo

### 1. Back-end

```bash
cd back-end
pnpm install
cp .env.example .env      # điền giá trị, xem mục Biến môi trường
pnpm db:generate          # sinh Prisma Client
pnpm db:deploy            # tạo bảng, nạp danh mục và topic
pnpm seed:skills          # nạp câu hỏi đánh giá kỹ năng
pnpm dev                  # http://localhost:4000/api
```

> [!WARNING]
> Đừng dùng `pnpm db:migrate` (`prisma migrate dev`) khi sửa schema. Lệnh này xoá các ràng buộc viết tay mà Prisma không nhận ra. Quy trình đúng nằm ở mục [Sửa schema](back-end/README.md#sửa-schema).

Nếu `.env` đang trỏ tới domain khác, tạo `.env.local` ghi đè `BETTER_AUTH_URL`, `FE_URL`, `COOKIE_DOMAIN` rồi chạy `pnpm dev:local`.

### 2. Front-end

Mở terminal khác:

```bash
cd it-course-platform
pnpm install
cp .env.example .env      # NEXT_PUBLIC_API_URL đã trỏ sẵn về localhost:4000
pnpm dev                  # http://localhost:3000
```

### 3. Sandbox chấm bài code

Chạy trong `back-end/`. Lần cài đầu mất khoảng 6 phút.

```bash
docker compose -f piston/docker-compose.yml up -d
bash piston/install-runtimes.sh
```

Chưa bật Piston thì các phần khác vẫn chạy, riêng bài code báo lỗi khi chấm.

### 4. Webhook Stripe

Trang thanh toán thành công tự hỏi Stripe để mở khoá. API vẫn cần webhook để mở khoá khi học viên đóng tab sớm, huỷ đơn hết hạn và cập nhật hoàn tiền:

```bash
stripe listen --forward-to localhost:4000/api/webhooks/stripe
```

Chép chuỗi `whsec_...` lệnh này in ra vào `STRIPE_WEBHOOK_SECRET`, rồi khởi động lại back-end.

### 5. Tài khoản admin đầu tiên

Đăng ký trên web, xác minh email, rồi chạy câu SQL sau trên database:

```sql
UPDATE "user" SET role = 'admin' WHERE email = 'you@example.com';
```

## Biến môi trường

Danh sách đầy đủ kèm ghi chú nằm ở [`back-end/.env.example`](back-end/.env.example) và [`it-course-platform/.env.example`](it-course-platform/.env.example).

Back-end cần đủ các nhóm sau:

| Nhóm | Biến |
|---|---|
| Database | `DATABASE_URL`, `DIRECT_URL` |
| Redis, RabbitMQ | `REDIS_URL`, `RABBITMQ_URL` |
| Đăng nhập | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `FE_URL` |
| Email | `BREVO_API_KEY`, `MAIL_FROM_NAME`, `MAIL_FROM_EMAIL` |
| Lưu trữ | `R2_*`, `AWS_*`, `S3_VIDEO_BUCKET` |
| Thanh toán | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| Xác minh danh tính | `DIDIT_*`, `IDENTITY_HASH_SECRET` |

Các nhóm dưới đây để trống được:

| Nhóm | Khi để trống |
|---|---|
| `CLOUDFRONT_*` | Video phát bằng link ký của S3 |
| `MEDIACONVERT_*` | Video phát bằng file MP4 gốc, không có HLS |
| `GEMINI_API_KEY` | Không tạo embedding mới, gợi ý theo nội dung chỉ dùng embedding đã có trong database |
| `GOOGLE_*`, `GITHUB_*` | Tắt đăng nhập bằng Google, GitHub |
| `TURNSTILE_SECRET_KEY` | Tắt captcha |
| `SENTRY_DSN` | Tắt báo lỗi về Sentry |
| `PISTON_URL` | Dùng `http://127.0.0.1:2000` |
| `DOCS_USER`, `DOCS_PASSWORD` | Local mở Swagger không cần mật khẩu, production tắt Swagger |

## Tài liệu API

Back-end tự sinh tài liệu OpenAPI từ controller và schema Zod. Thêm endpoint mới thì tài liệu cập nhật theo, không cần viết decorator riêng cho body và query.

Địa chỉ gốc là `https://api.aolumi.tech` trên production và `http://localhost:4000` khi chạy local.

| Đường dẫn | Nội dung |
|---|---|
| `/api/docs` | Giao diện Swagger UI |
| `/api/docs/json` | OpenAPI dạng JSON, nhập được vào Postman hoặc Insomnia |
| `/api/docs/yaml` | OpenAPI dạng YAML |

- Đặt cả `DOCS_USER` và `DOCS_PASSWORD` thì ba đường dẫn trên yêu cầu Basic Auth. Trên production, thiếu một trong hai biến thì API không mở trang tài liệu.
- API xác thực bằng cookie phiên của Better Auth.
- Nút "Try it out" gọi thẳng vào API đang mở. Trên production, thao tác này thay đổi dữ liệu thật.
- Các endpoint `/api/auth/*` do Better Auth xử lý nên không có trong Swagger. Tra ở [tài liệu Better Auth](https://www.better-auth.com/docs).

## Dữ liệu mẫu

> [!CAUTION]
> Các lệnh seed ghi thẳng vào database trong `.env`. Kiểm tra `DATABASE_URL` trước khi chạy, đừng trỏ vào database production.

Chạy trong `back-end/`:

| Lệnh | Việc |
|---|---|
| `pnpm seed:skills` | Nạp lần lượt 2.476 câu kỹ năng (39 topic × 60 câu, 2 topic × 45 câu, 1 topic × 46 câu). Dùng `pnpm seed:skills html` để nạp riêng HTML. Topic đã có dữ liệu chỉ nhận câu bổ sung còn thiếu, giữ nguyên câu đã sửa hoặc ẩn và điểm Elo. |
| `pnpm seed:demo` | Xoá dữ liệu demo cũ rồi tạo lại người dùng, khoá học, đơn hàng, lịch sử học |
| `pnpm seed:demo:clean` | Xoá dữ liệu demo |
| `pnpm seed:learners` | Thêm học viên giả lập để thử gợi ý |
| `pnpm seed:learners:clean` | Xoá học viên giả lập |

`seed:demo` cần database đã có một tài khoản admin, câu hỏi kỹ năng và ít nhất một video bài giảng xử lý xong. Thiếu thứ nào, lệnh báo rõ thứ đó.

## Kiểm thử

```bash
# back-end/
pnpm test                 # unit test
pnpm test:e2e             # cần PostgreSQL, Redis, RabbitMQ; có ghi vào database trong .env
pnpm lint

# it-course-platform/
node --test "src/**/*.test.ts"
pnpm lint
```

Đo chất lượng gợi ý trên học viên giả lập, chạy trong `back-end/`:

```bash
pnpm eval:recs            # Precision@K của gợi ý theo kỹ năng, mục tiêu, nghề
pnpm eval:cf              # so sánh các cách tính "hay được học cùng"
```

## Triển khai

**Back-end:** push lên `main` có thay đổi trong `back-end/` thì GitHub Actions chạy lần lượt:

1. Lint và build.
2. Đóng image Docker, đẩy lên GHCR.
3. Quét lỗ hổng bằng Trivy. Bước này chỉ cảnh báo, không chặn triển khai.
4. Gửi lệnh qua AWS SSM để EC2 kéo image mới, chạy `prisma migrate deploy` và khởi động lại API.

Migration tự chạy trên production ở bước 4. Migration lỗi thì container cũ tiếp tục phục vụ.

**Front-end:** chạy trên Vercel. Biến `SENTRY_AUTH_TOKEN` chỉ cần lúc build để tải source map lên Sentry.

**Piston:** chạy trên một EC2 riêng. Máy này không gắn IAM role, không chứa secret và chỉ nhận kết nối từ máy API.

## Tài liệu khác

| Tài liệu | Nội dung |
|---|---|
| [`back-end/README.md`](back-end/README.md) | Sửa schema, OAuth, RabbitMQ, Piston, vận hành EC2, phương án khi Supabase gặp sự cố |
| [`back-end/deploy/README.md`](back-end/deploy/README.md) | Dựng EC2 và CI/CD từ đầu |
| [`PRODUCT.md`](PRODUCT.md) | Người dùng, phạm vi và nguyên tắc sản phẩm |
| [`DESIGN.md`](DESIGN.md) | Hệ thống thiết kế |
