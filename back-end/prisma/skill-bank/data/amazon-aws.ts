import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 9 câu multiple_choice; 8 câu/domain.
// Hành vi dịch vụ đối chiếu docs.aws.amazon.com (IAM, S3, EC2/EBS/EFS, VPC, Lambda, ECS, RDS, DynamoDB, SQS, SNS, KMS).
// Câu phụ thuộc cấu hình ghi rõ trong đề. Không hỏi giá, hạn mức hay giao diện console.
export const AMAZON_AWS: SkillSeedQuestion[] = [
  // ───────────── IAM & security ─────────────
  {
    domain: "IAM & security",
    difficulty: "easy", type: "single_choice",
    stem: "Ứng dụng chạy trên một EC2 instance cần đọc object từ một S3 bucket. Cách cấp quyền nào phù hợp nhất cho môi trường vận hành thật?",
    options: [
      { content: "Tạo IAM user cho ứng dụng, lưu access key trong file cấu hình trên instance và tự xoay vòng key thủ công theo lịch" },
      { content: "Nhúng access key vào mã nguồn rồi đẩy lên repository riêng tư để mọi instance mới tự có quyền" },
      { content: "Gắn IAM role chỉ có quyền đọc bucket vào instance qua instance profile; SDK tự lấy credential tạm thời", correct: true },
      { content: "Lưu access key trong biến môi trường của AMI để mọi instance tạo ra từ AMI đó dùng chung" },
    ],
  },
  {
    domain: "IAM & security",
    difficulty: "easy", type: "single_choice",
    stem: "Một IAM role có hai policy: policy 1 Allow `s3:*` trên mọi tài nguyên; policy 2 Deny `s3:DeleteObject` trên bucket `reports`. Role gọi `DeleteObject` trên bucket `reports`. Kết quả và lý do nào đúng?",
    options: [
      { content: "Bị từ chối, vì Deny tường minh thắng Allow bất kể policy nào chứa nó", correct: true },
      { content: "Thành công, vì Allow `s3:*` bao trùm nên thắng Deny của một action cụ thể" },
      { content: "Thành công, vì policy khai báo trước trong danh sách được đánh giá trước và thắng" },
      { content: "Bị từ chối, vì AWS chỉ chấp nhận request khi mọi policy áp dụng đều Allow" },
    ],
  },
  {
    domain: "IAM & security",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về IAM role.",
    options: [
      { content: "Trust policy của role quy định principal nào được phép assume role đó", correct: true },
      { content: "Permissions policy gắn vào role quy định principal nào được phép assume role đó" },
      { content: "Khi assume role, STS trả về credential tạm thời có thời hạn thay vì access key dài hạn", correct: true },
      { content: "Role giữ một access key dài hạn riêng và mọi principal assume role đó đều dùng chung key ấy" },
    ],
  },
  {
    domain: "IAM & security",
    difficulty: "medium", type: "single_choice",
    stem: "Role `AppRole` ở tài khoản B cần `PutObject` vào một bucket ở tài khoản A. Bucket policy ở A cho phép `s3:PutObject` với principal là ARN của `AppRole`. `AppRole` chưa có policy S3 nào. Request sẽ ra sao?",
    options: [
      { content: "Thành công, vì chủ tài nguyên đã cho phép đích danh principal trong resource policy nên không cần thêm quyền ở tài khoản B" },
      { content: "Bị từ chối, vì request khác tài khoản cần được cho phép ở cả resource policy bên A lẫn identity policy bên B", correct: true },
      { content: "Bị từ chối, vì bucket policy không thể nêu principal thuộc một tài khoản AWS khác" },
      { content: "Thành công, vì hai tài khoản cùng một AWS Organization nên tự động tin cậy nhau" },
    ],
  },
  {
    domain: "IAM & security",
    difficulty: "medium", type: "single_choice",
    stem: "`DevRole` có identity policy Allow `s3:GetObject` và `ec2:DescribeInstances`, đồng thời được gắn một permissions boundary chỉ Allow `ec2:*`. Bucket cùng tài khoản và không có bucket policy. Role gọi `s3:GetObject`. Nhận định nào đúng?",
    options: [
      { content: "Được phép, vì quyền hiệu lực là hợp (union) của identity policy và boundary" },
      { content: "Bị từ chối, vì gắn boundary làm mất hiệu lực mọi Allow trong identity policy, kể cả `ec2:DescribeInstances`" },
      { content: "Được phép, vì boundary chỉ có tác dụng khi chứa Deny tường minh, còn Allow trong boundary bị bỏ qua khi đánh giá quyền" },
      { content: "Bị từ chối, vì quyền hiệu lực là phần giao của identity policy và boundary, và boundary không cho `s3:GetObject`", correct: true },
    ],
  },
  {
    domain: "IAM & security",
    difficulty: "medium", type: "multiple_choice",
    stem: "Một hàm Lambda cần liệt kê (`ListObjectsV2`) và đọc các object trong prefix `invoices/` của bucket `acme-data`, không được truy cập prefix khác. Chọn các statement Allow cần có trong policy của role.",
    options: [
      { content: "`s3:GetObject` trên `arn:aws:s3:::acme-data`, vì quyền trên bucket bao gồm các object bên trong" },
      { content: "`s3:ListBucket` trên `arn:aws:s3:::acme-data`, kèm điều kiện `s3:prefix` khớp `invoices/*`", correct: true },
      { content: "`s3:ListBucket` trên `arn:aws:s3:::acme-data/invoices/*`, vì ARN đã giới hạn sẵn prefix được liệt kê" },
      { content: "`s3:GetObject` trên `arn:aws:s3:::acme-data/invoices/*`", correct: true },
    ],
  },
  {
    domain: "IAM & security",
    difficulty: "hard", type: "single_choice",
    stem: "Role `Worker` có identity policy Allow `kms:Decrypt` trên ARN của một customer managed key cùng tài khoản. Key policy của key này chỉ Allow một principal khác và không có statement nào cho phép tài khoản (root) ủy quyền cho IAM policy; key cũng không có grant nào. `Worker` gọi `Decrypt`. Nhận định nào đúng?",
    options: [
      { content: "Thành công, vì cùng tài khoản nên identity policy là đủ, giống cách S3 hay SQS hoạt động" },
      { content: "Thành công, vì deny mặc định của KMS chỉ áp dụng cho request đến từ tài khoản khác" },
      { content: "Bị từ chối, vì key policy chưa cho phép tài khoản dùng IAM policy nên Allow trong identity policy không có hiệu lực", correct: true },
      { content: "Bị từ chối, vì `kms:Decrypt` chỉ gọi được qua grant chứ không qua policy, nên identity policy không cấp được action nào của KMS" },
    ],
  },
  {
    domain: "IAM & security",
    difficulty: "hard", type: "single_choice",
    stem: "Bạn cho một nhà cung cấp SaaS giám sát assume role `AuditRole` trong tài khoản của bạn. Nhà cung cấp phục vụ nhiều khách hàng và dùng chung một tài khoản AWS cho tất cả. Cách nào ngăn một khách hàng khác của họ lừa nhà cung cấp assume role của bạn (confused deputy)?",
    options: [
      { content: "Thêm điều kiện `sts:ExternalId` vào trust policy, với giá trị nhà cung cấp tạo riêng cho bạn và gửi kèm khi AssumeRole thay mặt bạn", correct: true },
      { content: "Ghi ARN tài khoản của nhà cung cấp làm principal trong trust policy, vì khách hàng khác của họ không có credential của tài khoản đó" },
      { content: "Rút ngắn thời hạn session của role để credential bị lộ hết hiệu lực nhanh hơn" },
      { content: "Yêu cầu nhà cung cấp dùng access key của một IAM user trong tài khoản bạn thay cho role" },
    ],
  },

  // ───────────── Compute & scaling ─────────────
  {
    domain: "Compute & scaling",
    difficulty: "easy", type: "single_choice",
    stem: "Một EC2 instance EBS-backed có root volume mặc định và một ổ instance store chứa cache. Với cấu hình mặc định, sau khi *stop* rồi *start* lại instance, dữ liệu thế nào?",
    options: [
      { content: "Cả hai ổ còn nguyên vì stop chỉ tạm dừng instance" },
      { content: "Dữ liệu trên EBS còn nguyên, dữ liệu trên instance store bị xoá", correct: true },
      { content: "Dữ liệu trên EBS bị xoá, dữ liệu trên instance store còn nguyên vì gắn liền với host" },
      { content: "Cả hai ổ đều bị xoá vì stop giải phóng host và các volume của nó" },
    ],
  },
  {
    domain: "Compute & scaling",
    difficulty: "easy", type: "single_choice",
    stem: "Ứng dụng web chạy trên một Auto Scaling group phía sau ALB, mọi instance nằm trong một AZ. Thay đổi nào giúp ứng dụng vẫn phục vụ được khi một AZ gặp sự cố?",
    options: [
      { content: "Tăng kích thước instance để mỗi instance chịu được nhiều tải hơn khi lưu lượng tăng cao" },
      { content: "Tăng số instance lên gấp đôi nhưng vẫn giữ trong cùng một AZ" },
      { content: "Bật ALB trên subnet của hai AZ nhưng vẫn chỉ chạy toàn bộ instance ứng dụng ở một AZ như trước" },
      { content: "Cấu hình ASG và ALB trải trên subnet của ít nhất hai AZ để ASG chạy instance ở AZ còn lại", correct: true },
    ],
  },
  {
    domain: "Compute & scaling",
    difficulty: "easy", type: "multiple_choice",
    stem: "Với Lambda chạy theo mô hình on-demand mặc định, chọn các nhận định đúng.",
    options: [
      { content: "Một execution environment xử lý nhiều request cùng lúc bằng nhiều thread của runtime" },
      { content: "Khi nhiều request đến đồng thời, Lambda khởi tạo nhiều execution environment chạy song song", correct: true },
      { content: "Khi environment được tái dùng sau lần gọi thành công, code ngoài handler không chạy lại", correct: true },
      { content: "Dữ liệu ghi vào `/tmp` được chia sẻ cho mọi execution environment đang chạy của cùng một hàm" },
    ],
  },
  {
    domain: "Compute & scaling",
    difficulty: "medium", type: "single_choice",
    stem: "ASG dùng health check type mặc định (EC2) và đăng ký instance vào target group của một ALB. Một instance vẫn qua EC2 status check nhưng tiến trình web bị treo, endpoint `/health` timeout. Các target khác vẫn healthy và chưa cấu hình application status check của EC2. Điều gì xảy ra?",
    options: [
      { content: "ALB ngừng chuyển request tới target unhealthy; ASG vẫn giữ instance vì mặc định bỏ qua kết quả health check của ELB", correct: true },
      { content: "ASG nhận trạng thái unhealthy từ ALB và tự thay instance ngay, vì ASG mặc định dùng luôn health check của ALB" },
      { content: "ALB vẫn gửi request tới instance cho đến khi EC2 status check báo lỗi, vì ALB và EC2 dùng chung một kết quả health check" },
      { content: "ALB ngừng gửi request tới instance, còn ASG tự reboot instance để khôi phục tiến trình web" },
    ],
  },
  {
    domain: "Compute & scaling",
    difficulty: "medium", type: "single_choice",
    stem: "S3 gọi một hàm Lambda bất đồng bộ (async) khi có object mới. Hàm ghi một dòng vào bảng đơn hàng rồi ném exception. Với cấu hình retry mặc định, nhận định nào đúng?",
    options: [
      { content: "Event bị bỏ ngay ở lần lỗi đầu tiên vì invocation bất đồng bộ không có cơ chế thử lại hay hàng đợi nào" },
      { content: "Lỗi được trả về cho S3 và S3 là bên quyết định có gọi lại hàm hay không, Lambda không tự thử lại" },
      { content: "Lambda tự thử lại hàm vài lần; dòng đơn hàng đã ghi trước khi lỗi có thể bị ghi lặp nếu hàm không idempotent", correct: true },
      { content: "Lambda gọi lại hàm cho đến khi thành công mà không giới hạn số lần, nên đơn hàng chắc chắn được xử lý" },
    ],
  },
  {
    domain: "Compute & scaling",
    difficulty: "medium", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về concurrency của Lambda.",
    options: [
      { content: "Reserved concurrency dành riêng concurrency cho hàm và đồng thời là trần số invocation đồng thời của hàm", correct: true },
      { content: "Provisioned concurrency giữ sẵn execution environment đã khởi tạo để giảm cold start cho phần được cấp", correct: true },
      { content: "Reserved concurrency giữ sẵn các execution environment đã khởi tạo nên loại bỏ cold start của hàm đó" },
      { content: "Khi vượt provisioned concurrency mà không đặt reserved, hàm dùng tiếp phần concurrency chưa dành riêng của tài khoản", correct: true },
    ],
  },
  {
    domain: "Compute & scaling",
    difficulty: "hard", type: "single_choice",
    stem: "Một task Fargate khai báo mật khẩu DB trong mục `secrets` của task definition, trỏ tới một secret trong Secrets Manager. Task role đã có `secretsmanager:GetSecretValue` trên secret đó; execution role chỉ có quyền kéo image và ghi log. Task không khởi động được, báo `AccessDenied` khi lấy secret. Cách sửa đúng?",
    options: [
      { content: "Gọi `AssumeRole` vào task role trong entrypoint, vì container chưa nạp quyền của task role lúc khởi động" },
      { content: "Thêm quyền đọc secret vào execution role, vì agent lấy secret trước khi container chạy", correct: true },
      { content: "Gắn instance profile có quyền đọc secret cho host, vì agent của Fargate dùng quyền của host chạy task" },
      { content: "Chuyển giá trị sang mục `environment`, vì mục `secrets` chỉ dùng được khi task chạy trên EC2" },
    ],
  },
  {
    domain: "Compute & scaling",
    difficulty: "hard", type: "single_choice",
    stem: "Một hàm Lambda khởi tạo kết nối PostgreSQL ngoài handler, mỗi execution environment giữ một kết nối. DB cho tối đa 200 kết nối. Khi traffic tăng, hàm đạt 800 invocation đồng thời và DB báo hết connection dù CPU thấp. Truy vấn ngắn, không dùng session state; mỗi invocation đều truy vấn DB ngay khi bắt đầu chạy. Cách nào xử lý đúng nguyên nhân mà không giảm số request được phục vụ đồng thời?",
    options: [
      { content: "Tạo connection pool 10 kết nối ngoài handler, vì các environment sẽ dùng chung pool đó thay vì mở riêng" },
      { content: "Bật provisioned concurrency cho hàm, vì environment được giữ sẵn sẽ không mở thêm kết nối mới tới DB" },
      { content: "Đóng kết nối ở cuối handler, vì kết nối được trả lại sớm nên 800 invocation đồng thời không giữ cùng lúc" },
      { content: "Đặt RDS Proxy giữa hàm và DB, vì nhiều environment có thể dùng chung một số ít kết nối tới DB", correct: true },
    ],
  },

  // ───────────── Storage ─────────────
  {
    domain: "Storage",
    difficulty: "easy", type: "single_choice",
    stem: "Ứng dụng ghi đè object `config.json` đã tồn tại trong S3 bằng `PutObject`, rồi ngay sau khi nhận HTTP 200 thì gọi `GetObject` cho cùng key. Nội dung trả về là gì?",
    options: [
      { content: "Nội dung mới, vì S3 nhất quán mạnh (read-after-write) cho cả tạo mới lẫn ghi đè", correct: true },
      { content: "Có thể là nội dung cũ trong vài giây, vì ghi đè object chỉ eventually consistent" },
      { content: "Có thể là nội dung cũ, vì bucket phải bật versioning thì mới đảm bảo đọc thấy bản mới" },
      { content: "Lỗi 404 tạm thời, vì S3 xoá bản cũ trước rồi mới ghi bản mới" },
    ],
  },
  {
    domain: "Storage",
    difficulty: "easy", type: "single_choice",
    stem: "Volume EBS single-AZ `vol-A` nằm ở `ap-southeast-1a`. Bạn cần dùng dữ liệu của nó trên một instance ở `ap-southeast-1b`. Cách làm đúng?",
    options: [
      { content: "Attach trực tiếp `vol-A` vào instance ở 1b, vì volume EBS thuộc Region chứ không thuộc AZ" },
      { content: "Đổi AZ của volume bằng cách sửa thuộc tính availability zone trong cấu hình volume" },
      { content: "Tạo snapshot của `vol-A`, tạo volume mới từ snapshot ở 1b rồi attach vào instance", correct: true },
      { content: "Bật Multi-Attach trên `vol-A` để instance ở AZ khác cùng gắn được volume" },
    ],
  },
  {
    domain: "Storage",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về EBS và EFS.",
    options: [
      { content: "Một volume EBS gp3 single-AZ có thể gắn đồng thời vào nhiều instance nằm ở các AZ khác nhau" },
      { content: "Nhiều instance ở nhiều AZ trong cùng Region có thể mount chung một EFS file system", correct: true },
      { content: "Instance gắn EFS như một block device trống nên phải tự tạo filesystem (`mkfs`) trước khi mount" },
      { content: "Dung lượng EFS tự tăng giảm theo lượng dữ liệu lưu, không cần cấp phát trước", correct: true },
    ],
  },
  {
    domain: "Storage",
    difficulty: "medium", type: "single_choice",
    stem: "Backend dùng credential của một IAM role chỉ có `s3:GetObject` để tạo presigned URL cho thao tác `PutObject`, hạn 15 phút, rồi trả về trình duyệt. Trình duyệt PUT file lên URL sau 1 phút. Kết quả?",
    options: [
      { content: "Thành công, vì presigned URL tự mang quyền của bucket cho bất kỳ ai cầm URL trong thời hạn còn hiệu lực" },
      { content: "Thành công, vì khi URL còn hạn thì S3 bỏ qua việc kiểm tra quyền của người đã ký URL đó và chỉ kiểm tra chữ ký" },
      { content: "Bị từ chối, vì presigned URL chỉ hỗ trợ tải xuống chứ không hỗ trợ tải lên" },
      { content: "Bị từ chối, vì quyền của URL không vượt quá quyền của principal đã ký, mà principal đó không có `s3:PutObject`", correct: true },
    ],
  },
  {
    domain: "Storage",
    difficulty: "medium", type: "multiple_choice",
    stem: "Chọn các phương án dùng S3 storage class phù hợp với yêu cầu nêu kèm.",
    options: [
      { content: "Ảnh chụp y tế giữ 7 năm, vài năm mới mở một lần nhưng phải hiện ngay: S3 Glacier Instant Retrieval", correct: true },
      { content: "Bản backup duy nhất, không tạo lại được, phải còn dữ liệu kể cả khi mất hẳn một AZ: S3 One Zone-IA" },
      { content: "Hồ sơ pháp lý giữ 10 năm, chấp nhận chờ khoảng 3–5 giờ mỗi lần cần đọc: S3 Glacier Flexible Retrieval", correct: true },
      { content: "Ảnh vài MB do người dùng tải lên, không đoán được ảnh nào hay được xem: S3 Intelligent-Tiering", correct: true },
    ],
  },
  {
    domain: "Storage",
    difficulty: "hard", type: "single_choice",
    stem: "Một bucket có bucket policy Allow `s3:GetObject` cho `Principal: \"*\"`, được gắn từ trước. Sau đó Block Public Access ở cấp tài khoản được bật đủ cả bốn tuỳ chọn. Người dùng ẩn danh (không credential) gọi GET một object trong bucket. Kết quả?",
    options: [
      { content: "Thành công, vì Block Public Access chỉ ngăn việc đặt policy mới, không đổi hiệu lực của policy đã gắn từ trước" },
      { content: "Bị từ chối, vì Block Public Access vô hiệu hoá quyền public của policy dù policy vẫn nằm trong bucket", correct: true },
      { content: "Thành công, vì Block Public Access chỉ áp dụng cho ACL chứ không áp dụng cho bucket policy" },
      { content: "Bị từ chối, vì khi bật Block Public Access, S3 tự xoá các bucket policy có Principal `*`" },
    ],
  },
  {
    domain: "Storage",
    difficulty: "hard", type: "single_choice",
    stem: "Bucket đã bật versioning, có một rule lifecycle duy nhất: Expiration cho object **hiện hành** sau 30 ngày (không có rule nào cho noncurrent version). Sau vài tháng, dung lượng lưu trữ gần như không giảm. Giải thích đúng?",
    options: [
      { content: "Expiration chỉ chuyển object sang storage class rẻ hơn sau 30 ngày chứ không xoá dữ liệu khỏi bucket" },
      { content: "Rule Expiration không có hiệu lực trên bucket đã bật versioning" },
      { content: "Expiration trên bucket versioned chỉ thêm delete marker; version cũ ở lại đến khi có rule xoá noncurrent version", correct: true },
      { content: "Object chỉ bị xoá khi mọi version của nó đều quá 30 ngày, mà version mới liên tục được tạo nên chưa bao giờ tới hạn" },
    ],
  },
  {
    domain: "Storage",
    difficulty: "hard", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về snapshot của volume EBS.",
    options: [
      { content: "Xoá snapshot đầu tiên của chuỗi không ảnh hưởng tới việc khôi phục từ các snapshot sau", correct: true },
      { content: "Phải chờ snapshot chuyển sang `completed` mới được ghi tiếp vào volume, nếu không dữ liệu mới sẽ lẫn vào snapshot" },
      { content: "Dữ liệu còn trong cache của hệ điều hành, chưa flush xuống volume, sẽ không có trong snapshot", correct: true },
      { content: "Khi không bật Fast Snapshot Restore, volume tạo từ snapshot vẫn đạt độ trễ tối ưu ngay ở lần đọc đầu tiên của mỗi block" },
    ],
  },

  // ───────────── VPC & networking ─────────────
  {
    domain: "VPC & networking",
    difficulty: "easy", type: "single_choice",
    stem: "Internet Gateway đã gắn vào VPC. Một instance có public IPv4 nhưng không ra được Internet và không SSH vào từ ngoài được, dù security group đã mở đúng. Nguyên nhân phổ biến nhất?",
    options: [
      { content: "NAT gateway chưa được tạo trong VPC nên instance không có đường ra" },
      { content: "Route table của subnet không có route `0.0.0.0/0` trỏ tới Internet Gateway", correct: true },
      { content: "Subnet chưa bật tự gán public IPv4 nên địa chỉ public của instance chưa có hiệu lực" },
      { content: "Internet Gateway chỉ hoạt động với Elastic IP chứ không với public IP thường" },
    ],
  },
  {
    domain: "VPC & networking",
    difficulty: "easy", type: "single_choice",
    stem: "Security group của một web server có đúng một inbound rule cho TCP 443 từ `0.0.0.0/0` và không có outbound rule nào (đã xoá hết); NACL giữ mặc định. Client từ Internet gửi request HTTPS tới server. Điều gì xảy ra với phản hồi?",
    options: [
      { content: "Phản hồi bị chặn vì không có outbound rule cho cổng ephemeral của client" },
      { content: "Phản hồi bị chặn vì outbound rule trống nghĩa là từ chối mọi lưu lượng đi ra, kể cả của kết nối đã được thiết lập" },
      { content: "Phản hồi vẫn tới client, vì outbound rule trống nghĩa là không giới hạn lưu lượng đi ra" },
      { content: "Phản hồi vẫn tới client, vì security group stateful tự cho phép luồng trả về của kết nối đã được cho phép vào", correct: true },
    ],
  },
  {
    domain: "VPC & networking",
    difficulty: "medium", type: "single_choice",
    stem: "NACL của subnet chứa web server có inbound Allow TCP 443 và outbound Allow TCP 443; các rule còn lại là Deny mặc định. Security group đã đúng. Client từ Internet có nhận được phản hồi HTTPS không?",
    options: [
      { content: "Có, vì NACL stateful nên phản hồi của kết nối 443 đã được cho phép vào sẽ tự động được cho phép đi ra" },
      { content: "Có, vì phản hồi xuất phát từ cổng 443 nên khớp với rule outbound cho TCP 443" },
      { content: "Không, vì NACL stateless nên outbound phải cho phép dải ephemeral port của client; rule 443 không khớp phản hồi", correct: true },
      { content: "Không, vì NACL chỉ áp dụng cho lưu lượng giữa các subnet chứ không áp dụng cho lưu lượng từ Internet" },
    ],
  },
  {
    domain: "VPC & networking",
    difficulty: "medium", type: "single_choice",
    stem: "ASG chạy các instance ứng dụng, số lượng và địa chỉ IP thay đổi liên tục. Database PostgreSQL chỉ được nhận kết nối từ các instance ứng dụng đó, không phải từ các instance khác trong cùng subnet. Inbound rule cổng 5432 của security group DB nên đặt thế nào?",
    options: [
      { content: "Source là ID security group của các instance ứng dụng; instance mới gắn SG đó được áp dụng rule tự động", correct: true },
      { content: "Source là CIDR của toàn bộ subnet ứng dụng, vì IP của instance mới do ASG tạo ra sẽ nằm trong subnet đó" },
      { content: "Source là Elastic IP của từng instance, cập nhật rule mỗi khi ASG thêm hoặc bớt instance" },
      { content: "Source là `0.0.0.0/0`, vì DB nằm trong private subnet nên chỉ ứng dụng truy cập được" },
    ],
  },
  {
    domain: "VPC & networking",
    difficulty: "medium", type: "single_choice",
    stem: "Instance trong private subnet cần tải bản cập nhật từ Internet nhưng không được nhận kết nối inbound khởi tạo từ Internet. Thiết kế nào đúng?",
    options: [
      { content: "Đặt NAT gateway (zonal) trong chính private subnet và trỏ `0.0.0.0/0` của subnet đó tới NAT gateway" },
      { content: "Trỏ `0.0.0.0/0` của private subnet tới Internet Gateway; instance không cần public IP vẫn ra được Internet" },
      { content: "Tạo VPC peering tới VPC mặc định rồi dùng Internet Gateway của VPC đó cho lưu lượng đi ra của private subnet" },
      { content: "Đặt NAT gateway (zonal) trong public subnet; private subnet trỏ `0.0.0.0/0` tới NAT gateway, public subnet tới IGW", correct: true },
    ],
  },
  {
    domain: "VPC & networking",
    difficulty: "hard", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về VPC endpoint.",
    options: [
      { content: "Gateway endpoint tạo ENI có IP private trong subnet và dùng security group để kiểm soát truy cập" },
      { content: "Gateway endpoint hoạt động nhờ route trỏ prefix list của dịch vụ tới endpoint", correct: true },
      { content: "Interface endpoint cần thêm vào route table của subnet một mục route riêng cho từng dịch vụ được truy cập qua nó" },
      { content: "Interface endpoint cho phép máy on-premises qua VPN hoặc Direct Connect truy cập dịch vụ bằng IP private của ENI", correct: true },
    ],
  },
  {
    domain: "VPC & networking",
    difficulty: "hard", type: "single_choice",
    stem: "VPC A và VPC B đã peering. VPC B có NAT gateway và Internet Gateway. Team đặt route `0.0.0.0/0` trong route table của subnet ở VPC A trỏ tới peering connection để dùng NAT gateway của B ra Internet. Điều gì xảy ra?",
    options: [
      { content: "Hoạt động, vì peering chuyển tiếp mọi lưu lượng mà VPC B có thể định tuyến" },
      { content: "Không hoạt động, vì peering không hỗ trợ đi qua NAT gateway hay Internet Gateway của VPC peer", correct: true },
      { content: "Không hoạt động, vì route table ở VPC B chưa có route `0.0.0.0/0` trỏ ngược về peering connection" },
      { content: "Hoạt động, miễn là bật tính năng transit routing trên peering connection ở cả hai phía" },
    ],
  },
  {
    domain: "VPC & networking",
    difficulty: "hard", type: "single_choice",
    stem: "Security group của một instance có một inbound rule duy nhất: TCP 22 từ `203.0.113.0/24`; outbound rule và NACL giữ mặc định. Một quản trị viên đang SSH từ `203.0.113.7` thì inbound rule đó bị xoá. Điều gì xảy ra?",
    options: [
      { content: "Phiên đang mở vẫn chạy, kết nối mới bị chặn; muốn cắt ngay phiên đó có thể thêm rule Deny ở NACL", correct: true },
      { content: "Phiên đang mở bị ngắt ngay và kết nối mới bị chặn, vì security group kiểm lại rule cho từng gói tin đi vào" },
      { content: "Phiên đang mở vẫn chạy và kết nối mới từ cùng IP vẫn vào được, vì IP đó đã nằm trong bảng connection tracking" },
      { content: "Phiên đang mở vẫn chạy đến khi instance reboot, và NACL cũng không cắt được vì nó chỉ xét gói mở kết nối" },
    ],
  },

  // ───────────── Databases & messaging ─────────────
  {
    domain: "Databases & messaging",
    difficulty: "easy", type: "single_choice",
    stem: "Một RDS instance production cần tự chuyển sang bản dự phòng ở AZ khác khi AZ hiện tại gặp sự cố, không cần can thiệp thủ công. Cấu hình nào đáp ứng?",
    options: [
      { content: "Tạo read replica ở AZ khác; khi primary lỗi RDS tự nâng replica lên làm primary" },
      { content: "Tăng kích thước instance và bật storage autoscaling để chịu được sự cố hạ tầng" },
      { content: "Bật Multi-AZ với một standby: RDS giữ bản sao đồng bộ ở AZ khác, tự failover và giữ nguyên endpoint", correct: true },
      { content: "Bật backup tự động và point-in-time restore, rồi restore sang AZ khác mỗi khi AZ hiện tại có sự cố" },
    ],
  },
  {
    domain: "Databases & messaging",
    difficulty: "easy", type: "single_choice",
    stem: "Consumer vừa nhận một message từ SQS Standard queue và đang xử lý. Nhận định nào đúng về message đó trong lúc này?",
    options: [
      { content: "Message tạm ẩn với các consumer khác trong visibility timeout; nếu không bị xoá kịp, message sẽ hiện lại", correct: true },
      { content: "Message bị xoá khỏi queue ngay khi consumer nhận, nên crash giữa chừng sẽ làm mất message" },
      { content: "Message vẫn hiện với các consumer khác và SQS đảm bảo chỉ consumer đầu tiên xử lý được nó" },
      { content: "Message bị khoá cho đến khi consumer gọi `DeleteMessage`, dù quá bao lâu cũng không hiện lại" },
    ],
  },
  {
    domain: "Databases & messaging",
    difficulty: "medium", type: "single_choice",
    stem: "Bảng DynamoDB `Orders` có partition key `customerId`, sort key `orderDate`. Ứng dụng Query theo một `customerId` có 10.000 đơn, kèm filter expression `status = \"PENDING\"`, và nhận về 5 đơn. Nhận định nào đúng về read capacity tiêu thụ?",
    options: [
      { content: "Tính theo 5 đơn trả về, vì DynamoDB áp filter ngay tại partition trước khi đọc item" },
      { content: "Tính theo toàn bộ đơn của khách đã đọc, vì filter chạy sau khi đọc item", correct: true },
      { content: "Tính theo toàn bộ bảng, vì có filter expression thì Query chuyển thành Scan" },
      { content: "Tính theo 5 đơn trả về, miễn là `status` được thêm vào projection expression của Query" },
    ],
  },
  {
    domain: "Databases & messaging",
    difficulty: "medium", type: "single_choice",
    stem: "Ứng dụng gọi `PutItem` rồi ngay sau đó đọc bằng `GetItem` với cấu hình mặc định, và đọc bằng `Query` trên một GSI. Nhận định nào đúng?",
    options: [
      { content: "Cả hai đều eventually consistent theo mặc định, và đặt `ConsistentRead=true` cho cả hai sẽ cho kết quả mới nhất" },
      { content: "`GetItem` mặc định là strongly consistent; chỉ đọc qua GSI mới có thể trả dữ liệu cũ" },
      { content: "Mặc định cả hai đều strongly consistent nên không cần cấu hình gì thêm cho ứng dụng đọc ngay sau khi ghi" },
      { content: "`GetItem` mặc định có thể trả dữ liệu cũ và có thể bật `ConsistentRead`; `Query` trên GSI chỉ hỗ trợ eventually consistent", correct: true },
    ],
  },
  {
    domain: "Databases & messaging",
    difficulty: "medium", type: "single_choice",
    stem: "Khi tạo đơn hàng, ba dịch vụ billing, shipping và analytics đều phải xử lý mỗi sự kiện; mỗi dịch vụ có tốc độ riêng và tự retry khi lỗi. Thiết kế nào đúng?",
    options: [
      { content: "Producer gửi sự kiện vào một SQS queue duy nhất và cả ba dịch vụ cùng poll queue đó" },
      { content: "Producer publish lên một SNS topic; cả ba dịch vụ dùng chung một SQS queue subscribe topic đó" },
      { content: "Producer publish lên một SNS topic; mỗi dịch vụ có SQS queue riêng subscribe topic đó", correct: true },
      { content: "Producer gửi vào một queue FIFO; mỗi dịch vụ đọc theo message group ID riêng của mình" },
    ],
  },
  {
    domain: "Databases & messaging",
    difficulty: "hard", type: "multiple_choice",
    stem: "Queue SQS Standard có visibility timeout 30 giây và redrive policy `maxReceiveCount = 3`. Mỗi message cần khoảng 120 giây để xử lý, consumer chỉ gọi `DeleteMessage` khi xong và không gia hạn timeout. Nhiều consumer rảnh poll liên tục. Chọn các nhận định đúng.",
    options: [
      { content: "Một message có thể được nhiều consumer xử lý cùng lúc dù không consumer nào gặp lỗi", correct: true },
      { content: "Chuyển sang queue FIFO và giữ nguyên timeout 30 giây là đủ để mỗi message được xử lý đúng một lần" },
      { content: "Message có thể bị chuyển sang dead-letter queue dù consumer đầu tiên vẫn đang xử lý bình thường", correct: true },
      { content: "Gia hạn bằng `ChangeMessageVisibility` trong lúc xử lý sẽ giảm việc giao lặp", correct: true },
    ],
  },
  {
    domain: "Databases & messaging",
    difficulty: "hard", type: "single_choice",
    stem: "Bảng ghi log sự kiện DynamoDB có partition key `eventDate` (dạng `2026-12-16`) và sort key `eventId` tăng dần theo thời gian. Hệ thống ghi hàng chục nghìn sự kiện mỗi giây. Dù capacity của bảng đã đặt rất lớn, ứng dụng vẫn bị throttling. Giải thích và cách sửa nào đúng?",
    options: [
      { content: "Mọi ghi trong ngày dồn vào một giá trị partition key nên một partition quá tải; thêm hậu tố phân mảnh vào khoá", correct: true },
      { content: "Sort key tăng dần làm DynamoDB phải sắp xếp lại partition ở mỗi lần ghi; đổi sang giá trị giảm dần sẽ hết throttling" },
      { content: "Capacity của bảng đang bị chia không đều; tăng thêm WCU của bảng lên cao hơn nữa là đủ để hết throttling" },
      { content: "Bảng chưa có GSI; thêm GSI trên `eventId` sẽ chia nhỏ tải ghi sang nhiều partition" },
    ],
  },
  {
    domain: "Databases & messaging",
    difficulty: "hard", type: "single_choice",
    stem: "Bảng DynamoDB chế độ provisioned có WCU dư nhiều và khoá phân tán đều. Sau khi thêm một GSI với WCU thấp, thao tác `PutItem` vào bảng gốc bắt đầu bị throttle. Giải thích đúng?",
    options: [
      { content: "GSI dùng chung WCU với bảng gốc nên mỗi lần ghi trừ hai lần vào capacity của bảng" },
      { content: "GSI không đủ WCU để nhận cập nhật nên DynamoDB throttle luôn thao tác ghi vào bảng gốc", correct: true },
      { content: "GSI được cập nhật đồng bộ trong cùng transaction nên mỗi lần ghi phải chờ khoá của index" },
      { content: "GSI đang backfill nên bảng gốc chỉ nhận ghi trở lại sau khi index chuyển sang `ACTIVE`" },
    ],
  },
];
