import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 9 câu multiple_choice; 8 câu/domain.
// Công cụ ghi rõ trong đề (GitHub Actions, Terraform, Prometheus, Argo CD). Câu có số đã tính bằng Python;
// hành vi công cụ đối chiếu docs.github.com/actions, developer.hashicorp.com/terraform, prometheus.io/docs, sre.google, dora.dev.
export const DEVOPS: SkillSeedQuestion[] = [
  // ───────────── CI/CD pipelines ─────────────
  {
    domain: "CI/CD pipelines",
    difficulty: "easy", type: "single_choice",
    stem: "Pipeline của một dịch vụ build lại image từ cùng một commit cho từng môi trường: một lần cho staging, và sau khi test xong lại build lần nữa để đưa lên production. Xét về độ tin cậy của việc phát hành, vấn đề chính của cách làm này là gì?",
    options: [
      { content: "Image chạy ở production có thể khác image đã được kiểm thử ở staging, dù hai lần build dùng cùng commit", correct: true },
      { content: "Mỗi lần build lại làm commit nhận thêm một mã băm mới, nên khó truy ngược image về mã nguồn gốc" },
      { content: "Hai môi trường không thể dùng chung một image khi có biến cấu hình khác nhau, nên buộc phải build hai lần" },
      { content: "Lần build thứ hai tốn thêm tài nguyên runner, còn chất lượng của image thì không bị ảnh hưởng gì" },
    ],
  },
  {
    domain: "CI/CD pipelines",
    difficulty: "easy", type: "single_choice",
    stem: "Pipeline đẩy mọi bản build lên registry với đúng một tag là `latest` và production luôn kéo `latest`. Sau một lần deploy gây lỗi, nhóm cần biết bản đang chạy được build từ commit nào và muốn quay về bản ngay trước đó. Cách nào giải quyết được cả hai việc?",
    options: [
      { content: "Đổi tên tag cố định `latest` thành `stable` để tag này không còn bị ghi đè bởi các lần build sau" },
      { content: "Bật chính sách lưu lịch sử của registry để tag `latest` tự trỏ lại bản trước khi cần quay lui" },
      { content: "Gắn thêm tag theo mã commit cho mỗi bản build và deploy theo tag (hoặc digest) đó, các tag cũ vẫn được giữ", correct: true },
      { content: "Ghi mã commit của từng bản build vào ghi chú release và vẫn deploy tag `latest` như hiện nay" },
    ],
  },
  {
    domain: "CI/CD pipelines",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về cache dependency và artifact trong một pipeline CI.",
    options: [
      { content: "Khi cache bị xoá, pipeline vẫn phải build và test đúng, dù chạy chậm hơn", correct: true },
      { content: "Binary do job `build` tạo ra nên chuyển cho job `deploy` qua cache" },
      { content: "Bản build sẽ đem phát hành nên được lưu thành artifact để các job sau tải về", correct: true },
      { content: "Cache và artifact thay thế được cho nhau, khác biệt nằm ở thời hạn lưu" },
    ],
  },
  {
    domain: "CI/CD pipelines",
    difficulty: "medium", type: "single_choice",
    stem: "Một pipeline chạy tuần tự bốn bước và dừng ở bước đầu tiên bị lỗi: `unit test` (1 phút), `integration test` (4 phút, không cần image), `build image` (5 phút) và `smoke test` (1 phút, chạy trên image vừa build). Mỗi commit lỗi chỉ bị đúng một bước phát hiện, và bốn bước có xác suất phát hiện bằng nhau. Bước nào phát hiện lỗi thì báo khi chạy xong bước đó. Thứ tự nào cho thời gian trung bình từ lúc chạy đến lúc báo lỗi ngắn nhất?",
    options: [
      { content: "unit test → integration test → build image → smoke test" },
      { content: "build image → smoke test → unit test → integration test" },
      { content: "unit test → build image → integration test → smoke test" },
      { content: "unit test → build image → smoke test → integration test", correct: true },
    ],
  },
  {
    domain: "CI/CD pipelines",
    difficulty: "medium", type: "multiple_choice",
    stem: "Repo công khai dùng GitHub Actions, workflow kích hoạt bởi sự kiện `pull_request`. Một người lạ fork repo, sửa file workflow trong fork để in `${{ secrets.DEPLOY_KEY }}` ra log, rồi mở pull request vào repo gốc. Chọn các nhận định đúng.",
    options: [
      { content: "Workflow chỉ chạy bản file nằm trên nhánh gốc, nên phần sửa trong fork bị bỏ qua" },
      { content: "Secret của repo gốc không được truyền cho lần chạy này, ngoại trừ `GITHUB_TOKEN`", correct: true },
      { content: "Secret được truyền bình thường nhưng bị che thành `***` trong log, nên giá trị không bị lộ" },
      { content: "`GITHUB_TOKEN` của lần chạy này chỉ có quyền đọc", correct: true },
    ],
  },
  {
    domain: "CI/CD pipelines",
    difficulty: "medium", type: "single_choice",
    stem: "Workflow GitHub Actions sau chạy khi có push:\n\n```yaml\non: push\npermissions:\n  contents: write\njobs:\n  release:\n    runs-on: ubuntu-latest\n    permissions:\n      packages: write\n    env:\n      GH_TOKEN: ${{ github.token }}\n      GH_REPO: ${{ github.repository }}\n    steps:\n      - run: gh release create v1.0.0 --generate-notes\n```\n\nKết quả của bước `gh release create` là gì?",
    options: [
      { content: "Thành công, vì quyền khai báo ở workflow và ở job được cộng dồn lại cho token" },
      { content: "Thất bại, vì job đã khai báo `permissions` riêng nên `contents` của token là `none`", correct: true },
      { content: "Thành công, vì token của sự kiện `push` có quyền ghi theo cài đặt mặc định của repo" },
      { content: "Thất bại, vì `GITHUB_TOKEN` không tạo được release và phải dùng personal access token" },
    ],
  },
  {
    domain: "CI/CD pipelines",
    difficulty: "hard", type: "multiple_choice",
    stem: "Repo công khai đã được cấu hình để workflow GitHub Actions dùng sự kiện `pull_request_target` chạy được với PR từ fork. Một workflow như vậy chạy ở các loại `opened`, `synchronize` và `labeled`; secret `API_KEY` nằm trong `env` của job. Người gửi PR từ fork toàn quyền đặt tiêu đề và nội dung mã của PR. Chọn các thiết kế job cho phép người gửi PR lấy được `API_KEY`.",
    options: [
      { content: "Job in tiêu đề bằng bước `run: echo \"${{ github.event.pull_request.title }}\"`, không tải mã PR về", correct: true },
      { content: "Job checkout nhánh gốc, gán tiêu đề PR cho biến `TITLE` qua `env:` của bước, rồi chạy `run: echo \"$TITLE\"` để ghi tiêu đề ra log" },
      { content: "Job gọi API bằng `actions/github-script` để đếm số file PR đã đổi rồi ghi con số đó vào bình luận, không tải mã PR về" },
      { content: "Job checkout nhánh gốc, lấy mã PR bằng `gh pr checkout` trong bước `run`, rồi chạy `npm ci && npm test`", correct: true },
      { content: "Job chỉ chạy khi PR mang nhãn `safe` do người duy trì gắn (nhãn không tự gỡ); job checkout nhánh gốc, `gh pr checkout` commit mới nhất và chạy `npm test`", correct: true },
    ],
  },
  {
    domain: "CI/CD pipelines",
    difficulty: "hard", type: "single_choice",
    stem: "Workflow deploy production có khối sau:\n\n```yaml\nconcurrency:\n  group: deploy-prod\n  cancel-in-progress: false\n```\n\nLần chạy 1 đang chạy. Trong lúc đó, lần chạy 2 rồi lần chạy 3 (cùng workflow, cùng group) lần lượt được kích hoạt; cả hai đều chưa bắt đầu khi lần 3 xuất hiện. Sau khi lần 1 kết thúc, các lần chạy nào thực sự deploy?",
    options: [
      { content: "Lần 1 và lần 3; lần 2 bị huỷ", correct: true },
      { content: "Cả ba lần, lần lượt theo thứ tự được kích hoạt" },
      { content: "Chỉ lần 3; lần 1 và lần 2 đều bị huỷ" },
      { content: "Lần 1 và lần 2; lần 3 bị từ chối" },
    ],
  },

  // ───────────── Deployment & release strategies ─────────────
  {
    domain: "Deployment & release strategies",
    difficulty: "easy", type: "single_choice",
    stem: "Một tính năng mới được merge và deploy lên production cùng bản phát hành tuần này, nằm sau feature flag đang tắt; giá trị flag được đọc lúc chạy từ một dịch vụ cấu hình. Phát biểu nào đúng?",
    options: [
      { content: "Tính năng chưa được deploy, vì mã nằm sau flag tắt không được đưa lên production" },
      { content: "Mã đã nằm trên production nhưng người dùng chưa dùng được; bật flag mới là lúc tính năng được release", correct: true },
      { content: "Tính năng đã được release cho toàn bộ người dùng ngay khi deploy xong, vì deploy và release là một việc" },
      { content: "Tính năng đã release nhưng đang tạm ẩn, nên bật flag chỉ để hiển thị lại chức năng đã chạy sẵn" },
    ],
  },
  {
    domain: "Deployment & release strategies",
    difficulty: "easy", type: "single_choice",
    stem: "Production đang chạy môi trường `blue`. Nhóm triển khai bản mới vào môi trường `green` (cùng cấu hình, đang không nhận traffic), kiểm thử xong rồi chuyển bộ định tuyến từ `blue` sang `green`. Khi bản mới có lỗi, ưu điểm chính của cách làm này là gì?",
    options: [
      { content: "Chỉ cần duy trì một môi trường tại mọi thời điểm, nên chi phí hạ tầng gần như không đổi" },
      { content: "Người dùng được chuyển dần sang bản mới theo từng phần trăm nhỏ để giới hạn tác động" },
      { content: "Hai phiên bản dùng hai cơ sở dữ liệu riêng, nên không còn lo schema không tương thích khi quay lui" },
      { content: "Quay lui nhanh bằng cách đưa bộ định tuyến về `blue`, vì môi trường cũ vẫn còn nguyên", correct: true },
    ],
  },
  {
    domain: "Deployment & release strategies",
    difficulty: "easy", type: "multiple_choice",
    stem: "Ứng dụng web chạy 6 instance sau một load balancer (không bật sticky session) và được cập nhật bằng rolling deployment, thay từng nhóm nhỏ instance mỗi lần. Chọn các nhận định đúng trong lúc việc cập nhật đang diễn ra.",
    options: [
      { content: "Bản cũ và bản mới cùng nhận request từ người dùng", correct: true },
      { content: "Cần ít tài nguyên dự phòng hơn so với dựng thêm cả một môi trường thứ hai", correct: true },
      { content: "Người dùng được giữ ở bản cũ cho tới khi cả 6 instance đã thay xong" },
      { content: "Nếu bản mới lỗi, quay lui xong ngay bằng cách đổi bộ định tuyến" },
      { content: "Hai request liên tiếp của một người dùng có thể rơi vào hai phiên bản khác nhau", correct: true },
    ],
  },
  {
    domain: "Deployment & release strategies",
    difficulty: "medium", type: "single_choice",
    stem: "Trên PostgreSQL, migration `ALTER TABLE users RENAME COLUMN name TO full_name` chạy xong trước khi deploy. Bản `v2` của ứng dụng đọc/ghi cột `full_name`, bản `v1` vẫn dùng cột `name`. Nhóm triển khai rolling, thay dần `v1` bằng `v2` trong khoảng 10 phút. Trong 10 phút đó điều gì xảy ra?",
    options: [
      { content: "Cả hai phiên bản chạy bình thường nhờ cơ sở dữ liệu giữ tên cột cũ làm bí danh trong lúc chuyển đổi" },
      { content: "Các instance `v2` bị lỗi vì cột `full_name` chưa hiện ra với chúng cho tới khi `v1` ngừng chạy" },
      { content: "Các instance `v1` còn lại truy vấn cột `name` không còn tồn tại nên lỗi cho tới khi bị thay hết", correct: true },
      { content: "Chỉ các câu lệnh ghi của `v1` bị lỗi, còn các câu lệnh đọc vẫn dùng được tên cột cũ" },
    ],
  },
  {
    domain: "Deployment & release strategies",
    difficulty: "medium", type: "single_choice",
    stem: "Hôm nay có đợt khuyến mãi nên tải toàn hệ thống tăng gấp ba và tỉ lệ lỗi chung cũng cao hơn ngày thường. Nhóm đang chạy canary 5% cho bản mới. Để quyết định canary có tệ hơn bản hiện tại hay không, nên so sánh tỉ lệ lỗi của canary với đại lượng nào?",
    options: [
      { content: "Tỉ lệ lỗi của các instance bản cũ trong cùng khoảng giờ, để hai bản chịu cùng điều kiện tải", correct: true },
      { content: "Tỉ lệ lỗi trung bình của bản cũ trong cả tuần trước, để có khoảng đo dài và ổn định" },
      { content: "Tỉ lệ lỗi của canary ở lần phát hành trước, để hai số cùng đo trên 5% traffic" },
      { content: "Ngưỡng lỗi trong SLO tháng của dịch vụ, để dùng đúng mức các bên đã cam kết" },
    ],
  },
  {
    domain: "Deployment & release strategies",
    difficulty: "hard", type: "single_choice",
    stem: "Cần chuyển dữ liệu từ cột `users.name` sang cột mới `users.full_name` (cả hai cho phép NULL) trên hệ thống chạy rolling deployment và có người dùng ghi liên tục. Backfill là một script chạy một lượt. Yêu cầu: không ngừng dịch vụ, không instance nào đọc phải giá trị thiếu hoặc cũ, và ở mọi bước trước khi xoá cột `name`, code quay lui được về phiên bản ngay trước. Sau khi thêm cột `full_name`, thứ tự nào đáp ứng?",
    options: [
      { content: "Backfill; deploy code ghi cả hai cột; deploy code đọc `full_name` nhưng vẫn ghi cả hai cột; deploy code ngừng ghi `name`; xoá cột `name`" },
      { content: "Deploy code ghi cả hai cột; backfill; deploy code đọc và ghi riêng `full_name`; theo dõi vài ngày không thấy lỗi thì xoá cột `name`" },
      { content: "Backfill; deploy code ghi cả hai cột; deploy code đọc và ghi riêng `full_name`; theo dõi vài ngày không thấy lỗi thì xoá cột `name`" },
      { content: "Deploy code ghi cả hai cột; backfill; deploy code đọc `full_name` nhưng vẫn ghi cả hai cột; deploy code ngừng ghi `name`; xoá cột `name`", correct: true },
    ],
  },
  {
    domain: "Deployment & release strategies",
    difficulty: "hard", type: "single_choice",
    stem: "Bản `v2` đổi định dạng giá trị lưu trong Redis dùng chung: `v1` ghi `{\"price\": 100}`, còn `v2` ghi `{\"price\": {\"amount\": 100, \"currency\": \"VND\"}}` và đọc được cả hai định dạng. Hệ thống cập nhật bằng rolling update; `v1` đã phát hành nên không sửa được. Cách nào tránh lỗi trong lúc hai phiên bản cùng chạy?",
    options: [
      { content: "Xoá toàn bộ cache ngay trước khi bắt đầu rolling update để không còn dữ liệu theo định dạng cũ" },
      { content: "Thêm tiền tố phiên bản vào khoá cache của `v2`, để `v1` và `v2` không đọc dữ liệu của nhau", correct: true },
      { content: "Tăng số instance thay mỗi đợt để khoảng thời gian chạy song song hai phiên bản ngắn lại" },
      { content: "Giữ nguyên khoá cache và dựa vào việc `v2` đọc được cả hai định dạng để tránh lỗi" },
    ],
  },
  {
    domain: "Deployment & release strategies",
    difficulty: "hard", type: "multiple_choice",
    stem: "Bản cũ nhận 99% traffic, đã xử lý 29 700 request với 148 lỗi 5xx (≈ 0,50%). Canary nhận 1% traffic cùng loại, mới xử lý 300 request và có 2 lỗi 5xx (≈ 0,67%). Giả sử các request lỗi độc lập với nhau. Chọn các nhận định đúng.",
    options: [
      { content: "Dù hai bản có cùng tỉ lệ lỗi thật, canary vẫn có xác suất hơn 40% gặp từ 2 lỗi trở lên", correct: true },
      { content: "Canary đã cho thấy tệ hơn khoảng một phần ba, nên cần rollback dựa trên số liệu này" },
      { content: "Nếu tỉ lệ lỗi thật của canary gấp đôi bản cũ, vẫn có xác suất hơn 40% chỉ thấy tối đa 2 lỗi", correct: true },
      { content: "Chưa chứng minh được canary tệ hơn, nên số liệu này đủ để mở canary lên 100% traffic ngay" },
    ],
  },

  // ───────────── Infrastructure as code & configuration ─────────────
  {
    domain: "Infrastructure as code & configuration",
    difficulty: "easy", type: "single_choice",
    stem: "Một thư mục Terraform khai báo một `aws_instance.web`. Bạn chạy `terraform apply` và tạo xong máy. Không sửa cấu hình, không ai đụng tới máy trên AWS, bạn chạy `terraform apply` lần thứ hai. Kết quả lần thứ hai là gì?",
    options: [
      { content: "Tạo thêm một máy thứ hai giống hệt máy đã có" },
      { content: "Huỷ máy hiện tại rồi tạo lại để chắc chắn khớp cấu hình" },
      { content: "Không có thay đổi nào cần áp dụng", correct: true },
      { content: "Báo lỗi tài nguyên `aws_instance.web` đã tồn tại" },
    ],
  },
  {
    domain: "Infrastructure as code & configuration",
    difficulty: "easy", type: "single_choice",
    stem: "Terraform đang quản lý `aws_instance.web` với `instance_type = \"t3.small\"`. Có người dừng máy trên AWS Console, đổi sang `t3.large` rồi bật lại, không sửa file cấu hình. Với thiết lập mặc định (plan có refresh), `terraform plan` kế tiếp cho kết quả gì?",
    options: [
      { content: "Đề xuất đổi máy từ `t3.large` về `t3.small` cho khớp với cấu hình", correct: true },
      { content: "Báo hạ tầng đã khớp với cấu hình và không đề xuất thay đổi nào" },
      { content: "Sửa file cấu hình thành `t3.large` rồi báo không còn thay đổi nào" },
      { content: "Dừng với lỗi cho tới khi có người đổi máy về `t3.small` trên Console" },
    ],
  },
  {
    domain: "Infrastructure as code & configuration",
    difficulty: "medium", type: "multiple_choice",
    stem: "Nhóm 5 người dùng chung một thư mục Terraform. Chọn các nhận định đúng về file state.",
    options: [
      { content: "Mật khẩu DB do tài nguyên sinh ra có thể nằm trong state ở dạng văn bản thường", correct: true },
      { content: "Giá trị biến `sensitive = true` truyền vào tài nguyên được che trên màn hình và không bị ghi vào state" },
      { content: "Backend có khoá state chặn lần `apply` thứ hai khi lần đầu chưa xong", correct: true },
      { content: "Commit state vào Git giúp cả nhóm dùng chung bản mới nhất và không ghi đè thay đổi của nhau" },
      { content: "Khi mất state, plan đề xuất tạo mới các tài nguyên dù chúng vẫn đang tồn tại", correct: true },
    ],
  },
  {
    domain: "Infrastructure as code & configuration",
    difficulty: "medium", type: "single_choice",
    stem: "`terraform plan` cho `aws_instance.web` in ra:\n\n```text\n  # aws_instance.web must be replaced\n-/+ resource \"aws_instance\" \"web\" {\n      ~ ami           = \"ami-0aaa\" -> \"ami-0bbb\" # forces replacement\n        instance_type = \"t3.small\"\n    }\n\nPlan: 1 to add, 0 to change, 1 to destroy.\n```\n\nKhối `lifecycle` không được khai báo và đây là máy duy nhất của dịch vụ. Điều gì xảy ra khi apply?",
    options: [
      { content: "Máy mới được tạo trước, tạo xong thì máy cũ mới bị huỷ, nên hai máy có lúc cùng tồn tại" },
      { content: "Máy cũ bị huỷ trước, sau đó máy mới được tạo, nên dịch vụ có một khoảng gián đoạn", correct: true },
      { content: "Máy cũ được thay ổ gốc bằng ổ từ `ami` mới, nên dịch vụ gián đoạn như một lần khởi động lại" },
      { content: "Máy cũ được dừng và giữ lại cạnh máy mới, nên có thể bật lại ngay khi máy mới lỗi" },
    ],
  },
  {
    domain: "Infrastructure as code & configuration",
    difficulty: "medium", type: "single_choice",
    stem: "Cluster dùng Argo CD; Application `shop` trỏ tới một thư mục manifest trên Git (ghi `replicas: 3`) và có `syncPolicy.automated` với `selfHeal: true`. Một kỹ sư chạy `kubectl scale deployment shop --replicas=10` trực tiếp trên cluster. Điều gì xảy ra sau đó?",
    options: [
      { content: "Argo CD giữ 10 replicas và tự commit ngược lại vào Git để Git khớp với cluster" },
      { content: "Argo CD giữ 10 replicas và đánh dấu ứng dụng `OutOfSync` cho tới khi có người sync tay" },
      { content: "Argo CD chặn lệnh `kubectl scale` ngay từ đầu nên số replica vẫn là 3" },
      { content: "Argo CD phát hiện cluster lệch với Git và đưa Deployment về 3 replicas", correct: true },
    ],
  },
  {
    domain: "Infrastructure as code & configuration",
    difficulty: "hard", type: "single_choice",
    stem: "```hcl\nvariable \"names\" { default = [\"a\", \"b\", \"c\"] }\n\nresource \"aws_instance\" \"app\" {\n  count         = length(var.names)\n  ami           = \"ami-0aaa\"\n  instance_type = \"t3.small\"\n  tags          = { Name = var.names[count.index] }\n}\n```\n\nCả ba máy đã được tạo. Sau đó `names` đổi thành `[\"b\", \"c\"]` (bỏ phần tử đầu). Thay đổi `tags` được cập nhật tại chỗ. Plan sẽ làm gì?",
    options: [
      { content: "Huỷ `app[0]` (máy tên `a`), giữ `app[1]` và `app[2]` nguyên vẹn" },
      { content: "Huỷ cả ba máy rồi tạo lại hai máy mới tên `b` và `c`" },
      { content: "Đổi tag của `app[0]` thành `b` và `app[1]` thành `c`, huỷ `app[2]` (máy tên `c`)", correct: true },
      { content: "Huỷ `app[0]` và đánh số lại hai máy còn lại thành `app[0]`, `app[1]` mà không đổi gì khác" },
    ],
  },
  {
    domain: "Infrastructure as code & configuration",
    difficulty: "hard", type: "single_choice",
    stem: "Front-end dùng Vite, code đọc `import.meta.env.VITE_API_URL`. Pipeline chạy `vite build` một lần với `VITE_API_URL=https://api.staging.example`, đóng các file tĩnh vào image nginx rồi deploy lên staging. Sau đó đúng image này được deploy lên production, với biến môi trường của container là `VITE_API_URL=https://api.example`. nginx chỉ phục vụ file tĩnh, không có script nào sửa nội dung file. Trình duyệt ở production gọi API nào, và cần làm gì để một image dùng được cho cả hai môi trường?",
    options: [
      { content: "Gọi API production; giữ nguyên cách làm, vì biến của container ghi đè giá trị đặt lúc build" },
      { content: "Gọi API staging; khởi động lại nginx sau khi đổi biến để tiến trình nạp giá trị của production" },
      { content: "Gọi API staging; cho trang tải một file cấu hình riêng của từng môi trường lúc chạy để lấy URL", correct: true },
      { content: "Gọi URL `undefined`; khai báo biến trong cấu hình nginx để trình duyệt đọc được giá trị khi tải trang" },
    ],
  },
  {
    domain: "Infrastructure as code & configuration",
    difficulty: "hard", type: "single_choice",
    stem: "Quy trình Terraform: trên PR chạy `terraform plan -out=tfplan`, reviewer duyệt nội dung plan. Hai giờ sau khi merge, job deploy chạy `terraform apply tfplan`. Trong khoảng đó, một pipeline khác đã apply một thay đổi không liên quan lên cùng state (cùng remote backend). Điều gì xảy ra với lần `apply tfplan`?",
    options: [
      { content: "Terraform từ chối áp dụng vì state đã thay đổi kể từ lúc tạo plan, cần plan lại", correct: true },
      { content: "Apply chạy đúng theo plan đã duyệt và ghi đè thay đổi của pipeline kia" },
      { content: "Terraform hợp nhất plan cũ với state mới rồi chỉ áp dụng phần chênh lệch còn thiếu" },
      { content: "Apply chạy nhưng bỏ qua các tài nguyên đã bị pipeline kia sửa và báo hoàn thành một phần" },
    ],
  },

  // ───────────── Monitoring & observability ─────────────
  {
    domain: "Monitoring & observability",
    difficulty: "easy", type: "single_choice",
    stem: "Một request đăng nhập đi qua 5 service và mất 4 giây, trong khi thời gian bình thường chỉ khoảng 300 ms. Cần xác định service nào làm request này chậm. Tín hiệu nào cho biết trực tiếp nhất?",
    options: [
      { content: "Metric số request mỗi giây của từng service, cho thấy service nào nhận nhiều request nhất" },
      { content: "Log mức INFO của gateway, cho thấy lúc request đi vào và lúc nhận được phản hồi" },
      { content: "Metric CPU trung bình theo node, cho thấy node nào quá tải trong thời điểm đó" },
      { content: "Trace phân tán, cho thấy thời gian từng đoạn xử lý của chính request đó qua các service", correct: true },
    ],
  },
  {
    domain: "Monitoring & observability",
    difficulty: "easy", type: "single_choice",
    stem: "Metric `http_requests_total` trong Prometheus là một counter. Biểu đồ vẽ giá trị thô của nó là một đường dốc lên, khó dùng để phát hiện đợt tăng tải. Vì sao, và nên làm gì?",
    options: [
      { content: "Giá trị thô đã bị làm tròn khi lưu; nên đổi metric sang gauge để giữ đủ chi tiết" },
      { content: "Giá trị thô là tổng cộng dồn; nên vẽ `rate()` để thấy số request mỗi giây", correct: true },
      { content: "Giá trị thô cập nhật chậm hơn thực tế; nên giảm `scrape_interval` để đợt tăng hiện rõ" },
      { content: "Giá trị thô là số đo riêng của từng instance; nên cộng các instance lại bằng `sum()`" },
    ],
  },
  {
    domain: "Monitoring & observability",
    difficulty: "medium", type: "single_choice",
    stem: "Counter Prometheus `jobs_done_total` có sáu mẫu, mỗi phút một mẫu; tiến trình khởi động lại giữa giây 120 và 180 nên counter về 0 rồi tăng tiếp:\n\n| Giây | 0 | 60 | 120 | 180 | 240 | 300 |\n|---|---|---|---|---|---|---|\n| Giá trị | 1000 | 1060 | 1120 | 50 | 110 | 170 |\n\n`increase()` tính trên đúng sáu mẫu này (bỏ qua phép ngoại suy ở hai đầu) cho kết quả bao nhiêu?",
    options: [
      { content: "240" },
      { content: "-830" },
      { content: "290", correct: true },
      { content: "120" },
    ],
  },
  {
    domain: "Monitoring & observability",
    difficulty: "medium", type: "multiple_choice",
    stem: "Đội on-call chỉ muốn bị đánh thức vào ban đêm khi người dùng đang bị ảnh hưởng hoặc sắp bị ảnh hưởng. Chọn các cảnh báo phù hợp để gọi người trực.",
    options: [
      { content: "CPU của một node trong cụm 12 node vượt 90% trong 5 phút" },
      { content: "Tỉ lệ request API trả về 5xx vượt 2% trong 10 phút liên tục", correct: true },
      { content: "Số lần garbage collection của JVM tăng gấp đôi so với cùng giờ tuần trước" },
      { content: "Độ trễ p99 của luồng thanh toán vượt SLO 1 giây trong 10 phút liên tục", correct: true },
    ],
  },
  {
    domain: "Monitoring & observability",
    difficulty: "medium", type: "single_choice",
    stem: "Một histogram cổ điển (classic) của Prometheus khai báo 10 mốc bucket; thư viện client tự thêm bucket `+Inf` và không xuất chuỗi `_created`. Metric có hai nhãn: `route` (30 giá trị) và `user_id` (10 000 giá trị). Giả sử mọi tổ hợp nhãn đều xuất hiện và chỉ có một instance. Prometheus phải lưu bao nhiêu chuỗi thời gian cho metric này?",
    options: [
      { content: "3 900 000", correct: true },
      { content: "3 300 000" },
      { content: "3 000 000" },
      { content: "300 000" },
    ],
  },
  {
    domain: "Monitoring & observability",
    difficulty: "hard", type: "single_choice",
    stem: "SLO của một API là 99,9% request thành công trong cửa sổ 30 ngày. Trong 1 giờ vừa qua, 1,44% request trả lỗi. Nếu tốc độ lỗi này giữ nguyên kể từ lúc error budget còn đầy, burn rate hiện tại là bao nhiêu và budget cạn sau khoảng bao lâu?",
    options: [
      { content: "1,44 lần; khoảng 21 ngày" },
      { content: "144 lần; khoảng 5 giờ" },
      { content: "14,4 lần; khoảng 50 giờ", correct: true },
      { content: "14,4 lần; khoảng 14,4 giờ" },
    ],
  },
  {
    domain: "Monitoring & observability",
    difficulty: "hard", type: "single_choice",
    stem: "Histogram Prometheus `http_request_duration_seconds` (các bucket tích luỹ, nhãn `le` tính bằng giây) trong cửa sổ truy vấn có:\n\n| le | 0.1 | 0.25 | 0.5 | 1 | +Inf |\n|---|---|---|---|---|---|\n| số request | 600 | 900 | 970 | 990 | 1000 |\n\n`histogram_quantile(0.95, ...)` trả về xấp xỉ bao nhiêu giây?",
    options: [
      { content: "0,50" },
      { content: "0,38" },
      { content: "0,25" },
      { content: "0,43", correct: true },
    ],
  },
  {
    domain: "Monitoring & observability",
    difficulty: "hard", type: "single_choice",
    stem: "Quy tắc cảnh báo Prometheus:\n\n```yaml\n- alert: HighLatency\n  expr: service:latency_p95:seconds > 0.5\n  for: 10m\n```\n\nRule được đánh giá mỗi phút. Chuỗi `service:latency_p95:seconds` lặp liên tục trong 2 giờ theo chu kỳ 10 phút: 9 phút liên tiếp ở mức 0,6, rồi 1 phút ở mức 0,4. Cảnh báo này có chuyển sang trạng thái `firing` không?",
    options: [
      { content: "Có, sau 10 phút kể từ lần đầu vượt ngưỡng, vì `for` cộng dồn tổng thời gian vượt ngưỡng" },
      { content: "Không, vì mỗi lần biểu thức rớt dưới ngưỡng thì cảnh báo thôi ở trạng thái chờ và bộ đếm `for` bắt đầu lại", correct: true },
      { content: "Có, ở lần đánh giá thứ 10 kể từ khi vượt ngưỡng, vì trạng thái chờ được giữ khi biểu thức chỉ rớt dưới ngưỡng một lần" },
      { content: "Có, ngay ở lần đánh giá đầu tiên vượt ngưỡng, vì `for` chỉ áp dụng cho lúc cảnh báo tự khôi phục" },
    ],
  },

  // ───────────── Reliability & security ─────────────
  {
    domain: "Reliability & security",
    difficulty: "easy", type: "single_choice",
    stem: "Một sự cố kéo dài 2 giờ vì kỹ sư chạy nhầm lệnh xoá bảng trên production. Đoạn phân tích nguyên nhân nào đúng tinh thần blameless postmortem?",
    options: [
      { content: "Lệnh xoá chạy thẳng được trên production mà không có lớp chặn nào; cần siết quyền ghi và thêm bước xác nhận", correct: true },
      { content: "Người chạy lệnh chưa kiểm tra kỹ tên môi trường; cả nhóm cần được nhắc cẩn thận hơn trước khi thao tác trên production" },
      { content: "Kỹ sư trực còn thiếu kinh nghiệm với production; nên chuyển việc vận hành cơ sở dữ liệu cho người thâm niên hơn" },
      { content: "Dịch vụ gián đoạn 2 giờ và đã khôi phục; lệnh đã chạy được lược khỏi báo cáo để không ai bị quy trách nhiệm" },
    ],
  },
  {
    domain: "Reliability & security",
    difficulty: "easy", type: "single_choice",
    stem: "Một access key của hệ thống production bị commit nhầm lên repo công khai. Năm phút sau, người commit xoá file và force-push để lịch sử không còn khoá. Việc nào cần làm trước tiên?",
    options: [
      { content: "Nhờ nền tảng lưu mã nguồn xoá nốt bản cache của commit cũ và các bản fork còn chứa khoá" },
      { content: "Giữ khoá và thêm cảnh báo khi khoá được dùng từ địa chỉ IP lạ để phát hiện việc lạm dụng" },
      { content: "Thu hồi hoặc xoay khoá, rồi rà soát log truy cập trong khoảng thời gian khoá bị lộ", correct: true },
      { content: "Chuyển repo sang chế độ riêng tư để khoá không còn truy cập được từ bên ngoài" },
    ],
  },
  {
    domain: "Reliability & security",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về sao lưu (backup) cơ sở dữ liệu production.",
    options: [
      { content: "Lệnh xoá nhầm bảng trên primary cũng lan sang replica, nên có replica vẫn cần sao lưu", correct: true },
      { content: "Job sao lưu kết thúc với mã 0 mỗi đêm cho thấy bản sao lưu khôi phục được" },
      { content: "Giữ một bản mới nhất, ghi đè mỗi đêm, vẫn quay về được trước một lỗi phát hiện sau ba ngày" },
      { content: "Bản sao lưu đặt trên cùng máy chủ với DB có thể mất theo khi máy đó hỏng", correct: true },
      { content: "Định kỳ khôi phục thử ở môi trường riêng giúp phát hiện sớm bản sao lưu không dùng được", correct: true },
    ],
  },
  {
    domain: "Reliability & security",
    difficulty: "medium", type: "single_choice",
    stem: "Dịch vụ có RPO 15 phút và RTO 1 giờ. Cơ sở dữ liệu được snapshot lúc 02:00 hằng ngày, đồng thời log giao dịch (WAL) được lưu lên object storage mỗi 5 phút, nên khi sự cố mất tối đa 5 phút log chưa kịp lưu. Sự cố xảy ra lúc 14:00: khôi phục snapshot mất 50 phút, sau đó phát lại toàn bộ log từ 02:00, tốc độ phát lại là 1 giờ log trong 10 phút. Bỏ qua thời gian phát hiện sự cố, thiết kế này đạt mục tiêu nào?",
    options: [
      { content: "Đạt cả RPO và RTO" },
      { content: "Đạt RPO, không đạt RTO", correct: true },
      { content: "Không đạt RPO, đạt RTO" },
      { content: "Không đạt cả RPO và RTO" },
    ],
  },
  {
    domain: "Reliability & security",
    difficulty: "medium", type: "single_choice",
    stem: "Một thư viện ghi log, thường được kéo vào gián tiếp qua framework, vừa công bố lỗ hổng nghiêm trọng ở các bản dưới 2.17. Công ty có 80 dịch vụ do nhiều nhóm phát hành theo lịch riêng, nhiều bản đang chạy cũ hơn nhánh chính vài tuần. Chuẩn bị nào từ trước giúp trả lời nhanh và đúng nhất câu hỏi \"dịch vụ nào đang chạy ở production bị ảnh hưởng\"?",
    options: [
      { content: "Công cụ tự mở PR nâng phiên bản dependency, đã bật cho repo của cả 80 dịch vụ" },
      { content: "Log của bước cài dependency ở lần build gần nhất trên CI của từng dịch vụ" },
      { content: "Kết quả quét file khai báo dependency trên nhánh chính của mọi repo, cập nhật mỗi đêm" },
      { content: "SBOM tạo lúc build, lưu theo digest của image, cùng danh sách digest đang chạy", correct: true },
    ],
  },
  {
    domain: "Reliability & security",
    difficulty: "medium", type: "single_choice",
    stem: "Trong tháng, nhóm có 50 lần deploy lên production (đã tính cả các lần deploy hotfix). Ghi nhận được:\n\n- 5 lần deploy gây lỗi và phải rollback ngay\n- 2 lần deploy khác gây lỗi và phải vá gấp bằng hotfix\n- 4 sự cố do nhà cung cấp cloud gián đoạn, không liên quan tới lần deploy nào\n- 6 lần pipeline đỏ ở bước test nên không deploy\n\nTheo định nghĩa của DORA, tỉ lệ thay đổi thất bại (change fail rate) là bao nhiêu?",
    options: [
      { content: "10%" },
      { content: "22%" },
      { content: "14%", correct: true },
      { content: "26%" },
    ],
  },
  {
    domain: "Reliability & security",
    difficulty: "hard", type: "single_choice",
    stem: "Dịch vụ chạy trên các instance giống nhau, chia đều qua 3 vùng sẵn sàng (AZ). Tải đỉnh dự báo 1 800 request/giây; mỗi instance chịu tối đa 300 request/giây. Yêu cầu: khi mất hoàn toàn một AZ, các instance còn lại vẫn xử lý đủ tải đỉnh mà mỗi instance không vượt 70% công suất tối đa. Tổng số instance tối thiểu (chia đều cho 3 AZ) là bao nhiêu?",
    options: [
      { content: "15", correct: true },
      { content: "9" },
      { content: "12" },
      { content: "18" },
    ],
  },
  {
    domain: "Reliability & security",
    difficulty: "hard", type: "multiple_choice",
    stem: "Kẻ tấn công lấy được credential của pipeline CI, vốn có quyền `s3:*` trên tài khoản AWS production, rồi xoá sạch dữ liệu cùng các bản sao lưu trong cùng tài khoản. Giả sử lần sau credential này lại lộ, vẫn còn `s3:*` và kẻ tấn công cố xoá mọi thứ có thể. Chọn các biện pháp giúp vẫn còn bản sao lưu để khôi phục.",
    options: [
      { content: "Bật versioning cho bucket sao lưu và giữ lại mọi version cũ của từng object" },
      { content: "Sao lưu thêm sang một tài khoản khác mà credential của pipeline không có quyền nào", correct: true },
      { content: "Mã hoá bucket sao lưu bằng một khoá KMS riêng mà credential của pipeline không được phép dùng" },
      { content: "Đặt S3 Object Lock chế độ Compliance, giữ 30 ngày, cho các bản sao lưu", correct: true },
      { content: "Sao lưu mỗi giờ thay vì mỗi ngày, ghi vào một bucket khác nằm trong cùng tài khoản production" },
    ],
  },
];
