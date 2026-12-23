# Deploy back-end lên EC2

Push `main` (có thay đổi trong `back-end/`) → GitHub Actions lint + build → đẩy image `ghcr.io/tuanvdtd/skillpath-api` → nếu EC2 đang chạy thì deploy qua SSM. Máy đang tắt thì lần Start sau tự kéo bản mới (`skillpath.service`).

| File | Chạy ở đâu | Việc |
|---|---|---|
| `compose.yaml` | EC2 `/opt/skillpath` | `api` + `cloudflared` |
| `deploy.sh` | EC2 | pull → `prisma migrate deploy` → up → kiểm `GET /api` |
| `user-data.sh` | EC2, 1 lần khi launch | Docker, compose, swap 1GB, `skillpath.service` |
| `ci-deploy.sh` | GitHub Actions | Kiểm máy đang chạy, gửi lệnh SSM, chờ kết quả |

## Dựng lần đầu (làm 1 lần)

Region: `ap-southeast-1`. `<ACCOUNT_ID>` = 12 số ở góc phải trên console.

### 1. OIDC provider cho GitHub
IAM → Identity providers → Add provider → OpenID Connect
- Provider URL: `https://token.actions.githubusercontent.com`
- Audience: `sts.amazonaws.com`

### 2. Role cho EC2
IAM → Roles → Create role → AWS service → EC2 → policy `AmazonSSMManagedInstanceCore` → tên `skillpath-ec2`.

### 3. Launch EC2
EC2 → Launch instance
- Name `skillpath-api`, AMI **Amazon Linux 2023** (x86_64), type `t3.small`
- Key pair: **Proceed without a key pair**
- Network: Create security group, **bỏ tick mọi inbound rule** (không mở cổng nào)
- Storage: 20 GiB gp3
- Advanced details → IAM instance profile: `skillpath-ec2`; User data: dán toàn bộ `user-data.sh`
- Launch → ghi lại **Instance ID** (`i-...`)

Kiểm: đợi 2/2 status checks → Connect → Session Manager → Connect → `sudo docker compose version` và `free -h` (thấy Swap 1.0Gi).

### 4. Role cho GitHub Actions
IAM → Roles → Create role → Custom trust policy:
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com" },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringEquals": {
        "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
        "token.actions.githubusercontent.com:sub": "repo:tuanvdtd@170083923/LMS-Platform@1384577349:ref:refs/heads/main"
      }
    }
  }]
}
```
`sub` của GitHub gồm cả ID cố định của owner và repo (`owner@<id>/repo@<id>`). Nếu AssumeRole báo `Not authorized`, xem giá trị thật ở CloudTrail → Event history → `AssumeRoleWithWebIdentity` → cột User name.

Không gắn managed policy → tên `skillpath-github-deploy` → Create. Mở role → Add permissions → Create inline policy (JSON):
```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "ec2:DescribeInstances", "Resource": "*" },
    {
      "Effect": "Allow",
      "Action": "ssm:SendCommand",
      "Resource": [
        "arn:aws:ec2:ap-southeast-1:<ACCOUNT_ID>:instance/<INSTANCE_ID>",
        "arn:aws:ssm:ap-southeast-1::document/AWS-RunShellScript"
      ]
    },
    { "Effect": "Allow", "Action": "ssm:GetCommandInvocation", "Resource": "*" }
  ]
}
```
`DescribeInstances` không giới hạn được theo instance nên để `*`. Ghi lại **ARN** của role.

### 5. Cảnh báo chi phí
Billing → Budgets → Create budget → Monthly cost budget → $30 → email nhận cảnh báo.

### 6. Token Cloudflare Tunnel
Trên Mac: `cloudflared tunnel token skillpath` → copy chuỗi in ra.

Đích của tunnel phải là `http://localhost:4000` (Mac `pnpm dev:tunnel` và EC2 đều chạy API ở cổng 4000):
- Zero Trust → Networks → Tunnels → `skillpath`: nếu là **remotely managed** thì sửa public hostname `api-learn.tuandt.me` → `http://localhost:4000`.
- Nếu **locally managed**: compose đã truyền `--url http://localhost:4000`; trên Mac sửa lệnh hoặc `~/.cloudflared/config.yml` chạy tunnel nếu đang ghi 4001.

