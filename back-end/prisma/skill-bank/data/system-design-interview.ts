import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 15 medium · 12 hard; 8 câu multiple_choice; 8 câu/domain. Số liệu trong đề là giả định, đã tính lại bằng script.
// Outbox, idempotency key, retry/backoff, CAP, error budget nằm ở topic software-architecture, không lặp lại ở đây.
export const SYSTEM_DESIGN_INTERVIEW: SkillSeedQuestion[] = [
  // Requirements & estimation
  {
    domain: "Requirements & estimation",
    difficulty: "easy", type: "single_choice",
    stem: "Ứng dụng có 10 triệu người dùng mỗi ngày, mỗi người mở trung bình 10 trang; mỗi trang là một request đọc. Trung bình hệ thống nhận khoảng bao nhiêu request mỗi giây?",
    options: [
      { content: "120" },
      { content: "70.000" },
      { content: "1.200", correct: true },
      { content: "12.000" },
    ],
  },
  {
    domain: "Requirements & estimation",
    difficulty: "easy", type: "multiple_choice",
    stem: "Đề bài là thiết kế một ứng dụng nhắn tin. Chọn những yêu cầu phi chức năng.",
    options: [
      { content: "Tin đã báo \"đã gửi\" thì không bị mất khi một máy chủ hỏng", correct: true },
      { content: "Người gửi xem được ai trong nhóm đã đọc tin" },
      { content: "Chịu được 50.000 tin mỗi giây vào giờ cao điểm", correct: true },
      { content: "Người dùng gửi được ảnh và video ngắn trong cuộc trò chuyện, kèm chú thích" },
      { content: "99% tin nhắn tới máy người nhận trong vòng 500 ms khi cả hai đang online", correct: true },
    ],
  },
  {
    domain: "Requirements & estimation",
    difficulty: "easy", type: "single_choice",
    stem: "Mỗi ngày người dùng tải lên 5 triệu ảnh, trung bình 2 MB mỗi ảnh. Mỗi ảnh được lưu thành 3 bản sao. Sau một năm cần khoảng bao nhiêu dung lượng?",
    options: [
      { content: "110 TB" },
      { content: "3,7 PB" },
      { content: "11 TB" },
      { content: "11 PB", correct: true },
    ],
  },
  {
    domain: "Requirements & estimation",
    difficulty: "medium", type: "single_choice",
    stem: "Giờ cao điểm có 200.000 người cùng xem video, mỗi người 5 Mbps. CDN phục vụ được 95% lưu lượng, phần còn lại về máy chủ gốc. Mỗi máy chủ gốc đẩy ra tối đa 8 Gbps. Cần ít nhất bao nhiêu máy chủ gốc?",
    options: [
      { content: "125" },
      { content: "7", correct: true },
      { content: "63" },
      { content: "2" },
    ],
  },
  {
    domain: "Requirements & estimation",
    difficulty: "medium", type: "single_choice",
    stem: "Dịch vụ rút gọn link tạo 100 triệu link mới mỗi ngày và giữ link trong 10 năm. Mã link chỉ gồm chữ thường, chữ hoa và chữ số. Mã cần dài ít nhất bao nhiêu ký tự để không hết mã?",
    options: [
      { content: "7", correct: true },
      { content: "5" },
      { content: "6" },
      { content: "9" },
    ],
  },
  {
    domain: "Requirements & estimation",
    difficulty: "medium", type: "single_choice",
    stem: "Trang sản phẩm có 1 tỷ lượt đọc mỗi ngày trên 200 triệu sản phẩm, mỗi bản ghi 1 KB. 20% sản phẩm hút 80% lượt đọc. Nếu cache luôn giữ đúng nhóm 20% này, cần khoảng bao nhiêu RAM cho dữ liệu, và trung bình còn bao nhiêu lượt đọc mỗi giây xuống cơ sở dữ liệu?",
    options: [
      { content: "200 GB và 230 lượt/giây" },
      { content: "40 GB và 2.300 lượt/giây", correct: true },
      { content: "160 GB và 2.300 lượt/giây" },
      { content: "40 GB và 9.300 lượt/giây" },
    ],
  },
  {
    domain: "Requirements & estimation",
    difficulty: "hard", type: "single_choice",
    stem: "Dịch vụ nhận 60.000 request/giây lúc cao điểm, mỗi máy chịu được 2.500 request/giây. Máy được chia đều ở 3 vùng (zone). Yêu cầu: mất hẳn một vùng đúng lúc cao điểm thì vẫn phục vụ đủ, không kịp bật thêm máy. Cần ít nhất tổng cộng bao nhiêu máy?",
    options: [
      { content: "36", correct: true },
      { content: "27" },
      { content: "24" },
      { content: "32" },
    ],
  },
  {
    domain: "Requirements & estimation",
    difficulty: "hard", type: "single_choice",
    stem: "Khi có bài mới, hệ thống ghi mã bài vào feed lưu sẵn của từng người theo dõi. Cụm lưu feed chịu tối đa 100.000 lượt ghi/giây, bình thường đã dùng 40%. Một người có 30 triệu người theo dõi đăng bài. Nếu dùng hết phần còn trống, người theo dõi cuối cùng thấy bài sau khoảng bao lâu?",
    options: [
      { content: "8 phút", correct: true },
      { content: "5 phút" },
      { content: "30 giây" },
      { content: "13 phút" },
    ],
  },
  // Load balancing & caching
  {
    domain: "Load balancing & caching",
    difficulty: "easy", type: "single_choice",
    stem: "Cùng một tên miền, `/api/*` phải tới cụm máy chủ API còn `/video/*` tới cụm xử lý video. Cần loại load balancer nào?",
    options: [
      { content: "Tầng 4, vì nó đọc được cổng và địa chỉ IP" },
      { content: "DNS round-robin, vì mỗi đường dẫn có một bản ghi riêng" },
      { content: "Tầng 7, vì nó đọc được đường dẫn của request HTTP", correct: true },
      { content: "Tầng 4, vì nó nhanh hơn tầng 7" },
    ],
  },
  {
    domain: "Load balancing & caching",
    difficulty: "easy", type: "single_choice",
    stem: "File `app.js` được đặt qua CDN với thời gian cache một năm. Sau khi phát hành bản mới, nhiều người vẫn chạy mã cũ. Cách nào xử lý tốt nhất cho mọi lần phát hành sau, mà vẫn giữ thời gian cache dài?",
    options: [
      { content: "Thêm nhiều điểm hiện diện (PoP) cho CDN" },
      { content: "Nhắc người dùng xoá cache trình duyệt sau mỗi lần phát hành" },
      { content: "Giảm thời gian cache của `app.js` xuống 5 giây" },
      { content: "Đặt tên file theo nội dung, ví dụ `app.3f9a1c.js`", correct: true },
    ],
  },
  {
    domain: "Load balancing & caching",
    difficulty: "easy", type: "single_choice",
    stem: "Cache chứa tối đa 3 khoá, loại khoá theo LRU. Lần lượt truy cập A, B, C, A, D; khoá nào chưa có thì được nạp vào. Khoá nào bị loại khi nạp D?",
    options: [
      { content: "D không được nạp vì cache đã đầy" },
      { content: "A" },
      { content: "B", correct: true },
      { content: "C" },
    ],
  },
  {
    domain: "Load balancing & caching",
    difficulty: "medium", type: "multiple_choice",
    stem: "Khoá `home:top` được đọc 5.000 lần mỗi giây, mất 2 giây để tính lại từ cơ sở dữ liệu. Mỗi lần khoá hết hạn, hàng nghìn truy vấn giống nhau cùng dồn xuống cơ sở dữ liệu. Chọn các cách xử lý đúng nguyên nhân.",
    options: [
      { content: "Tăng RAM của cụm cache để chứa được nhiều khoá hơn" },
      { content: "Làm mới khoá theo lịch, trước thời điểm hết hạn", correct: true },
      { content: "Chỉ cho một request tính lại, các request khác chờ kết quả đó", correct: true },
      { content: "Giảm thời gian sống của khoá để dữ liệu luôn mới" },
      { content: "Trả bản vừa hết hạn cho người đọc trong lúc một tiến trình nền tính lại", correct: true },
    ],
  },
  {
    domain: "Load balancing & caching",
    difficulty: "medium", type: "single_choice",
    stem: "Bốn máy chủ WebSocket A, B, C, D đứng sau load balancer. D vừa khởi động lại nên không có kết nối nào; A, B, C mỗi máy đang giữ 30.000 kết nối dài. Có thêm 12.000 kết nối mới và chưa ai ngắt. D nhận bao nhiêu kết nối mới nếu chia theo round-robin, và nếu chia theo least connections?",
    options: [
      { content: "4.000 và 12.000" },
      { content: "3.000 và 3.000" },
      { content: "3.000 và 12.000", correct: true },
      { content: "12.000 và 3.000" },
    ],
  },
  {
    domain: "Load balancing & caching",
    difficulty: "hard", type: "single_choice",
    stem: "Cụm cache chọn máy bằng `hash(key) % N`. Khi tăng từ 4 lên 5 máy, khoảng bao nhiêu phần trăm khoá đổi sang máy khác? Nếu dùng consistent hashing có nhiều node ảo thì khoảng bao nhiêu?",
    options: [
      { content: "80% và 50%" },
      { content: "80% và 20%", correct: true },
      { content: "20% và 5%" },
      { content: "25% và 20%" },
    ],
  },
  {
    domain: "Load balancing & caching",
    difficulty: "hard", type: "single_choice",
    stem: "Cụm cache 10 máy, mỗi máy chịu 100.000 lượt đọc/giây, khoá được chia theo hash. Một bài viết nổi tiếng nằm ở một khoá duy nhất và được đọc 300.000 lượt/giây; dữ liệu trễ vài giây là chấp nhận được. Cách nào giải quyết được?",
    options: [
      { content: "Tăng thời gian sống của khoá này từ 1 giờ lên 1 ngày" },
      { content: "Tăng cụm từ 10 lên 40 máy" },
      { content: "Đổi sang consistent hashing để chia khoá đều hơn" },
      { content: "Giữ thêm bản sao của khoá này trong bộ nhớ từng máy ứng dụng, sống vài giây", correct: true },
    ],
  },
  {
    domain: "Load balancing & caching",
    difficulty: "medium", type: "single_choice",
    stem: "Trước cơ sở dữ liệu có một Bloom filter chứa mọi mã sản phẩm đang tồn tại, tỉ lệ dương tính giả 1%. Không có cache. Có 500.000 request hỏi mã tồn tại và 1.000.000 request hỏi mã không tồn tại. Khoảng bao nhiêu request xuống tới cơ sở dữ liệu?",
    options: [
      { content: "515.000" },
      { content: "505.000" },
      { content: "510.000", correct: true },
      { content: "500.000" },
    ],
  },
  // Data partitioning & replication
  {
    domain: "Data partitioning & replication",
    difficulty: "easy", type: "multiple_choice",
    stem: "Máy chủ chính của cơ sở dữ liệu chạm 95% CPU, gần như toàn bộ do lượng ghi; bảng không có index thừa. Chọn những cách làm giảm tải ghi trên máy này.",
    options: [
      { content: "Cache kết quả của những truy vấn đọc nhiều nhất" },
      { content: "Chia bảng thành nhiều shard nằm trên các máy khác nhau", correct: true },
      { content: "Thêm ba read replica để chia tải cho máy chính" },
      { content: "Gom nhiều lượt ghi nhỏ qua hàng đợi rồi ghi theo lô", correct: true },
    ],
  },
  {
    domain: "Data partitioning & replication",
    difficulty: "easy", type: "single_choice",
    stem: "Ứng dụng chia sẻ ảnh lưu hàng trăm triệu ảnh, mỗi ảnh vài MB. Cách lưu nào hợp lý nhất?",
    options: [
      { content: "Ảnh nằm trong cột nhị phân của bảng `photos`" },
      { content: "Ảnh nằm trong Redis, bảng `photos` giữ khoá và thông tin mô tả" },
      { content: "Ảnh nằm trên ổ đĩa của máy chủ ứng dụng, bảng `photos` giữ đường dẫn" },
      { content: "Ảnh nằm trong object storage, bảng `photos` giữ khoá và thông tin mô tả", correct: true },
    ],
  },
  {
    domain: "Data partitioning & replication",
    difficulty: "easy", type: "single_choice",
    stem: "Cơ sở dữ liệu có một máy chính và các replica sao chép bất đồng bộ; mọi lượt đọc đi vào replica. Người dùng vừa sửa tên, tải lại trang thì thấy tên cũ, vài giây sau mới đúng. Cách sửa nào nhắm đúng vấn đề và ít ảnh hưởng hiệu năng nhất?",
    options: [
      { content: "Thêm replica để việc sao chép nhanh hơn" },
      { content: "Chuyển toàn bộ lượt đọc của mọi người về máy chính" },
      { content: "Tăng số lần thử lại khi đọc từ replica gặp lỗi" },
      { content: "Trong vài giây sau khi sửa, cho chính người đó đọc từ máy chính", correct: true },
    ],
  },
  {
    domain: "Data partitioning & replication",
    difficulty: "medium", type: "single_choice",
    stem: "Ứng dụng chat lưu tin nhắn trên nhiều shard. Truy vấn nhiều nhất là \"50 tin mới nhất của một cuộc trò chuyện\"; không có cuộc trò chuyện nào quá lớn. Nên chọn khoá chia shard nào?",
    options: [
      { content: "Mã cuộc trò chuyện, và sắp theo thời gian trong shard", correct: true },
      { content: "Mã tin nhắn, để tin được rải đều nhất" },
      { content: "Ngày gửi, để tin mới nằm cùng chỗ" },
      { content: "Mã người gửi, để tin của một người nằm cùng chỗ" },
    ],
  },
  {
    domain: "Data partitioning & replication",
    difficulty: "medium", type: "multiple_choice",
    stem: "Bảng đơn hàng được chia shard theo tháng tạo đơn, mỗi tháng một shard. Chọn các nhận định đúng.",
    options: [
      { content: "Thêm máy cho các shard của tháng cũ giúp giảm tải ghi của tháng hiện tại" },
      { content: "Xoá dữ liệu đã quá hạn lưu trữ có thể làm bằng cách bỏ cả shard", correct: true },
      { content: "Báo cáo tổng giá trị các đơn được tạo trong một tháng chỉ cần đọc một shard", correct: true },
      { content: "Gần như mọi đơn mới dồn vào một shard", correct: true },
      { content: "Tìm mọi đơn của một khách hàng chỉ cần đọc một shard" },
    ],
  },
  {
    domain: "Data partitioning & replication",
    difficulty: "medium", type: "single_choice",
    stem: "Dữ liệu có 5 bản sao. Một lượt ghi thành công khi W bản xác nhận, một lượt đọc hỏi R bản rồi lấy giá trị mới nhất. Cần: lượt đọc luôn chạm ít nhất một bản có lượt ghi thành công gần nhất, và vẫn đọc, ghi được khi 2 bản bị hỏng. Chọn cặp nào?",
    options: [
      { content: "W = 1, R = 5" },
      { content: "W = 2, R = 3" },
      { content: "W = 4, R = 2" },
      { content: "W = 3, R = 3", correct: true },
    ],
  },
  {
    domain: "Data partitioning & replication",
    difficulty: "hard", type: "single_choice",
    stem: "Bảng `users` chia shard theo `user_id`. Cần bảo đảm không có hai tài khoản trùng email, kể cả khi hai người đăng ký cùng lúc. Cách nào làm được mà không phải hỏi mọi shard?",
    options: [
      { content: "Thêm bảng `email → user_id` chia shard theo email, có ràng buộc unique, và ghi vào đó trước", correct: true },
      { content: "Đọc email từ read replica trước, không thấy thì mới thêm tài khoản" },
      { content: "Cache mọi email đã dùng trong bộ nhớ của từng máy ứng dụng rồi kiểm tra ở đó" },
      { content: "Đặt unique index trên cột `email` ở từng shard của `users`" },
    ],
  },
  {
    domain: "Data partitioning & replication",
    difficulty: "hard", type: "single_choice",
    stem: "Máy chính dùng khoá tự tăng và sao chép bất đồng bộ. Nó đã báo thành công cho đơn tới số 1050 thì hỏng hẳn; replica mới nhận tới đơn 1000 và được đưa lên làm máy chính. Hệ thống giao hàng bên ngoài đã nhận đủ các đơn tới 1050. Điều gì xảy ra với các đơn tiếp theo?",
    options: [
      { content: "Đơn mới bắt đầu từ 1051, không có đơn nào bị mất" },
      { content: "Đơn mới dùng lại các số 1001–1050 và trùng với đơn mà bên giao hàng đã nhận", correct: true },
      { content: "Replica từ chối ghi cho tới khi lấy lại đủ các đơn 1001–1050" },
      { content: "Đơn mới bắt đầu từ 1051, các đơn 1001–1050 bị mất" },
    ],
  },
  // Async processing & real-time delivery
  {
    domain: "Async processing & real-time delivery",
    difficulty: "easy", type: "single_choice",
    stem: "Người dùng tải video lên, hệ thống cần khoảng 5 phút để chuyển mã sang nhiều độ phân giải. API tải lên nên hoạt động thế nào?",
    options: [
      { content: "Chuyển mã độ phân giải thấp nhất trước rồi mới trả về" },
      { content: "Trả về ngay rồi chuyển mã trong một luồng nền của chính tiến trình API" },
      { content: "Giữ kết nối, trả về khi đã chuyển mã xong mọi độ phân giải" },
      { content: "Lưu video, đưa việc vào hàng đợi rồi trả về ngay kèm mã công việc", correct: true },
    ],
  },
  {
    domain: "Async processing & real-time delivery",
    difficulty: "easy", type: "single_choice",
    stem: "Ứng dụng chat có 1 triệu người đang mở. Mỗi máy hỏi server \"có tin mới không\" 5 giây một lần. Khi không ai nhắn gì, server nhận khoảng bao nhiêu request mỗi giây?",
    options: [
      { content: "200.000", correct: true },
      { content: "5.000" },
      { content: "5.000.000" },
      { content: "0" },
    ],
  },
  {
    domain: "Async processing & real-time delivery",
    difficulty: "medium", type: "single_choice",
    stem: "Hàng đợi nhận 1.200 việc/giây, 10 worker xử lý mỗi máy 100 việc/giây. Sau 10 phút, nhóm thêm 5 worker cùng tốc độ; lượng việc vào không đổi. Từ lúc thêm, mất khoảng bao lâu để hết phần tồn?",
    options: [
      { content: "2 phút" },
      { content: "80 giây" },
      { content: "400 giây", correct: true },
      { content: "10 phút" },
    ],
  },
  {
    domain: "Async processing & real-time delivery",
    difficulty: "medium", type: "single_choice",
    stem: "Một topic kiểu Kafka có 6 partition. Một consumer group đang có 6 consumer và xử lý không kịp. Nhóm tăng lên 10 consumer. Điều gì xảy ra?",
    options: [
      { content: "Tốc độ xử lý tăng khoảng 1,7 lần" },
      { content: "Mỗi message được giao cho hai consumer xử lý song song" },
      { content: "4 consumer không được giao partition nào", correct: true },
      { content: "Topic tự tăng lên 10 partition cho khớp số consumer" },
    ],
  },
  {
    domain: "Async processing & real-time delivery",
    difficulty: "medium", type: "multiple_choice",
    stem: "Trang web cần nhận cập nhật từ server ngay khi có. Chọn các nhận định đúng khi so sánh Server-Sent Events (SSE) và WebSocket.",
    options: [
      { content: "SSE chỉ dùng được với dữ liệu nhị phân, muốn gửi chữ phải mã hoá base64" },
      { content: "WebSocket tự gửi lại những tin phát ra trong lúc client mất mạng" },
      { content: "SSE chỉ đẩy theo chiều server tới client, client muốn gửi thì dùng request HTTP khác", correct: true },
      { content: "`EventSource` của trình duyệt tự kết nối lại khi mất kết nối", correct: true },
      { content: "Một kết nối WebSocket cho phép cả hai bên gửi bất cứ lúc nào", correct: true },
    ],
  },
  {
    domain: "Async processing & real-time delivery",
    difficulty: "hard", type: "single_choice",
    stem: "Dịch vụ chat giữ kết nối WebSocket và gửi tin cho người nhận bằng cách tra danh sách kết nối trong bộ nhớ. Chạy một máy thì ổn. Tăng lên 8 máy sau load balancer thì chỉ khoảng 1/8 số tin tới ngay, số còn lại phải tải lại trang mới thấy. Cách sửa nào đúng?",
    options: [
      { content: "Bật sticky session để mỗi người luôn vào lại đúng một máy" },
      { content: "Tăng bộ nhớ của mỗi máy để giữ được nhiều kết nối hơn" },
      { content: "Cho các máy chuyển tin cho nhau qua một kênh pub/sub dùng chung", correct: true },
      { content: "Đổi load balancer sang least connections để chia kết nối đều hơn" },
    ],
  },
  {
    domain: "Async processing & real-time delivery",
    difficulty: "hard", type: "multiple_choice",
    stem: "Hàng đợi ẩn message trong 30 giây sau khi giao cho worker; worker xoá message khi làm xong. Có nhiều worker và mỗi việc mất khoảng 45 giây. Chọn các nhận định đúng.",
    options: [
      { content: "Worker khác có thể nhận cùng message khi worker đầu vẫn đang làm", correct: true },
      { content: "Worker định kỳ gia hạn thời gian ẩn thì giảm hẳn số lần làm trùng", correct: true },
      { content: "Sau 30 giây message bị xoá, nên việc có thể mất nếu worker hỏng" },
      { content: "Dù tăng thời gian ẩn lên 60 giây, việc vẫn phải chịu được chuyện bị làm hai lần", correct: true },
      { content: "Thêm worker sẽ làm số lần làm trùng giảm xuống" },
    ],
  },
  {
    domain: "Async processing & real-time delivery",
    difficulty: "hard", type: "single_choice",
    stem: "Message của mỗi cuộc trò chuyện vào partition `hash(conversation_id) % số_partition`, mỗi partition do một consumer đọc tuần tự. Lúc hàng đang tồn nhiều, nhóm tăng từ 8 lên 12 partition. Rủi ro nào xuất hiện?",
    options: [
      { content: "Mọi consumer phải đọc lại toàn bộ message từ đầu" },
      { content: "Tin mới của một cuộc trò chuyện được xử lý trước tin cũ còn tồn ở partition khác", correct: true },
      { content: "Message cũ bị xoá khỏi 8 partition ban đầu" },
      { content: "Hai cuộc trò chuyện khác nhau bị gộp chung vào một partition" },
    ],
  },
  // Common designs
  {
    domain: "Common designs",
    difficulty: "easy", type: "single_choice",
    stem: "Dịch vụ rút gọn link phải đếm được mọi lượt nhấp, kể cả khi một người nhấp lại nhiều lần. Nên chuyển hướng bằng mã nào?",
    options: [
      { content: "304, vì trình duyệt dùng lại địa chỉ đã lưu" },
      { content: "302, vì mặc định trình duyệt không nhớ kết quả chuyển hướng", correct: true },
      { content: "404, vì trang đích không nằm trên dịch vụ này" },
      { content: "301, vì trình duyệt luôn hỏi lại server ở lần nhấp sau" },
    ],
  },
  {
    domain: "Common designs",
    difficulty: "easy", type: "single_choice",
    stem: "API giới hạn 100 request mỗi phút cho mỗi khoá. Khi một khoá vượt mức, nên trả về gì?",
    options: [
      { content: "200 kèm danh sách rỗng để client không báo lỗi" },
      { content: "403, rồi khoá API key cho tới khi người dùng liên hệ hỗ trợ" },
      { content: "429 kèm header `Retry-After` cho biết lúc nào gọi lại được", correct: true },
      { content: "503 kèm nội dung \"hệ thống bận\"" },
    ],
  },
  {
    domain: "Common designs",
    difficulty: "medium", type: "single_choice",
    stem: "API giới hạn 100 request mỗi phút bằng bộ đếm theo cửa sổ cố định, đặt lại về 0 ở giây 00 của mỗi phút. Một client gửi 100 request lúc 10:00:59 và 100 request lúc 10:01:01. Bao nhiêu request được chấp nhận?",
    options: [
      { content: "200", correct: true },
      { content: "150" },
      { content: "101" },
      { content: "100" },
    ],
  },
  {
    domain: "Common designs",
    difficulty: "medium", type: "single_choice",
    stem: "Bộ giới hạn token bucket chứa tối đa 20 token, nạp 5 token mỗi giây, mỗi request tốn 1 token, hết token thì từ chối. Client nghỉ rất lâu, rồi gửi 50 request cùng lúc ở giây 0 và 50 request cùng lúc ở giây 2. Tổng cộng bao nhiêu request được chấp nhận?",
    options: [
      { content: "30", correct: true },
      { content: "20" },
      { content: "40" },
      { content: "25" },
    ],
  },
  {
    domain: "Common designs",
    difficulty: "medium", type: "multiple_choice",
    stem: "Mạng xã hội tạo feed theo kiểu fan-out on write: khi có bài mới, mã bài được ghi ngay vào feed lưu sẵn của từng người theo dõi. Chọn các nhận định đúng.",
    options: [
      { content: "Mở feed nhanh, vì chỉ đọc một danh sách đã có sẵn", correct: true },
      { content: "Người vừa theo dõi một tài khoản thấy ngay các bài cũ của tài khoản đó mà không cần bước nào thêm" },
      { content: "Cách này tốn ít dung lượng lưu trữ hơn việc gom bài lúc mở feed" },
      { content: "Một bài của người có 20 triệu người theo dõi gây ra đợt ghi rất lớn", correct: true },
      { content: "Hệ thống tốn công ghi feed cho cả những người hiếm khi mở ứng dụng", correct: true },
    ],
  },
  {
    domain: "Common designs",
    difficulty: "hard", type: "single_choice",
    stem: "Mười máy API dùng chung Redis để giới hạn 100 request mỗi phút. Mỗi máy chạy: đọc bộ đếm bằng `GET`, nếu dưới 100 thì `SET` giá trị cộng 1 rồi cho qua. Lúc tải cao, có phút một khoá lọt tới 130 request. Cách sửa nào đúng?",
    options: [
      { content: "Đọc bộ đếm hai lần liên tiếp, chỉ cho qua nếu hai lần bằng nhau" },
      { content: "Tăng bộ đếm bằng `INCR` trước, rồi xét giá trị mà lệnh này trả về", correct: true },
      { content: "Dùng một mutex trong từng máy API quanh hai lệnh này" },
      { content: "Chuyển lệnh `GET` sang đọc ở replica của Redis để giảm tải" },
    ],
  },
  {
    domain: "Common designs",
    difficulty: "hard", type: "multiple_choice",
    stem: "Mã 64 bit được ghép từ: thời điểm tính bằng mili giây, mã máy 10 bit, số thứ tự 12 bit trong mili giây đó. Mỗi máy tự sinh mã. Chọn các nhận định đúng.",
    options: [
      { content: "Đồng hồ của một máy bị chỉnh lùi có thể làm máy đó sinh lại mã đã dùng", correct: true },
      { content: "Sắp theo mã luôn cho đúng thứ tự tạo, kể cả giữa các máy" },
      { content: "Hai máy bị cấu hình cùng mã máy có thể sinh ra mã trùng nhau", correct: true },
      { content: "Mỗi lần sinh mã phải hỏi một dịch vụ trung tâm" },
      { content: "Một máy sinh được tối đa 4.096 mã trong một mili giây", correct: true },
    ],
  },
  {
    domain: "Common designs",
    difficulty: "hard", type: "single_choice",
    stem: "Trang bán vé giữ ghế 10 phút trong lúc khách thanh toán; hết hạn thì ghế được nhả. Khách A giữ ghế 12 lúc 10:00. Lúc 10:10:30 khách B giữ được ghế này. Lúc 10:11, cổng thanh toán báo A đã trả tiền thành công. Xử lý nào đúng?",
    options: [
      { content: "Bán ghế cho cả A và B, rồi xếp lại chỗ khi khách tới nơi" },
      { content: "Bán ghế cho A, vì A đã trả tiền trước B" },
      { content: "Bỏ qua thông báo, vì lượt giữ ghế của A đã hết hạn" },
      { content: "Chỉ chốt ghế nếu A vẫn đang giữ; ở đây thì hoàn tiền cho A", correct: true },
    ],
  },
];
