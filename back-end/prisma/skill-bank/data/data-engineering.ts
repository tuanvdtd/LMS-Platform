import type { SkillSeedQuestion } from '../types.ts';

// 15 easy · 15 medium · 15 hard; 9 câu multiple_choice; 9 câu/domain.
// Trung lập công cụ; Airflow, Kafka, Spark, Parquet, Iceberg ghi rõ trong đề. Câu có số liệu đã chạy lại bằng Python 3 (sqlite3, pandas, pyarrow);
// khái niệm đối chiếu docs của Airflow, Kafka, Spark, Flink, Iceberg, Avro và Kimball Group. Vị trí đúng rải có chủ ý (validateBank strict kiểm).
export const DATA_ENGINEERING: SkillSeedQuestion[] = [
  // ───────────── Data modeling & warehousing ─────────────
  {
    domain: "Data modeling & warehousing",
    difficulty: "easy", type: "single_choice",
    stem: "Bảng `fact_sales` có grain: một dòng cho mỗi sản phẩm, ở mỗi cửa hàng, trong mỗi ngày; measure là tổng số lượng và tổng doanh thu. Nếu chỉ có bảng này cùng các dimension ngày, cửa hàng, sản phẩm thì câu hỏi nào **không** trả lời được?",
    options: [
      { content: "Ba cửa hàng nào có doanh thu cao nhất trong quý trước?" },
      { content: "Trong tháng 6, một cửa hàng đạt doanh thu trung bình bao nhiêu mỗi ngày?" },
      { content: "Trong tháng 6, có bao nhiêu hoá đơn mua từ hai sản phẩm khác nhau trở lên?", correct: true },
      { content: "Mỗi sản phẩm đóng góp bao nhiêu phần trăm doanh thu của một cửa hàng?" },
    ],
  },
  {
    domain: "Data modeling & warehousing",
    difficulty: "easy", type: "single_choice",
    stem: "Hệ thống đặt vé xử lý hàng trăm giao dịch ghi mỗi giây, mỗi giao dịch sửa vài dòng theo khoá. Bộ phận phân tích muốn chạy báo cáo quét hàng trăm triệu dòng, gom theo tháng và theo tuyến, số liệu trễ một ngày vẫn dùng được. Cách bố trí nào hợp lý nhất?",
    options: [
      { content: "Sao chép định kỳ sang kho dữ liệu lưu theo cột, dựng star schema và chạy báo cáo ở đó", correct: true },
      { content: "Chạy báo cáo ngay trên cơ sở dữ liệu giao dịch, thêm index cho các cột dùng trong báo cáo" },
      { content: "Chuẩn hoá cơ sở dữ liệu giao dịch thêm một mức, để mỗi báo cáo đọc những bảng nhỏ hơn" },
      { content: "Chuyển cơ sở dữ liệu giao dịch sang lưu theo cột, để giao dịch và báo cáo dùng chung một bảng" },
    ],
  },
  {
    domain: "Data modeling & warehousing",
    difficulty: "easy", type: "multiple_choice",
    stem: "Trong fact bán hàng theo grain ngày × cửa hàng × sản phẩm, chọn các cột là measure **cộng được (additive)** qua mọi chiều.",
    options: [
      { content: "`don_gia_niem_yet`: giá niêm yết trên một đơn vị sản phẩm" },
      { content: "`so_luong_ban`: số đơn vị bán được trong ngày", correct: true },
      { content: "`ty_le_giam_gia`: phần trăm giảm giá trung bình trong ngày" },
      { content: "`doanh_thu`: tổng tiền thu được sau giảm giá trong ngày", correct: true },
      { content: "`ton_kho_cuoi_ngay`: số đơn vị còn trong kho khi hết ngày" },
    ],
  },
  {
    domain: "Data modeling & warehousing",
    difficulty: "medium", type: "single_choice",
    stem: "`dim_customer` lưu theo SCD type 2 (khoảng hiệu lực `[valid_from, valid_to)`), `orders` là fact:\n\n| cust_id | city | valid_from | valid_to |\n|---|---|---|---|\n| C1 | HN | 2025-01-01 | 2025-07-01 |\n| C1 | HCM | 2025-07-01 | 9999-12-31 |\n| C2 | HCM | 2025-01-01 | 9999-12-31 |\n| C3 | DN | 2025-03-01 | 2025-09-01 |\n| C3 | HN | 2025-09-01 | 9999-12-31 |\n\n| order_id | cust_id | order_date | amount |\n|---|---|---|---|\n| o1 | C1 | 2025-03-10 | 100 |\n| o2 | C1 | 2025-08-15 | 200 |\n| o3 | C2 | 2025-05-05 | 50 |\n| o4 | C3 | 2025-04-20 | 70 |\n| o5 | C3 | 2025-10-02 | 30 |\n| o6 | C1 | 2025-11-01 | 40 |\n\nDoanh thu của thành phố `HN`, tính theo thành phố khách đang ở **vào ngày đặt hàng**, là bao nhiêu?",
    options: [
      { content: "100" },
      { content: "130", correct: true },
      { content: "370" },
      { content: "440" },
    ],
  },
  {
    domain: "Data modeling & warehousing",
    difficulty: "medium", type: "multiple_choice",
    stem: "Hai đội xây riêng hai star schema. `fact_sales` (một dòng cho mỗi dòng đơn) dùng `dim_customer_s`, trong đó `segment = 'VIP'` là khách chi từ 20 triệu đồng trong 12 tháng. `fact_returns` (một dòng cho mỗi phiếu trả) dùng `dim_customer_r`, trong đó `segment = 'VIP'` là khách đã mua gói thành viên. Cả hai dimension giữ `customer_id` lấy từ CRM; mỗi khách có thể có nhiều dòng ở cả hai fact. Cần báo cáo tỉ lệ tiền trả trên tiền bán theo phân khúc. Chọn các nhận định đúng.",
    options: [
      { content: "Phải đưa hai fact về cùng một grain trong một bảng thì mới tính được tỉ lệ này theo phân khúc" },
      { content: "Gom từng fact theo `segment` của dimension riêng rồi ghép theo tên nhóm sẽ so hai tập khách khác nhau mà không báo lỗi", correct: true },
      { content: "Nối thẳng hai fact theo `customer_id` rồi `SUM` hai cột tiền cho đúng tổng bán và tổng trả của mỗi khách" },
      { content: "Lập bảng ánh xạ surrogate key giữa hai dimension, rồi gom mỗi fact theo `segment` của chính dimension đó, là đủ" },
      { content: "Nếu hai fact dùng chung một `dim_customer` thì mỗi fact vẫn giữ grain riêng: gom từng bên theo `segment` rồi ghép kết quả", correct: true },
    ],
  },
  {
    domain: "Data modeling & warehousing",
    difficulty: "hard", type: "single_choice",
    stem: "Bảng `ton_kho(ngay, kho, ton)` ghi số lượng tồn cuối ngày, mỗi kho một dòng mỗi ngày; kho nào hết hàng trong ngày thì **không có dòng** của ngày đó. Ngày nào cũng có ít nhất một kho còn hàng. Cần tồn kho bình quân ngày của toàn công ty trong kỳ, tức trung bình theo ngày của tổng tồn mọi kho. Truy vấn nào luôn cho đúng con số đó?",
    options: [
      { content: "```sql\nSELECT AVG(ton) FROM ton_kho;\n```" },
      { content: "```sql\nSELECT AVG(tong) FROM (\n  SELECT ngay, SUM(ton) AS tong FROM ton_kho GROUP BY ngay\n) t;\n```", correct: true },
      { content: "```sql\nSELECT SUM(trung_binh) FROM (\n  SELECT kho, AVG(ton) AS trung_binh FROM ton_kho GROUP BY kho\n) t;\n```" },
      { content: "```sql\nSELECT SUM(ton) * 1.0 / COUNT(DISTINCT kho) FROM ton_kho;\n```" },
    ],
  },
  {
    domain: "Data modeling & warehousing",
    difficulty: "hard", type: "single_choice",
    stem: "`dim_customer` lưu theo SCD type 2, khoảng hiệu lực `[valid_from, valid_to)`:\n\n| cust_id | city | valid_from | valid_to |\n|---|---|---|---|\n| C1 | HN | 2025-01-01 | 9999-12-31 |\n| C1 | HCM | 2025-07-01 | 9999-12-31 |\n| C2 | HCM | 2025-01-01 | 9999-12-31 |\n\n| order_id | cust_id | order_date | amount |\n|---|---|---|---|\n| o1 | C1 | 2025-03-10 | 100 |\n| o2 | C1 | 2025-08-15 | 200 |\n| o3 | C2 | 2025-05-05 | 50 |\n| o4 | C1 | 2025-11-01 | 40 |\n| o5 | C1 | 2025-09-09 | 60 |\n\n```sql\nSELECT SUM(o.amount)\nFROM orders o\nJOIN dim_customer d\n  ON d.cust_id = o.cust_id\n AND o.order_date >= d.valid_from\n AND o.order_date <  d.valid_to;\n```\n\nKết quả là bao nhiêu?",
    options: [
      { content: "150" },
      { content: "450" },
      { content: "750", correct: true },
      { content: "850" },
    ],
  },
  {
    domain: "Data modeling & warehousing",
    difficulty: "hard", type: "multiple_choice",
    stem: "`dim_product` lưu theo SCD type 2, khoảng hiệu lực `[valid_from, valid_to)`:\n\n| sk | product_id | nhom | valid_from | valid_to |\n|---|---|---|---|---|\n| 11 | P1 | A | 2026-01-01 | 2026-03-15 |\n| 12 | P1 | B | 2026-03-15 | 9999-12-31 |\n| 21 | P2 | A | 2026-03-18 | 9999-12-31 |\n\nNgày 20/3, pipeline nạp thêm hai đơn đến muộn: d1 mua P1 ngày 2026-03-10, d2 mua P2 ngày 2026-03-16. ETL lấy `sk` cho fact bằng `INNER JOIN dim_product` theo `product_id` và điều kiện `order_date >= valid_from AND order_date < valid_to`. Chọn các nhận định đúng.",
    options: [
      { content: "d2 được gắn `sk = 21`, vì đó là dòng duy nhất của P2 trong dimension" },
      { content: "d1 được gắn `sk = 11`, nên doanh thu của nó vẫn thuộc nhóm A", correct: true },
      { content: "d2 không có mặt trong fact, dù câu lệnh chạy thành công", correct: true },
      { content: "Muốn báo cáo d1 theo nhóm hàng hiện tại của P1 thì phải sửa `sk` của d1 trong fact từ 11 thành 12" },
      { content: "Nếu đổi điều kiện nối thành `valid_to = '9999-12-31'` thì cả hai đơn vào được fact, nhưng d1 bị tính cho nhóm B", correct: true },
    ],
  },

  // ───────────── Batch pipelines & orchestration ─────────────
  {
    domain: "Batch pipelines & orchestration",
    difficulty: "easy", type: "single_choice",
    stem: "Task `load_daily_sales` chạy theo ngày logic của từng run và thực hiện `INSERT INTO sales_daily SELECT ... FROM raw_orders WHERE order_date = <ngày logic>`. Khi chạy lại một ngày (do lỗi hoặc backfill), các dòng của ngày đó bị nhân đôi. Thay đổi nào làm task trở nên idempotent?",
    options: [
      { content: "Xoá các dòng của ngày đó rồi chèn lại, trong cùng một transaction", correct: true },
      { content: "Thêm `DISTINCT` vào câu `SELECT` để loại các dòng trùng trước khi chèn" },
      { content: "Thêm cột thời điểm chạy để phân biệt các lần chèn của cùng một ngày" },
      { content: "Đổi điều kiện lọc thành `order_date = CURRENT_DATE - 1` thay cho ngày logic" },
    ],
  },
  {
    domain: "Batch pipelines & orchestration",
    difficulty: "easy", type: "single_choice",
    stem: "Pipeline hằng đêm nạp hai bảng nguồn. `countries` có khoảng 250 dòng, không có cột thời gian cập nhật, thỉnh thoảng có dòng bị sửa hoặc bị xoá. `click_log` có hàng tỉ dòng, chỉ thêm mới, `event_time` luôn tăng và không có dòng đến muộn. Cách nạp nào giữ bảng đích khớp với nguồn mà ít tốn kém nhất?",
    options: [
      { content: "`countries` upsert theo khoá mọi dòng đọc được từ nguồn; `click_log` nạp phần sau mốc `event_time` lớn nhất đã nạp" },
      { content: "`countries` upsert theo khoá mọi dòng đọc được từ nguồn; `click_log` nạp lại toàn bộ rồi thay bảng đích" },
      { content: "`countries` nạp lại toàn bộ rồi thay bảng đích; `click_log` nạp phần sau mốc `event_time` lớn nhất đã nạp", correct: true },
      { content: "Cả hai bảng chỉ chèn thêm những dòng có khoá chưa xuất hiện trong bảng đích" },
    ],
  },
  {
    domain: "Batch pipelines & orchestration",
    difficulty: "medium", type: "single_choice",
    stem: "Một DAG Airflow lập lịch theo data interval (timetable `CronDataIntervalTimetable`) với cron `0 0 * * *`, múi giờ UTC. Run xử lý dữ liệu của ngày 10/3 có logical date là 2026-03-10 00:00 UTC. Nếu scheduler hoạt động bình thường, run này bắt đầu vào khoảng lúc nào?",
    options: [
      { content: "10/3 lúc 00:00 UTC" },
      { content: "10/3 lúc 12:00 UTC" },
      { content: "12/3 lúc 00:00 UTC" },
      { content: "11/3 lúc 00:00 UTC", correct: true },
    ],
  },
  {
    domain: "Batch pipelines & orchestration",
    difficulty: "medium", type: "multiple_choice",
    stem: "Mỗi giờ, một job chạy `SELECT * FROM orders WHERE updated_at > :watermark`, upsert kết quả vào bảng đích theo khoá chính, rồi đặt `watermark` bằng `max(updated_at)` của lô vừa đọc. Cột `updated_at` do các máy chủ ứng dụng gán theo đồng hồ của chúng khi ghi. Chọn các tình huống có thể làm bảng đích lệch với trạng thái hiện tại của nguồn mà những lần chạy sau không tự sửa được.",
    options: [
      { content: "Một dòng được ứng dụng sửa hai lần giữa hai lần chạy, mỗi lần đều đặt lại `updated_at` và commit ngay" },
      { content: "Một transaction ghi dòng có `updated_at` là 09:58 nhưng đến 10:05 mới commit, còn job đã chạy lúc 10:00", correct: true },
      { content: "Job chết sau khi upsert xong nhưng trước khi kịp lưu `watermark` mới, và được chạy lại từ `watermark` cũ" },
      { content: "Một máy chủ có đồng hồ chậm 10 phút ghi một dòng ngay sau khi job vừa đọc xong", correct: true },
      { content: "Một script vá dữ liệu chạy `UPDATE` thẳng vào nguồn mà không đổi `updated_at`", correct: true },
    ],
  },
  {
    domain: "Batch pipelines & orchestration",
    difficulty: "medium", type: "single_choice",
    stem: "Kho có ba bảng phân vùng theo ngày, mỗi bảng đang có đủ phân vùng từ 1/3 đến 31/3:\n\n- `daily(D)`: doanh thu của ngày D\n- `rolling7(D)`: tổng `daily` từ ngày D−6 đến ngày D\n- `cumulative(D)`: `cumulative(D−1) + daily(D)`\n\nDoanh thu nguồn của riêng ngày 5/3 vừa được sửa. Cộng cả ba bảng, có bao nhiêu phân vùng đang chứa số sai và cần tính lại?",
    options: [
      { content: "3" },
      { content: "9" },
      { content: "29" },
      { content: "35", correct: true },
    ],
  },
  {
    domain: "Batch pipelines & orchestration",
    difficulty: "hard", type: "single_choice",
    stem: "Bảng `target(id PRIMARY KEY, v, ts)` đang có dòng `(1, 25, 10:30)`. Có bốn bản ghi của `id = 1`: `(v=10, ts=09:00)`, `(v=30, ts=11:00)`, `(v=35, ts=11:00)`, `(v=20, ts=10:00)`. Vì có retry, mỗi bản ghi được áp dụng **ít nhất một lần**, có thể lặp lại, theo thứ tự không biết trước; mỗi lần là một lệnh riêng:\n\n```sql\nINSERT INTO target (id, v, ts) VALUES (:id, :v, :ts)\nON CONFLICT (id) DO UPDATE SET v = EXCLUDED.v, ts = EXCLUDED.ts\nWHERE EXCLUDED.ts > target.ts;\n```\n\nSau khi mọi lệnh chạy xong, `v` có thể mang những giá trị nào?",
    options: [
      { content: "30" },
      { content: "35" },
      { content: "30 hoặc 35", correct: true },
      { content: "10, 20, 30 hoặc 35" },
    ],
  },
  {
    domain: "Batch pipelines & orchestration",
    difficulty: "hard", type: "single_choice",
    stem: "Thư mục Parquet `/lake/events` phân vùng theo `dt`, đang có dữ liệu của 30 ngày. Một job Apache Spark 3 (không đặt `spark.sql.sources.partitionOverwriteMode` ở bất kỳ đâu) xử lý lại riêng ngày 2026-03-10; `df_one_day` chỉ chứa các dòng có `dt = 2026-03-10`:\n\n```python\ndf_one_day.write.mode(\"overwrite\").partitionBy(\"dt\").parquet(\"/lake/events\")\n```\n\nSau khi job thành công, `/lake/events` chứa dữ liệu của những ngày nào?",
    options: [
      { content: "Đủ 30 ngày; ngày 2026-03-10 có dữ liệu mới thay cho dữ liệu cũ" },
      { content: "Đủ 30 ngày; ngày 2026-03-10 có cả dữ liệu cũ lẫn dữ liệu mới" },
      { content: "29 ngày cũ và một thư mục `dt=2026-03-10` rỗng chờ job sau ghi vào" },
      { content: "Chỉ ngày 2026-03-10 với dữ liệu mới; 29 ngày còn lại không còn", correct: true },
    ],
  },
  {
    domain: "Batch pipelines & orchestration",
    difficulty: "hard", type: "single_choice",
    stem: "Một DAG Airflow có `start >> branch >> [path_a, path_b] >> join >> report`. `branch` là `BranchPythonOperator` và trả về `\"path_a\"`; mọi task khác giữ trigger rule mặc định. `path_a` chạy thành công. Trạng thái cuối của `join` và `report` là gì?",
    options: [
      { content: "`join` là `success` và `report` là `success`" },
      { content: "`join` là `skipped` và `report` là `skipped`", correct: true },
      { content: "`join` là `upstream_failed` và `report` là `upstream_failed`" },
      { content: "`join` là `skipped` và `report` là `success`" },
    ],
  },

  // ───────────── Streaming & CDC ─────────────
  {
    domain: "Streaming & CDC",
    difficulty: "easy", type: "single_choice",
    stem: "Pipeline đếm số click theo từng phút, gom theo **processing time** (giờ pipeline xử lý sự kiện). Pipeline bị tắt từ 10:00 đến 11:00, sự kiện vẫn được giữ trong hàng đợi. Lúc 11:00 pipeline chạy lại và đọc hết phần tồn đọng trong 10 phút. Người dùng click đều đặn suốt buổi. Biểu đồ trông thế nào?",
    options: [
      { content: "Đều đặn suốt buổi, vì phần tồn đọng được cộng vào đúng phút người dùng đã click" },
      { content: "Bằng 0 từ 10:00 đến 11:00, sau đó trở lại mức bình thường, vì phần tồn đọng không được đếm" },
      { content: "Đều đặn đến 10:00, sau đó bằng 0 cho tới hết buổi, vì các cửa sổ sau 10:00 đã bị đóng" },
      { content: "Bằng 0 từ 10:00 đến 11:00, rồi tăng vọt từ 11:00 đến 11:10, vì phần tồn đọng tính vào lúc xử lý", correct: true },
    ],
  },
  {
    domain: "Streaming & CDC",
    difficulty: "easy", type: "single_choice",
    stem: "Topic Kafka `orders` có 4 partition, partition nào cũng liên tục có bản ghi mới. Hai consumer group cùng `subscribe` topic này với cấu hình mặc định: group `billing` có 6 instance, group `analytics` có 2 instance. Tổng cộng có bao nhiêu instance nhận được bản ghi?",
    options: [
      { content: "2" },
      { content: "4" },
      { content: "6", correct: true },
      { content: "8" },
    ],
  },
  {
    domain: "Streaming & CDC",
    difficulty: "easy", type: "multiple_choice",
    stem: "Consumer đọc một topic Kafka và ghi mỗi sự kiện thành một dòng trong bảng `payments` của một database quan hệ. Mỗi sự kiện có `event_id` duy nhất. Khi consumer khởi động lại sau sự cố, một số sự kiện được đọc lần nữa. Chọn các cách giúp bảng không có dòng trùng mà cũng không thiếu sự kiện.",
    options: [
      { content: "Đặt `event_id` làm khoá chính và ghi bằng upsert, nên đọc lại chỉ ghi đè đúng dòng cũ", correct: true },
      { content: "Commit offset lên Kafka trước khi ghi vào bảng, để sự kiện đang xử lý không bị đọc lại" },
      { content: "Giữ các `event_id` đã thấy trong bộ nhớ của consumer và bỏ qua sự kiện có `event_id` trùng" },
      { content: "Lưu offset vào database trong cùng transaction với dòng `payments`, khởi động lại thì đọc tiếp từ offset đó", correct: true },
      { content: "Cho mỗi lần ghi một khoá tự tăng mới, để hai lần đọc cùng một sự kiện không xung đột khoá" },
    ],
  },
  {
    domain: "Streaming & CDC",
    difficulty: "medium", type: "single_choice",
    stem: "Cửa sổ phiên (session window) có gap 5 phút: hai sự kiện liên tiếp cách nhau dưới 5 phút thì cùng một phiên. Một người dùng có các sự kiện với event time (phút) là 1, 4, 12, 15, 26. Sau đó sự kiện ở phút 8 đến muộn, nhưng vẫn trong thời gian cho phép (allowed lateness) nên kết quả được tính lại. Lúc này người dùng có bao nhiêu phiên?",
    options: [
      { content: "2", correct: true },
      { content: "3" },
      { content: "4" },
      { content: "5" },
    ],
  },
  {
    domain: "Streaming & CDC",
    difficulty: "medium", type: "single_choice",
    stem: "Sự kiện đến theo thứ tự sau (số là event time, tính bằng giây): 2, 7, 12, 4, 15, 9, 21, 8. Cửa sổ trượt (sliding window) dài 10 giây, bước 5 giây, dạng `[start, end)`, bắt đầu ở bội số của 5. Watermark = (event time lớn nhất đã thấy) − 5, cập nhật sau mỗi sự kiện và không bao giờ giảm. Mỗi cửa sổ được chốt khi watermark ≥ `end`; sự kiện đến sau thời điểm đó không được tính vào cửa sổ ấy. Kết quả chốt của cửa sổ `[5, 15)` gồm bao nhiêu sự kiện?",
    options: [
      { content: "2" },
      { content: "3", correct: true },
      { content: "4" },
      { content: "5" },
    ],
  },
  {
    domain: "Streaming & CDC",
    difficulty: "medium", type: "single_choice",
    stem: "Bảng `customers(id, email, updated_at)` được một job polling đọc lúc 10:00, 10:05 và 10:10 bằng `WHERE updated_at > :lan_doc_truoc`; mỗi dòng đọc được ghi thành một bản ghi vào bảng lịch sử. Mọi thay đổi ở nguồn đều đặt `updated_at` đúng giờ và commit ngay. Sau lần đọc 10:00, nguồn có các thay đổi:\n\n| Giờ | Thay đổi |\n|---|---|\n| 10:01 | UPDATE khách 7 |\n| 10:02 | UPDATE khách 9 |\n| 10:03 | UPDATE khách 7 |\n| 10:04 | DELETE khách 9 |\n| 10:06 | INSERT khách 5 |\n| 10:07 | UPDATE khách 7 |\n| 10:08 | DELETE khách 5 |\n\nCDC đọc transaction log sẽ ghi được cả 7 thay đổi. Hai lần polling 10:05 và 10:10 ghi được tổng cộng bao nhiêu bản ghi?",
    options: [
      { content: "2", correct: true },
      { content: "3" },
      { content: "5" },
      { content: "7" },
    ],
  },
  {
    domain: "Streaming & CDC",
    difficulty: "hard", type: "single_choice",
    stem: "Topic Kafka `orders` có 6 partition. Producer đặt key là `order_id` và dùng partitioner mặc định; consumer phải xử lý các bản ghi của cùng một đơn theo đúng thứ tự gửi. Nhóm cần tăng lên 12 partition khi còn nhiều đơn đang xử lý dở, và chấp nhận dừng ghi vài phút. Cách nào giữ được thứ tự theo từng đơn?",
    options: [
      { content: "Tăng topic lên 12 partition rồi chạy công cụ phân bổ lại partition, để Kafka chuyển các bản ghi cũ sang partition mới theo key" },
      { content: "Tạo topic mới 12 partition, dừng producer, chờ consumer xử lý hết topic cũ, rồi chuyển cả hai phía sang topic mới", correct: true },
      { content: "Tăng topic lên 12 partition và bật `enable.idempotence=true` ở producer, để broker giữ thứ tự gửi của từng key" },
      { content: "Tăng topic lên 12 partition trong lúc consumer vẫn chạy, vì partition của mỗi key được giữ từ bản ghi đầu tiên" },
    ],
  },
  {
    domain: "Streaming & CDC",
    difficulty: "hard", type: "multiple_choice",
    stem: "Một partition Kafka dùng `cleanup.policy=compact`, các cấu hình khác mặc định, đang có:\n\n| offset | key | value | segment |\n|---|---|---|---|\n| 0 | k1 | a | đã đóng |\n| 1 | k2 | b | đã đóng |\n| 2 | k1 | c | đã đóng |\n| 3 | k2 | null | đã đóng |\n| 4 | k1 | e | đang ghi (active) |\n| 5 | k3 | f | đang ghi (active) |\n\nLog cleaner vừa dọn xong lần đầu các segment đã đóng. Một consumer mới đọc partition này từ đầu. Chọn các nhận định đúng.",
    options: [
      { content: "Consumer vẫn nhận `k1 = c` trước khi nhận `k1 = e`", correct: true },
      { content: "Consumer không còn thấy bản ghi nào của `k2`, vì lần dọn này đã bỏ cả giá trị `b` lẫn bản ghi `null` của khoá đó" },
      { content: "Consumer nhận bản ghi `k1 = e` với offset 4, giống như trước khi dọn", correct: true },
      { content: "Consumer gặp lỗi offset không hợp lệ nếu yêu cầu đọc từ offset 0, vì bản ghi ở đó đã bị dọn" },
      { content: "Consumer coi `null` là lệnh xoá thì dựng được trạng thái cuối gồm `k1 = e` và `k3 = f`", correct: true },
    ],
  },

  // ───────────── Storage formats & performance ─────────────
  {
    domain: "Storage formats & performance",
    difficulty: "easy", type: "single_choice",
    stem: "Bảng sự kiện có 120 cột với kích thước gần bằng nhau, các dòng không được sắp xếp theo cột nào. Dữ liệu được chuyển từ CSV sang Parquet, cả hai đều không nén. Truy vấn nào giảm được nhiều byte phải đọc nhất nhờ cách Parquet bố trí dữ liệu?",
    options: [
      { content: "`SELECT AVG(amount) FROM events`", correct: true },
      { content: "`SELECT * FROM events ORDER BY amount`" },
      { content: "`SELECT DISTINCT * FROM events`" },
      { content: "`SELECT * FROM events WHERE amount > 0`, với khoảng một nửa số dòng thoả" },
    ],
  },
  {
    domain: "Storage formats & performance",
    difficulty: "easy", type: "single_choice",
    stem: "Một job ghi mỗi phút một file Parquet khoảng 300 KB vào bảng phân vùng theo ngày. Báo cáo tháng quét cả 30 ngày (khoảng 13 GB), nhưng phần lớn thời gian lại dành cho việc liệt kê file, mở file và đọc footer. Cách xử lý nào hợp lý nhất?",
    options: [
      { content: "Phân vùng thêm theo giờ, để mỗi thư mục chứa ít file hơn và engine liệt kê nhanh hơn" },
      { content: "Tăng mức nén để mỗi file còn khoảng 150 KB, nhờ đó mỗi lần mở file đọc ít byte hơn" },
      { content: "Ghi mỗi 10 giây một file thay vì mỗi phút, để từng file nhỏ hơn và mở nhanh hơn" },
      { content: "Định kỳ gộp các file của mỗi ngày thành vài file cỡ hàng trăm MB, để số file phải mở ít đi", correct: true },
    ],
  },
  {
    domain: "Storage formats & performance",
    difficulty: "easy", type: "multiple_choice",
    stem: "Bảng sự kiện 5 tỉ dòng, lưu Parquet, sẽ được chia thư mục theo giá trị của **một** cột. Xét từng cột riêng, chọn các cột phù hợp làm cột phân vùng.",
    options: [
      { content: "`user_id`: 30 triệu giá trị phân biệt, có trong điều kiện lọc của 40% truy vấn" },
      { content: "`event_date`: 730 giá trị phân biệt, có trong điều kiện lọc của 90% truy vấn", correct: true },
      { content: "`event_ts`: thời điểm đến mili giây, có trong điều kiện lọc của 90% truy vấn" },
      { content: "`country`: 20 giá trị phân biệt khá đều nhau, có trong điều kiện lọc của 60% truy vấn", correct: true },
      { content: "`app_version`: 15 giá trị phân biệt khá đều nhau, không có trong điều kiện lọc của truy vấn nào" },
    ],
  },
  {
    domain: "Storage formats & performance",
    difficulty: "medium", type: "single_choice",
    stem: "Hai file Parquet chứa cùng 1.000 dòng với cột `id` gồm các số từ 0 đến 999, mỗi file có 4 row group, mỗi row group 250 dòng. File A ghi theo `id` tăng dần. File B ghi theo thứ tự ngẫu nhiên, và row group nào của B cũng có min dưới 50 và max trên 950. Với `WHERE id >= 700`, engine dùng thống kê min/max trong footer để bỏ qua row group không thể chứa kết quả. Tổng cộng phải đọc bao nhiêu row group ở cả hai file?",
    options: [
      { content: "4" },
      { content: "5" },
      { content: "6", correct: true },
      { content: "8" },
    ],
  },
  {
    domain: "Storage formats & performance",
    difficulty: "medium", type: "single_choice",
    stem: "Một cột chuỗi `country` có 1.000.000 dòng với 5 giá trị, mỗi giá trị khoảng 200.000 dòng. Ghi cột này bằng pyarrow với `compression='none'` và dictionary encoding bật (mặc định): khi các dòng nằm ngẫu nhiên, file khoảng 380 KB; khi sắp xếp theo `country`, file khoảng 3 KB. Vì sao file thứ hai nhỏ hơn nhiều?",
    options: [
      { content: "Dictionary của file sắp xếp chứa ít giá trị hơn, vì các giá trị trùng nằm cạnh nhau được gộp làm một" },
      { content: "Parquet bỏ các dòng trùng nằm cạnh nhau và chỉ lưu số dòng của row group trong footer" },
      { content: "Mã dictionary lặp lại liên tiếp được ghi bằng run-length encoding: một giá trị kèm số lần lặp", correct: true },
      { content: "Thống kê min/max của mỗi page thay cho dữ liệu khi mọi giá trị trong page đó giống nhau" },
    ],
  },
  {
    domain: "Storage formats & performance",
    difficulty: "medium", type: "single_choice",
    stem: "Job Spark 3 inner join `fact_sales` (3 tỉ dòng) với `dim_store` (40.000 dòng, khoảng 3 MB) theo `store_id`. Vì `spark.sql.autoBroadcastJoinThreshold=-1`, kế hoạch là sort-merge join và shuffle cả hai bảng. Thay đổi nào giúp bước join không phải shuffle `fact_sales`?",
    options: [
      { content: "Gọi `repartition(\"store_id\")` cho cả hai bảng ngay trước khi join, để các dòng cùng khoá đã nằm sẵn cùng chỗ" },
      { content: "Thêm hint `BROADCAST` cho `dim_store`, để mỗi executor giữ trọn bảng này và ghép tại chỗ với `fact_sales`", correct: true },
      { content: "Tăng `spark.sql.shuffle.partitions` lên 10 lần, để mỗi task chỉ nhận một phần nhỏ của `fact_sales`" },
      { content: "Gọi `cache()` cho `fact_sales` trước khi join, để bước join đọc dữ liệu có sẵn trong bộ nhớ của executor" },
    ],
  },
  {
    domain: "Storage formats & performance",
    difficulty: "hard", type: "single_choice",
    stem: "Job Spark 3 inner join `tx` (2 tỉ dòng) với `merchant_profile` (5 GB, mỗi merchant một dòng) theo `merchant_id`, bằng sort-merge join. AQE đang tắt, `spark.sql.shuffle.partitions=200`. Một merchant chiếm 40% số dòng của `tx`: 199 task xong trong 30 giây, task còn lại chạy 40 phút. Cách nào vừa chia được task đó vừa giữ đúng kết quả?",
    options: [
      { content: "Thêm cột `salt` ngẫu nhiên 0–19 vào `tx`, nhân mỗi dòng `merchant_profile` thành 20 dòng ứng với `salt` 0–19, rồi join theo `merchant_id` và `salt`", correct: true },
      { content: "Thêm cột `salt` ngẫu nhiên 0–19 vào cả `tx` và `merchant_profile`, giữ nguyên số dòng của hai bảng, rồi join theo cả hai cột `merchant_id` và `salt`" },
      { content: "Tăng `spark.sql.shuffle.partitions` từ 200 lên 2000, để số dòng của merchant lớn được chia cho nhiều task hơn" },
      { content: "Gọi `repartition(2000, \"merchant_id\")` cho `tx` trước khi join, để các dòng của merchant lớn rải đều ra các task" },
    ],
  },
  {
    domain: "Storage formats & performance",
    difficulty: "hard", type: "single_choice",
    stem: "Bảng Parquet chia thư mục `dt=YYYY-MM-DD`, trong đó `dt` là ngày **UTC** của cột `event_ts` (cũng lưu theo UTC). Engine không biết quan hệ giữa hai cột này và không có thống kê nào ngoài footer của từng file. Cần lấy đúng các sự kiện của ngày 2026-03-10 theo **giờ Việt Nam (UTC+7)** mà đọc ít thư mục nhất. Điều kiện `WHERE` nào phù hợp?",
    options: [
      { content: "```sql\nWHERE dt = '2026-03-10'\n```" },
      { content: "```sql\nWHERE event_ts >= '2026-03-09 17:00:00'\n  AND event_ts <  '2026-03-10 17:00:00'\n```" },
      { content: "```sql\nWHERE dt BETWEEN '2026-03-10' AND '2026-03-11'\n  AND event_ts >= '2026-03-09 17:00:00'\n  AND event_ts <  '2026-03-10 17:00:00'\n```" },
      { content: "```sql\nWHERE dt BETWEEN '2026-03-09' AND '2026-03-10'\n  AND event_ts >= '2026-03-09 17:00:00'\n  AND event_ts <  '2026-03-10 17:00:00'\n```", correct: true },
    ],
  },

  // ───────────── Data quality & governance ─────────────
  {
    domain: "Data quality & governance",
    difficulty: "easy", type: "single_choice",
    stem: "DAG nạp thêm đơn hàng mới vào bảng `orders` mỗi sáng và luôn báo thành công. Cửa hàng ngày nào cũng có đơn, nhưng 3 ngày nay nguồn xuất ra file rỗng. Kiểm tra nào, chạy sau mỗi lần nạp, sẽ báo lỗi trong trường hợp này?",
    options: [
      { content: "`max(order_ts)` trong bảng đích không cũ hơn 24 giờ", correct: true },
      { content: "`order_id` trong bảng đích không trùng và không null" },
      { content: "Mọi `status` trong bảng đích thuộc danh sách giá trị cho phép" },
      { content: "Mọi task của DAG kết thúc ở trạng thái success trước 7 giờ sáng" },
    ],
  },
  {
    domain: "Data quality & governance",
    difficulty: "easy", type: "single_choice",
    stem: "Lineage mức cột của một kho dữ liệu:\n\n- `raw.orders.amount` → `stg.orders.amount` → `mart.revenue.total`\n- `raw.orders.status` → `stg.orders.status` → `mart.order_count.n`\n- `mart.revenue.total` và `mart.order_count.n` → `mart.kpi.aov`\n- Dashboard “Doanh thu” đọc `mart.revenue.total`; “Vận hành” đọc `mart.order_count.n`; “KPI” đọc `mart.kpi.aov`\n\nNguồn đổi đơn vị của `raw.orders.amount` từ đồng sang nghìn đồng. Những dashboard nào bị ảnh hưởng?",
    options: [
      { content: "Doanh thu" },
      { content: "Doanh thu và KPI", correct: true },
      { content: "Doanh thu, Vận hành và KPI" },
      { content: "Không có dashboard nào" },
    ],
  },
  {
    domain: "Data quality & governance",
    difficulty: "medium", type: "single_choice",
    stem: "Đối soát bảng nguồn và bảng đích sau khi nạp:\n\n| id | src.amount | tgt.amount |\n|---|---|---|\n| 1 | 10 | 10 |\n| 2 | NULL | 30 |\n| 3 | 30 | NULL |\n| 4 | 20 | 20 |\n\nKiểm tra nào phát hiện được hai bảng không khớp?",
    options: [
      { content: "So `COUNT(*)` và `COUNT(DISTINCT id)` của hai bảng" },
      { content: "So `SUM(amount)`, `MIN(amount)` và `MAX(amount)` của hai bảng" },
      { content: "Nối hai bảng theo `id` rồi đếm số dòng có `src.amount <> tgt.amount`" },
      { content: "Chạy `EXCEPT` theo cả hai chiều trên các cặp `(id, amount)` rồi đếm số dòng", correct: true },
    ],
  },
  {
    domain: "Data quality & governance",
    difficulty: "medium", type: "multiple_choice",
    stem: "Các consumer đang chạy đọc sự kiện bằng schema Avro sau (reader schema), không khai báo alias:\n\n```json\n{\"type\": \"record\", \"name\": \"Order\", \"fields\": [\n  {\"name\": \"order_id\", \"type\": \"long\"},\n  {\"name\": \"cust_id\", \"type\": \"string\"},\n  {\"name\": \"amount\", \"type\": \"int\"},\n  {\"name\": \"coupon\", \"type\": \"string\", \"default\": \"\"},\n  {\"name\": \"email\", \"type\": \"string\"}\n]}\n```\n\nProducer sẽ đổi schema ghi trước, consumer chưa nâng cấp. Xét từng thay đổi riêng, chọn những thay đổi mà consumer vẫn đọc được dữ liệu mới.",
    options: [
      { content: "Thêm trường `channel` kiểu `string`, không khai báo `default`", correct: true },
      { content: "Đổi kiểu của `amount` từ `int` sang `long`" },
      { content: "Xoá trường `email` khỏi schema ghi" },
      { content: "Xoá trường `coupon` khỏi schema ghi", correct: true },
      { content: "Đổi tên `cust_id` thành `customer_id`, khai báo alias `cust_id` trong schema ghi" },
    ],
  },
  {
    domain: "Data quality & governance",
    difficulty: "medium", type: "single_choice",
    stem: "Đội đơn hàng phát hành bản mới ghi thêm giá trị `on_hold` vào cột `status`, làm ba dashboard sai suốt một tuần. Data contract hiện có quy định tên cột, kiểu dữ liệu và not null; CI của đội đơn hàng kiểm contract này và vẫn xanh. Bổ sung nào chặn được một thay đổi như vậy **trước khi** phát hành?",
    options: [
      { content: "Ghi danh sách giá trị hợp lệ của `status` vào contract; CI của đội đơn hàng so danh sách này với enum trong mã nguồn", correct: true },
      { content: "Ghi danh sách giá trị hợp lệ của `status` vào bộ kiểm tra ở staging của kho; gặp giá trị lạ thì dừng DAG và báo động" },
      { content: "Ghi vào contract rằng mọi thay đổi `status` phải báo trước hai tuần; đội dữ liệu nhắc lại quy định này mỗi quý" },
      { content: "Đổi kiểu của `status` trong contract từ chuỗi sang chuỗi tối đa 20 ký tự; CI kiểm thêm độ dài của cột" },
    ],
  },
  {
    domain: "Data quality & governance",
    difficulty: "hard", type: "single_choice",
    stem: "Bước staging → mart tách `email` từ JSON; dòng nào tách lỗi thì `email` là NULL. Sau đó mart chỉ lấy `WHERE email IS NOT NULL AND amount > 0`; ngày thường bước này loại 1–2% số dòng. Hôm qua API nguồn đổi cấu trúc trường email ở một nhóm client, doanh thu trên mart tụt 35%, nhưng các kiểm tra đang có (`unique(order_id)`, `not_null(email)` trên mart, số dòng raw bằng số dòng staging) đều đạt. Bổ sung nào báo động được ngay hôm đó?",
    options: [
      { content: "Kiểm `SUM(amount)` của mart bằng tổng tính lại từ staging với cùng điều kiện lọc" },
      { content: "Kiểm tỉ lệ dòng staging bị loại khi sang mart không vượt một ngưỡng, ví dụ 5%", correct: true },
      { content: "Kiểm mọi `email` trong mart khớp biểu thức chính quy của địa chỉ email hợp lệ" },
      { content: "Kiểm mọi `amount` trong mart lớn hơn 0 và mọi `order_id` trong mart có ở staging" },
    ],
  },
  {
    domain: "Data quality & governance",
    difficulty: "hard", type: "single_choice",
    stem: "Bảng Apache Iceberg format v2 `user_events` đặt `write.delete.mode=merge-on-read`, không có branch hay tag, chưa chạy thao tác bảo trì nào. Job chạy `DELETE FROM user_events WHERE user_id = 42`; engine chỉ ghi thêm delete file. Bucket không bật versioning. Trình tự nào làm dữ liệu của user 42 thật sự biến mất khỏi object storage?",
    options: [
      { content: "Expire mọi snapshot trừ snapshot hiện tại" },
      { content: "Ghi lại (rewrite) các data file có dòng bị xoá" },
      { content: "Ghi lại (rewrite) các data file có dòng bị xoá, rồi expire mọi snapshot trừ snapshot hiện tại", correct: true },
      { content: "Expire mọi snapshot trừ snapshot hiện tại, rồi ghi lại (rewrite) các data file có dòng bị xoá" },
    ],
  },
  {
    domain: "Data quality & governance",
    difficulty: "hard", type: "multiple_choice",
    stem: "Pipeline dựng `fact_orders` (một dòng cho mỗi `order_id`) bằng `staging LEFT JOIN dim_promotion USING (promo_code)`, không lọc gì thêm, `revenue` lấy từ staging. Trong staging, `order_id` là duy nhất. Từ hôm nay `SUM(revenue)` của `fact_orders` cao hơn staging 12%. Chọn các kiểm tra chắc chắn không đạt với dữ liệu hôm nay.",
    options: [
      { content: "`COUNT(DISTINCT order_id)` của `fact_orders` bằng `COUNT(*)` của staging" },
      { content: "`unique(order_id)` trên `fact_orders` sau bước join", correct: true },
      { content: "`unique(promo_code)` trên `dim_promotion` trước bước join", correct: true },
      { content: "Mọi `promotion_id` khác null trong `fact_orders` đều có trong `dim_promotion`" },
      { content: "`COUNT(*)` của `fact_orders` bằng `COUNT(*)` của staging", correct: true },
    ],
  },
  {
    seedId: "3cb429b6-1229-4927-b14a-3251ae3950c4",
    domain: "Data modeling & warehousing",
    difficulty: "medium", type: "single_choice",
    stem: "Kho có hai bảng fact. `orders(k,v)` ghi mỗi đơn một dòng, `refunds(k,r)` ghi mỗi lần hoàn tiền một dòng. Cả hai dùng mã khách `k`. Truy vấn đối soát trả cặp nào?\n\n```sql\n-- orders: (1,40), (1,60)\n-- refunds: (1,5), (1,8)\nSELECT SUM(v), SUM(r) FROM orders\nJOIN refunds USING (k) GROUP BY k;\n```",
    options: [
      { content: "200 và 13" },
      { content: "100 và 26" },
      { content: "200 và 26", correct: true },
      { content: "100 và 13" },
    ],
  },
  {
    seedId: "634d9329-3b24-485c-bedd-94dab3776765",
    domain: "Batch pipelines & orchestration",
    difficulty: "easy", type: "single_choice",
    stem: "DAG Airflow 3 dùng múi giờ UTC và `schedule=\"@weekly\"`. Mốc lịch hằng tuần tương ứng với thời điểm nào theo UTC?",
    options: [
      { content: "12:00 Chủ nhật" },
      { content: "00:00 Thứ hai" },
      { content: "Cùng giờ và thứ với start_date" },
      { content: "00:00 Chủ nhật", correct: true },
    ],
  },
  {
    seedId: "c93f9033-bc51-453c-b9ea-7480434f739b",
    domain: "Streaming & CDC",
    difficulty: "hard", type: "single_choice",
    stem: "Kafka 3.7. Một partition CDC có các bản ghi dữ liệu A, B, C, D, E theo thứ tự offset. A, C, E ngoài giao dịch. Giao dịch chứa B đã abort. Giao dịch khác chứa D còn mở. Tất cả đã nhân bản đủ. Consumer `read_committed` đọc từ đầu đến khi không còn gì đọc được. Sau đó giao dịch của D abort, consumer đọc tiếp đến hết. Hai lượt lần lượt trả các bản ghi nào?",
    options: [
      { content: "A C rồi E", correct: true },
      { content: "A C E rồi rỗng" },
      { content: "A C rồi D E" },
      { content: "A B C rồi E" },
    ],
  },
  {
    seedId: "780f95e6-9340-47c2-96df-5a0aaffb30f7",
    domain: "Storage formats & performance",
    difficulty: "hard", type: "single_choice",
    stem: "DuckDB 2.0. Hai file Parquet đều dùng cột INT. File a có `(id,qty)` là `(1,2),(2,0)`. File b đổi tên cột và có `(id,units)` là `(3,7)`. Truy vấn trả bộ nào?\n\n```sql\nSELECT count(*), sum(units), sum(qty)\nFROM read_parquet(['a.parquet','b.parquet'],union_by_name=true)\nWHERE qty<>0;\n```",
    options: [
      { content: "`(2,7,2)`" },
      { content: "`(1,NULL,2)`", correct: true },
      { content: "`(1,0,2)`" },
      { content: "`(2,NULL,9)`" },
    ],
  },
  {
    seedId: "e02ef88b-94bd-416d-956b-4ed3fcef84a8",
    domain: "Data quality & governance",
    difficulty: "easy", type: "single_choice",
    stem: "DuckDB 2.0. Cột `id INT` trong bảng đích cần từ chối cả mã đã xuất hiện lẫn giá trị NULL khi nạp. Chọn một ràng buộc đủ cho cột này.",
    options: [
      { content: "`CHECK (id > 0)`" },
      { content: "`NOT NULL`" },
      { content: "`UNIQUE`" },
      { content: "`PRIMARY KEY`", correct: true },
    ],
  },
];
