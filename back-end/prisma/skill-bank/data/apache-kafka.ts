import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 8 câu multiple_choice; 8 câu/domain. Kafka 4 chế độ KRaft; cấu hình không nhắc tới thì để mặc định.
// Các hành vi thử được đã chạy trên Kafka thật; phần còn lại dựa vào tài liệu.
export const APACHE_KAFKA: SkillSeedQuestion[] = [
  // Topics, partitions & logs
  {
    domain: "Topics, partitions & logs",
    difficulty: "easy", type: "single_choice",
    stem: "Topic có 3 partition. Producer gửi lần lượt A, B, C và mỗi bản ghi rơi vào một partition khác nhau. Một consumer đọc cả ba partition sẽ nhận theo thứ tự nào?",
    options: [
      { content: "Luôn theo thứ tự tăng dần của số partition" },
      { content: "Luôn là C, B, A" },
      { content: "Không có thứ tự nào được bảo đảm", correct: true },
      { content: "Luôn là A, B, C" },
    ],
  },
  {
    domain: "Topics, partitions & logs",
    difficulty: "easy", type: "single_choice",
    stem: "Nhóm `billing` đã đọc và commit hết topic `orders`. Hôm sau, nhóm mới `report` bắt đầu đọc từ đầu topic. `report` nhận được gì, nếu dữ liệu chưa quá hạn lưu trữ?",
    options: [
      { content: "Toàn bộ bản ghi, vì việc đọc không xoá dữ liệu", correct: true },
      { content: "Chỉ những bản ghi được gửi sau khi `report` được tạo" },
      { content: "Không gì cả, vì bản ghi bị xoá sau khi được đọc" },
      { content: "Chỉ những bản ghi mà `billing` xử lý bị lỗi" },
    ],
  },
  {
    domain: "Topics, partitions & logs",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về offset.",
    options: [
      { content: "Hai bản ghi ở hai partition khác nhau có thể cùng offset", correct: true },
      { content: "Offset được đánh lại từ 0 sau khi mọi consumer đã đọc xong" },
      { content: "Mỗi consumer group ghi nhớ vị trí đọc riêng của mình", correct: true },
      { content: "Offset là duy nhất trong cả topic" },
      { content: "Trong một partition, bản ghi sau có offset lớn hơn bản ghi trước", correct: true },
    ],
  },
  {
    domain: "Topics, partitions & logs",
    difficulty: "medium", type: "single_choice",
    stem: "Topic đang có 12 partition nhưng lượng dữ liệu rất ít. Nhóm muốn còn 6 partition. Làm thế nào?",
    options: [
      { content: "Giảm số consumer còn 6, Kafka tự thu bớt partition cho khớp" },
      { content: "Chạy `kafka-topics.sh --alter --partitions 6`, dữ liệu được gộp lại" },
      { content: "Chạy `kafka-topics.sh --alter --partitions 6`, 6 partition cuối bị xoá" },
      { content: "Tạo topic mới có 6 partition rồi chuyển dữ liệu và ứng dụng sang", correct: true },
    ],
  },
  {
    domain: "Topics, partitions & logs",
    difficulty: "medium", type: "single_choice",
    stem: "Topic nhận đều 400 bản ghi/giây. Mỗi consumer xử lý được 50 bản ghi/giây, lần lượt từng bản ghi. Cần một consumer group theo kịp. Topic cần ít nhất bao nhiêu partition?",
    options: [
      { content: "8", correct: true },
      { content: "50" },
      { content: "4" },
      { content: "1" },
    ],
  },
  {
    domain: "Topics, partitions & logs",
    difficulty: "medium", type: "single_choice",
    stem: "Topic `user-settings` dùng mã người dùng làm key, mỗi bản ghi chứa toàn bộ cài đặt mới nhất. Dịch vụ mới khởi động cần dựng lại cài đặt hiện tại của mọi người dùng từ topic, kể cả người không đổi gì suốt hai năm. Nên chọn chính sách lưu nào?",
    options: [
      { content: "`cleanup.policy=delete` với `retention.ms` là 7 ngày" },
      { content: "`cleanup.policy=compact`", correct: true },
      { content: "`cleanup.policy=delete` với `retention.ms=0`" },
      { content: "`cleanup.policy=delete` với `retention.bytes` là 1 GB" },
    ],
  },
  {
    domain: "Topics, partitions & logs",
    difficulty: "hard", type: "single_choice",
    stem: "Topic có `retention.ms` là 1 giờ, các cấu hình khác mặc định (segment đóng khi đủ 1 GB hoặc 7 ngày). Topic mới tạo hôm nay, mỗi phút nhận vài bản ghi nhỏ. Bản ghi gửi cách đây 5 giờ còn đọc được không?",
    options: [
      { content: "Không, vì mỗi bản ghi bị xoá đúng 1 giờ sau khi gửi" },
      { content: "Không, vì consumer bỏ qua mọi bản ghi đã quá `retention.ms`" },
      { content: "Còn, vì `retention.ms` chỉ áp dụng cho bản ghi đã được đọc" },
      { content: "Còn, vì nó nằm chung segment với những bản ghi vừa được gửi", correct: true },
    ],
  },
  {
    domain: "Topics, partitions & logs",
    difficulty: "hard", type: "single_choice",
    stem: "Topic nhận bản ghi đều, giữ dữ liệu 24 giờ, segment được đóng và dọn thường xuyên. Một consumer group có `auto.offset.reset=earliest` đang đọc kịp thì bị tắt 36 giờ rồi chạy lại; offset đã commit của nó vẫn còn. Nhóm đọc tiếp từ đâu?",
    options: [
      { content: "Từ bản ghi cũ nhất còn lại, mất khoảng 12 giờ dữ liệu", correct: true },
      { content: "Nhóm dừng với lỗi cho tới khi có người đặt lại offset" },
      { content: "Từ đúng offset đã commit, không mất gì" },
      { content: "Từ bản ghi mới nhất, mất khoảng 36 giờ dữ liệu" },
    ],
  },
  // Producers
  {
    domain: "Producers",
    difficulty: "easy", type: "single_choice",
    stem: "Muốn mọi sự kiện của cùng một đơn hàng được đọc theo đúng thứ tự gửi. Producer cần làm gì?",
    options: [
      { content: "Gửi mọi sự kiện mà không đặt key" },
      { content: "Gửi mọi sự kiện với key là mã đơn hàng", correct: true },
      { content: "Gửi mỗi loại sự kiện với một key riêng" },
      { content: "Gửi mọi sự kiện với key là thời điểm gửi" },
    ],
  },
  {
    domain: "Producers",
    difficulty: "easy", type: "single_choice",
    stem: "Giá trị `acks` nào làm giảm khả năng mất bản ghi nhiều nhất?",
    options: [
      { content: "`acks=all`", correct: true },
      { content: "`acks=0`" },
      { content: "`acks=1`" },
      { content: "Cả ba như nhau, chỉ khác tốc độ" },
    ],
  },
  {
    domain: "Producers",
    difficulty: "easy", type: "single_choice",
    stem: "Tăng `linger.ms` của producer từ 0 lên 50 thường dẫn tới điều gì?",
    options: [
      { content: "Mỗi bản ghi có thể trễ thêm, nhưng gom được batch lớn hơn", correct: true },
      { content: "Producer chỉ thử lại sau 50 ms khi gửi lỗi" },
      { content: "Mỗi bản ghi đi nhanh hơn, nhưng số request tăng" },
      { content: "Bản ghi nằm trên broker thêm 50 ms rồi consumer mới đọc được" },
    ],
  },
  {
    domain: "Producers",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in `xong` và không báo lỗi, nhưng consumer thường không thấy bản ghi nào. Nguyên nhân là gì?\n\n```java\nvar producer = new KafkaProducer<String, String>(props);\nfor (var order : orders) {\n    producer.send(new ProducerRecord<>(\"orders\", order.id(), order.json()));\n}\nSystem.out.println(\"xong\");\nSystem.exit(0);\n```",
    options: [
      { content: "Producer phải gọi `subscribe()` vào topic trước khi gửi" },
      { content: "Bản ghi cần được commit bằng `commitSync()` thì consumer mới thấy" },
      { content: "`send()` chỉ đưa vào bộ đệm, tiến trình thoát trước khi gửi đi", correct: true },
      { content: "`send()` chỉ thật sự gửi khi có callback đi kèm" },
    ],
  },
  {
    domain: "Producers",
    difficulty: "medium", type: "multiple_choice",
    stem: "Producer gửi rất nhiều bản ghi JSON nhỏ. Chọn các thay đổi thường làm tăng thông lượng.",
    options: [
      { content: "Đặt `compression.type=lz4`", correct: true },
      { content: "Đặt `max.in.flight.requests.per.connection=1`" },
      { content: "Tăng `batch.size` và `linger.ms`", correct: true },
      { content: "Đổi `acks=1` thành `acks=all`" },
      { content: "Gọi `send(record).get()` sau mỗi bản ghi" },
    ],
  },
  {
    domain: "Producers",
    difficulty: "hard", type: "single_choice",
    stem: "Producer đặt `enable.idempotence=false`, `acks=all`, cho phép gửi lại và tối đa 5 request đang bay. Batch 1 rồi batch 2 cùng đi tới một partition. Broker từ chối batch 1 vì lỗi tạm thời, chưa ghi gì, nên producer gửi lại; trong lúc đó batch 2 được ghi thành công. Trong partition, thứ tự là gì?",
    options: [
      { content: "Batch 1 rồi batch 2" },
      { content: "Batch 1, batch 2, batch 1" },
      { content: "Chỉ có batch 2" },
      { content: "Batch 2 rồi batch 1", correct: true },
    ],
  },
  {
    domain: "Producers",
    difficulty: "hard", type: "multiple_choice",
    stem: "Producer bật `enable.idempotence=true`, không dùng transaction. Chọn các nhận định đúng.",
    options: [
      { content: "Consumer không bao giờ xử lý một bản ghi hai lần" },
      { content: "Code ứng dụng gọi `send()` hai lần với cùng nội dung thì chỉ một bản ghi được lưu" },
      { content: "Thứ tự trong partition được giữ dù có tới 5 request đang bay", correct: true },
      { content: "Ứng dụng khởi động lại rồi gửi lại cùng đơn hàng thì broker nhận ra và bỏ qua" },
      { content: "Batch bị producer tự gửi lại do mất phản hồi sẽ không bị ghi trùng", correct: true },
    ],
  },
  {
    domain: "Producers",
    difficulty: "hard", type: "single_choice",
    stem: "Dịch vụ A viết bằng Java và dịch vụ B viết bằng Python (thư viện dựa trên librdkafka) cùng gửi vào topic `orders`, cùng dùng mã đơn làm key, cả hai để partitioner mặc định. Các sự kiện của cùng một đơn đôi khi nằm ở hai partition. Vì sao?",
    options: [
      { content: "Hai thư viện mặc định dùng hàm băm khác nhau để chọn partition", correct: true },
      { content: "Broker chia lại các key mỗi khi có producer mới kết nối vào topic" },
      { content: "Một key chỉ giữ nguyên partition trong phạm vi một kết nối" },
      { content: "Python gửi key dạng UTF-8 còn broker chỉ băm được key dạng ASCII" },
    ],
  },
  // Consumers & groups
  {
    domain: "Consumers & groups",
    difficulty: "easy", type: "single_choice",
    stem: "Topic có 3 partition, một consumer group có 3 consumer đang đọc đều. Một consumer bị sập. Điều gì xảy ra với partition của nó?",
    options: [
      { content: "Không ai đọc cho tới khi consumer đó chạy lại" },
      { content: "Cả nhóm dừng đọc cho tới khi đủ 3 consumer" },
      { content: "Bị xoá và dữ liệu chuyển sang hai partition kia" },
      { content: "Được giao cho một trong hai consumer còn lại", correct: true },
    ],
  },
  {
    domain: "Consumers & groups",
    difficulty: "easy", type: "single_choice",
    stem: "Một consumer group mới, chưa từng commit, chạy với `auto.offset.reset=latest`. Topic đang có 1.000 bản ghi. Nhóm đọc được gì?",
    options: [
      { content: "Cả 1.000 bản ghi, rồi tới các bản ghi mới" },
      { content: "Chỉ bản ghi thứ 1.000, rồi tới các bản ghi mới" },
      { content: "Không gì cả, cho tới khi có người đặt offset cho nhóm" },
      { content: "Chỉ các bản ghi được gửi sau khi nhóm bắt đầu đọc", correct: true },
    ],
  },
  {
    domain: "Consumers & groups",
    difficulty: "easy", type: "single_choice",
    stem: "Ở một partition, bản ghi tiếp theo được ghi sẽ có offset 1500, còn consumer group đã commit offset 1200. Lag của nhóm ở partition này là bao nhiêu?",
    options: [
      { content: "1200" },
      { content: "2700" },
      { content: "300", correct: true },
      { content: "0" },
    ],
  },
  {
    domain: "Consumers & groups",
    difficulty: "medium", type: "single_choice",
    stem: "Consumer tắt auto commit, nhận một lượt các bản ghi có offset từ 100 đến 104 và chỉ commit sau khi xử lý xong cả lượt. Nó xử lý xong 100, 101, 102 rồi bị sập. Consumer thay thế bắt đầu từ offset nào?",
    options: [
      { content: "105" },
      { content: "100", correct: true },
      { content: "103" },
      { content: "102" },
    ],
  },
  {
    domain: "Consumers & groups",
    difficulty: "medium", type: "multiple_choice",
    stem: "Mỗi lượt `poll()` trả về 500 bản ghi và mất 8 phút để xử lý; `max.poll.interval.ms` là 5 phút. Consumer liên tục bị đẩy khỏi nhóm dù tiến trình vẫn sống. Chọn các cách sửa đúng nguyên nhân.",
    options: [
      { content: "Giảm `max.poll.records`", correct: true },
      { content: "Giảm `heartbeat.interval.ms`" },
      { content: "Tăng `session.timeout.ms`" },
      { content: "Tăng `max.poll.interval.ms`", correct: true },
      { content: "Tăng `fetch.min.bytes`" },
    ],
  },
  {
    domain: "Consumers & groups",
    difficulty: "medium", type: "single_choice",
    stem: "Dịch vụ gửi email và dịch vụ thống kê đều cần nhận đủ mọi sự kiện đơn hàng. Hiện cả hai dùng chung `group.id=orders-app` và mỗi bên chỉ nhận được một phần. Sửa thế nào?",
    options: [
      { content: "Đặt `auto.offset.reset=earliest` cho cả hai" },
      { content: "Tăng số partition của topic lên gấp đôi" },
      { content: "Cho producer gửi mỗi sự kiện hai lần" },
      { content: "Cho mỗi dịch vụ một `group.id` riêng", correct: true },
    ],
  },
  {
    domain: "Consumers & groups",
    difficulty: "hard", type: "single_choice",
    stem: "Consumer bật auto commit. Vòng lặp `poll()` chuyển bản ghi cho một thread pool rồi gọi `poll()` tiếp ngay, không chờ xử lý xong. Tiến trình bị kill khi còn 200 bản ghi nằm chờ trong pool. Khi chạy lại, chuyện gì có thể xảy ra?",
    options: [
      { content: "Cả 200 bản ghi chắc chắn được đọc lại, vì chúng chưa được xử lý" },
      { content: "Một phần hoặc cả 200 bản ghi bị bỏ qua, vì offset đã được commit", correct: true },
      { content: "Broker giao lại đúng 200 bản ghi đó, vì chúng chưa được xác nhận" },
      { content: "Nhóm đọc lại topic từ bản ghi đầu tiên, vì tiến trình bị kill" },
    ],
  },
  {
    domain: "Consumers & groups",
    difficulty: "hard", type: "single_choice",
    stem: "Consumer xử lý song song các bản ghi của một partition. Offset 10, 11 và 13 đã xong, offset 12 vẫn đang chạy. Để khi sập không bỏ sót bản ghi nào và làm lại ít nhất, nên commit giá trị nào? Offset commit là vị trí sẽ đọc tiếp.",
    options: [
      { content: "10" },
      { content: "12", correct: true },
      { content: "14" },
      { content: "11" },
    ],
  },
  // Replication & durability
  {
    domain: "Replication & durability",
    difficulty: "easy", type: "single_choice",
    stem: "Topic có `replication.factor=3`, mọi replica đang đồng bộ. Broker giữ leader của một partition bị sập. Điều gì xảy ra?",
    options: [
      { content: "Một replica đang đồng bộ lên làm leader, partition hoạt động tiếp", correct: true },
      { content: "Dữ liệu được dựng lại từ bộ đệm của các consumer đang đọc" },
      { content: "Producer phải tạo lại topic trên một broker khác rồi gửi lại" },
      { content: "Partition ngừng hoạt động cho tới khi broker đó chạy lại" },
    ],
  },
  {
    domain: "Replication & durability",
    difficulty: "easy", type: "multiple_choice",
    stem: "Một partition có 3 replica, không cấu hình cho consumer đọc từ follower. Chọn các nhận định đúng.",
    options: [
      { content: "Ở mỗi thời điểm chỉ có một replica là leader", correct: true },
      { content: "Ba replica nên nằm trên cùng một broker để sao chép nhanh" },
      { content: "Consumer đọc từ leader", correct: true },
      { content: "Producer chia đều lượt ghi cho ba replica" },
      { content: "Follower lấy dữ liệu từ leader", correct: true },
    ],
  },
  {
    domain: "Replication & durability",
    difficulty: "medium", type: "single_choice",
    stem: "Topic có `replication.factor=3`, `min.insync.replicas=2`; producer dùng `acks=all`. Hai trong ba broker giữ partition bị sập, ISR chỉ còn leader; controller vẫn hoạt động. Điều gì xảy ra với partition này?",
    options: [
      { content: "Đọc và ghi đều bình thường" },
      { content: "Ghi được nhận nhưng chỉ lưu trong bộ nhớ của broker còn lại" },
      { content: "Ghi bị từ chối, dữ liệu đã commit vẫn đọc được", correct: true },
      { content: "Ghi bình thường, đọc bị từ chối" },
    ],
  },
  {
    domain: "Replication & durability",
    difficulty: "medium", type: "single_choice",
    stem: "Producer dùng `acks=1`. Leader ghi xong, trả lời thành công rồi hỏng hẳn trước khi follower kịp sao chép. Bản ghi đó ra sao?",
    options: [
      { content: "Bị mất, dù producer đã nhận được phản hồi thành công", correct: true },
      { content: "Vẫn còn, vì leader mới đòi lại dữ liệu từ producer" },
      { content: "Được ghi hai lần, ở leader cũ và leader mới" },
      { content: "Vẫn còn, vì producer đã nhận được phản hồi thành công" },
    ],
  },
  {
    domain: "Replication & durability",
    difficulty: "medium", type: "single_choice",
    stem: "Cụm có 3 broker. Yêu cầu: một broker bất kỳ hỏng thì vẫn ghi được, và không mất bản ghi nào đã báo thành công. Chọn cấu hình nào?",
    options: [
      { content: "`replication.factor=3`, `min.insync.replicas=3`, `acks=all`" },
      { content: "`replication.factor=3`, `min.insync.replicas=2`, `acks=all`", correct: true },
      { content: "`replication.factor=3`, `min.insync.replicas=2`, `acks=1`" },
      { content: "`replication.factor=2`, `min.insync.replicas=2`, `acks=all`" },
    ],
  },
  {
    domain: "Replication & durability",
    difficulty: "hard", type: "single_choice",
    stem: "Topic có `replication.factor=3`, `min.insync.replicas=1`; producer dùng `acks=all`. Hai follower bị tụt lại và rời khỏi ISR, sau đó leader hỏng ổ đĩa, không khôi phục được. Những bản ghi được báo thành công ngay trước đó có an toàn không?",
    options: [
      { content: "Có, vì `acks=all` luôn chờ đủ ba bản sao rồi mới trả lời" },
      { content: "Có, vì follower lấy nốt phần còn thiếu từ producer" },
      { content: "Không, vì lúc đó `acks=all` chỉ còn chờ một mình leader", correct: true },
      { content: "Không, vì `acks=all` chỉ có tác dụng khi dùng transaction" },
    ],
  },
  {
    domain: "Replication & durability",
    difficulty: "hard", type: "single_choice",
    stem: "Partition có 3 replica, cả ba trong ISR. Bản ghi cuối cùng ở leader có offset 104, ở hai follower là 101 và 102. Không có transaction. Bản ghi mới nhất mà consumer đọc được từ leader có offset bao nhiêu?",
    options: [
      { content: "104" },
      { content: "102" },
      { content: "103" },
      { content: "101", correct: true },
    ],
  },
  {
    domain: "Replication & durability",
    difficulty: "hard", type: "single_choice",
    stem: "Topic có `replication.factor=3`, `min.insync.replicas=1`. ISR chỉ còn broker 1 vì broker 2 và 3 đã tụt lại. Broker 1 sập, broker 2 và 3 vẫn chạy. Với `unclean.leader.election.enable=false`, partition ra sao?",
    options: [
      { content: "Broker 2 hoặc 3 lên làm leader nhưng chỉ cho đọc" },
      { content: "Broker 2 hoặc 3 lên làm leader, các bản ghi còn thiếu bị bỏ" },
      { content: "Không có leader cho tới khi broker 1 chạy lại", correct: true },
      { content: "Broker 2 và 3 gộp dữ liệu với nhau rồi bầu leader, không mất gì" },
    ],
  },
  // Delivery semantics & operations
  {
    domain: "Delivery semantics & operations",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn những nhu cầu hợp với Kafka.",
    options: [
      { content: "Tra cứu một đơn hàng bất kỳ theo mã ngay khi người dùng mở trang" },
      { content: "Gọi dịch vụ tính thuế và chờ kết quả ngay trong request của người dùng" },
      { content: "Thu thập log từ hàng trăm máy chủ để xử lý sau", correct: true },
      { content: "Nhiều hệ thống cùng nhận luồng sự kiện đơn hàng, mỗi bên đọc theo tốc độ riêng", correct: true },
      { content: "Phát lại sự kiện của tuần trước để dựng lại một bảng báo cáo", correct: true },
    ],
  },
  {
    domain: "Delivery semantics & operations",
    difficulty: "easy", type: "single_choice",
    stem: "Lag của một consumer group tăng đều suốt 6 giờ, còn tốc độ gửi vào topic không đổi. Điều đó cho biết gì?",
    options: [
      { content: "Producer đang gửi trùng bản ghi" },
      { content: "Nhóm đã đọc hết topic và đang chờ bản ghi mới" },
      { content: "Nhóm xử lý chậm hơn tốc độ bản ghi tới", correct: true },
      { content: "Broker đang xoá bản ghi trước khi nhóm đọc" },
    ],
  },
  {
    domain: "Delivery semantics & operations",
    difficulty: "medium", type: "single_choice",
    stem: "Cần truyền file video 50 MB giữa các dịch vụ. Gửi thẳng vào Kafka với cấu hình mặc định thì lỗi vì bản ghi quá lớn. Cách nào hợp lý nhất?",
    options: [
      { content: "Tăng giới hạn kích thước bản ghi trên broker, producer và consumer lên 50 MB" },
      { content: "Tăng số partition để mỗi partition nhận một phần của file" },
      { content: "Bật `compression.type=gzip` cho producer" },
      { content: "Lưu file vào object storage, gửi đường dẫn và thông tin file qua Kafka", correct: true },
    ],
  },
  {
    domain: "Delivery semantics & operations",
    difficulty: "medium", type: "multiple_choice",
    stem: "Dữ liệu dùng Avro. Consumer được nâng lên schema mới trước và vẫn phải đọc được các bản ghi ghi bằng schema cũ. Chọn các thay đổi an toàn.",
    options: [
      { content: "Đổi tên trường `phone` thành `mobile`, không khai báo alias hay giá trị mặc định" },
      { content: "Đổi kiểu trường `quantity` từ `int` sang `string`" },
      { content: "Thêm trường `taxCode` không có giá trị mặc định" },
      { content: "Thêm trường `note` có giá trị mặc định", correct: true },
      { content: "Bỏ trường `fax` không còn dùng", correct: true },
    ],
  },
  {
    domain: "Delivery semantics & operations",
    difficulty: "medium", type: "single_choice",
    stem: "Bản phát hành lỗi đã xử lý sai mọi bản ghi từ 9 giờ sáng. Bản sửa đã sẵn sàng, dữ liệu vẫn còn trong topic. Muốn cùng consumer group đó đọc lại từ 9 giờ thì làm gì?",
    options: [
      { content: "Đặt `auto.offset.reset=earliest` rồi khởi động lại mọi consumer của nhóm" },
      { content: "Dừng cả nhóm, đặt lại offset theo mốc 9 giờ, rồi chạy bản sửa", correct: true },
      { content: "Đặt lại offset theo mốc 9 giờ trong lúc nhóm vẫn đang chạy bản cũ" },
      { content: "Xoá topic rồi tạo lại để producer gửi lại từ mốc 9 giờ" },
    ],
  },
  {
    domain: "Delivery semantics & operations",
    difficulty: "hard", type: "multiple_choice",
    stem: "Ứng dụng đọc topic A, tính toán, gửi email, ghi kết quả vào topic B và commit offset; phần ghi và commit nằm trong một transaction của Kafka. Chọn các nhận định đúng.",
    options: [
      { content: "Kết quả ở topic B và offset đã đọc ở topic A cùng có hiệu lực hoặc cùng không", correct: true },
      { content: "Transaction bị huỷ rồi chạy lại thì email có thể bị gửi lần nữa", correct: true },
      { content: "Transaction bị huỷ thì email đã gửi cũng được thu hồi" },
      { content: "Consumer của topic B để `isolation.level` mặc định có thể đọc phải kết quả của transaction bị huỷ", correct: true },
      { content: "Nếu kết quả được ghi vào PostgreSQL thay cho topic B thì vẫn có bảo đảm như trên" },
    ],
  },
  {
    domain: "Delivery semantics & operations",
    difficulty: "hard", type: "single_choice",
    stem: "Producer P1 mở transaction, gửi một bản ghi vào partition 0 rồi treo, chưa commit cũng chưa huỷ. Sau đó producer P2, không dùng transaction, gửi 100 bản ghi vào cùng partition. Consumer `read_committed` thấy gì trước khi transaction của P1 hết hạn?",
    options: [
      { content: "Báo lỗi, vì partition có transaction đang mở" },
      { content: "100 bản ghi của P2" },
      { content: "Không bản ghi nào trong số này", correct: true },
      { content: "Cả 101 bản ghi" },
    ],
  },
  {
    domain: "Delivery semantics & operations",
    difficulty: "hard", type: "single_choice",
    stem: "Consumer gặp bản ghi lỗi thì đẩy nó sang topic `orders-retry` để 5 phút sau thử lại, và đọc tiếp các bản ghi sau. Key là mã đơn. Đơn 42 có `Paid` rồi `Shipped`; `Paid` lỗi tạm thời ở lần đầu. Rủi ro nào xuất hiện?",
    options: [
      { content: "`Shipped` bị chặn lại cho tới khi `Paid` xong" },
      { content: "`Shipped` được xử lý trước `Paid`", correct: true },
      { content: "`Paid` và `Shipped` bị gộp thành một bản ghi" },
      { content: "`Paid` bị mất, vì offset của nó đã được commit" },
    ],
  },
];