### 7. File `.env` trên máy
Session Manager:
```bash
sudo tee /opt/skillpath/.env > /dev/null   # dán nội dung, xong bấm Ctrl-D
sudo chmod 600 /opt/skillpath/.env
```
Nội dung = `.env` dev, sửa/thêm:
```
BETTER_AUTH_URL=https://api-learn.tuandt.me
FE_URL=https://learn.tuandt.me
COOKIE_DOMAIN=.tuandt.me
SENTRY_ENVIRONMENT=production
PISTON_URL=
TUNNEL_TOKEN=<chuỗi ở bước 6>
DOCS_USER=<tên đăng nhập trang /api/docs>
DOCS_PASSWORD=<mật khẩu trang /api/docs>
```
Bỏ trống `DOCS_USER`/`DOCS_PASSWORD` thì trang Swagger không bật trên prod.
`PORT` không cần (compose ép 4000). Giá trị nào chứa `$` phải bọc nháy đơn: `KEY='abc$def'`.
Giữ một bản sao file này ở Mac (ngoài git) — Terminate máy là mất.

### 8. Đăng nhập GHCR trên máy
GitHub → Settings → Developer settings → Personal access tokens (classic) → scope **chỉ `read:packages`**, hạn dài (vd 1 năm).
```bash
sudo docker login ghcr.io -u tuanvdtd   # dán PAT khi hỏi password
```
Deploy chạy bằng root nên phải `sudo`. PAT hết hạn → deploy lỗi ở bước pull, container cũ vẫn chạy → tạo PAT mới, login lại.

### 9. Biến cho GitHub Actions
Repo → Settings → Secrets and variables → Actions → **Variables** (không nhạy cảm, không cần Secrets):
- `AWS_ROLE_ARN` = ARN ở bước 4
- `AWS_REGION` = `ap-southeast-1`
- `EC2_INSTANCE_ID` = Instance ID ở bước 3

### 10. Đối chiếu dịch vụ ngoài
Đã trỏ `api-learn.tuandt.me` từ thời `dev:tunnel`, chỉ cần kiểm:
- Stripe → Developers → Webhooks: endpoint `https://api-learn.tuandt.me/api/webhooks/stripe`, signing secret khớp `STRIPE_WEBHOOK_SECRET` trong `.env` máy.
- Didit → API & Webhooks: destination `https://api-learn.tuandt.me/api/webhooks/didit` (sự kiện `status.updated`), secret khớp `DIDIT_WEBHOOK_SECRET`; `DIDIT_API_KEY` / `DIDIT_WORKFLOW_ID` có trong `.env` máy. Phải điền đủ 3 biến `DIDIT_*` và `IDENTITY_HASH_SECRET` (`openssl rand -hex 32`, không đổi sau khi lên prod) vào `.env` máy **trước** khi merge: thiếu một biến là API không khởi động được.
- Google/GitHub OAuth: callback `https://api-learn.tuandt.me/api/auth/callback/google` / `.../github`.
- EventBridge API destination MediaConvert trỏ `https://api-learn.tuandt.me/...`.

### 11. Deploy lần đầu
Máy đang chạy → Actions → `back-end` → Run workflow (nhánh `main`). Kiểm `https://api-learn.tuandt.me/api`.

Lần đầu phải deploy lúc máy đang chạy: trước đó máy chưa có `deploy.sh`, service lúc boot sẽ bỏ qua.

## Máy Piston riêng (chấm bài code)

`user-data.sh` của máy này sinh từ `piston/` nên không chép tay. Chạy ở `back-end/`:
```bash
bash piston/user-data.sh > piston-user-data.txt   # dán vào User data; đổi file trong piston/ thì sinh lại
```

1. EC2 → Security Groups → Create: tên `skillpath-piston`, cùng VPC với máy API, **một** inbound rule: Custom TCP 2000, Source = security group của máy API. Không mở cổng nào khác (API của Piston không có xác thực).
2. EC2 → Launch instance: tên `skillpath-piston`, Amazon Linux 2023 (x86_64), `t3.small`, không key pair, cùng VPC và Availability Zone với máy API, security group `skillpath-piston`, 20 GiB gp3, **không** gắn IAM instance profile, User data = nội dung file vừa sinh.
3. Ghi lại **Private IPv4** (giữ nguyên qua Stop/Start). Đợi khoảng 10 phút rồi kiểm từ máy API (Session Manager), phải thấy đủ `javascript`, `python`, `c++`, `java`, `csharp`:
```bash
curl -s http://<PRIVATE_IP>:2000/api/v2/runtimes
```
4. Trên máy API đặt `PISTON_URL=http://<PRIVATE_IP>:2000` trong `/opt/skillpath/.env`, rồi:
```bash
sudo sh -c 'cd /opt/skillpath && docker compose up -d api'
```

Không vào shell được máy này (không key pair, không IAM role) và không cần: hỏng thì xem Actions → Monitor and troubleshoot → Get system log, hoặc Terminate rồi tạo lại và cập nhật `PISTON_URL`.

## Vận hành hằng ngày

Lệnh trên máy (log, đổi `.env`, khởi động lại, chạy SQL, kiểm job nền) và lưu ý khi EC2 đang bật:
mục **Vận hành trên EC2** trong [`../README.md`](../README.md#vận-hành-trên-ec2).
