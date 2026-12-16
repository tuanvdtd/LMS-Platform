import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 9 câu multiple_choice; 8 câu/domain.
// Độc lập công cụ: mọi con số trong đề và phương án đã tính lại bằng Python (numpy, scipy); định nghĩa dễ lệch (churn, retention, conversion, quartile) viết ngay trong đề.
// Vị trí đúng và độ dài đáp án rải có chủ ý (validateBank strict kiểm).
export const DATA_ANALYSIS: SkillSeedQuestion[] = [
  // ───────────── Descriptive statistics ─────────────
  {
    domain: "Descriptive statistics",
    difficulty: "easy", type: "single_choice",
    stem: "Bốn dãy số dưới đây đều có 5 giá trị và trung bình bằng 10. Dãy nào có độ lệch chuẩn lớn nhất?",
    options: [
      { content: "7, 7, 10, 13, 13" },
      { content: "4, 10, 10, 10, 16" },
      { content: "5, 6, 10, 14, 15", correct: true },
      { content: "6, 8, 10, 12, 14" },
    ],
  },
  {
    domain: "Descriptive statistics",
    difficulty: "easy", type: "single_choice",
    stem: "Ba lớp làm cùng một đề thi: lớp A có 20 học sinh, điểm trung bình 8,0; lớp B có 50 học sinh, điểm trung bình 6,0; lớp C có 30 học sinh, điểm trung bình 7,0. Điểm trung bình của toàn bộ 100 học sinh là bao nhiêu?",
    options: [
      { content: "7,0" },
      { content: "6,7", correct: true },
      { content: "6,0" },
      { content: "7,3" },
    ],
  },
  {
    domain: "Descriptive statistics",
    difficulty: "easy", type: "multiple_choice",
    stem: "Số ngày giao hàng của 7 đơn hàng: 2, 3, 3, 4, 5, 6, 40. Chọn các nhận định đúng.",
    options: [
      { content: "Mốt (giá trị xuất hiện nhiều nhất) của dãy bằng 4" },
      { content: "Trung bình bằng 9 và trung vị bằng 4", correct: true },
      { content: "Trung bình và trung vị chênh nhau ít nên giá trị 40 hầu như không ảnh hưởng tới mức điển hình" },
      { content: "Thay 40 bằng 400 thì trung vị vẫn bằng 4 còn trung bình tăng mạnh", correct: true },
      { content: "Bỏ giá trị 40 đi thì trung bình giảm nhiều hơn trung vị", correct: true },
    ],
  },
  {
    domain: "Descriptive statistics",
    difficulty: "medium", type: "multiple_choice",
    stem: "Boxplot điểm thi của một lớp được vẽ theo quy tắc Tukey: whisker kéo tới điểm xa nhất còn nằm trong [Q1 − 1,5·IQR; Q3 + 1,5·IQR], điểm ngoài khoảng này vẽ thành chấm riêng (IQR = Q3 − Q1). Lớp có Q1 = 60, trung vị = 72, Q3 = 80, trong đó có hai học sinh điểm 20 và 100. Chọn các nhận định đúng.",
    options: [
      { content: "Đoạn từ 60 đến 72 chứa nhiều học sinh hơn đoạn từ 72 đến 80" },
      { content: "Khoảng 50% học sinh có điểm nằm trong đoạn từ 60 đến 80", correct: true },
      { content: "Trung vị gần Q3 hơn Q1 nên đuôi dài của phân phối nằm về phía điểm cao" },
      { content: "Điểm 20 được vẽ thành chấm riêng còn điểm 100 vẫn nằm trong whisker", correct: true },
    ],
  },
  {
    domain: "Descriptive statistics",
    difficulty: "medium", type: "single_choice",
    stem: "Thời gian phản hồi của một trang web trong hai ngày, mỗi ngày 100 yêu cầu:\n\n| Thời gian | Ngày 1 | Ngày 2 |\n|---|---|---|\n| 1 giây | 96 yêu cầu | 84 yêu cầu |\n| 4 giây | 3 yêu cầu | 8 yêu cầu |\n| 10 giây | 1 yêu cầu | 8 yêu cầu |\n\np95 là giá trị nhỏ nhất sao cho ít nhất 95% số yêu cầu có thời gian không vượt quá nó; p95 của ngày 1 là 1 giây, của ngày 2 là 10 giây. p95 của cả hai ngày gộp lại là bao nhiêu?",
    options: [
      { content: "4 giây", correct: true },
      { content: "5,5 giây" },
      { content: "10 giây" },
      { content: "1,6 giây" },
    ],
  },
  {
    domain: "Descriptive statistics",
    difficulty: "medium", type: "single_choice",
    stem: "Điểm thô của một bài thi có trung bình 50 và độ lệch chuẩn 8. Trường quy đổi điểm cho mọi học sinh theo công thức y = 2x + 10. Trung bình và độ lệch chuẩn của điểm sau quy đổi là bao nhiêu?",
    options: [
      { content: "110 và 26" },
      { content: "120 và 16" },
      { content: "110 và 32" },
      { content: "110 và 16", correct: true },
    ],
  },
  {
    domain: "Descriptive statistics",
    difficulty: "hard", type: "single_choice",
    stem: "Một công ty nhận thử việc toàn bộ 1 000 ứng viên, rồi so điểm test đầu vào với điểm hiệu suất sau 6 tháng. Nhóm phân tích tính lại các số này chỉ trên 200 người có điểm test cao nhất trong chính 1 000 người đó:\n\n| | Cả 1 000 người | 200 người điểm cao nhất |\n|---|---|---|\n| Độ lệch chuẩn của điểm test | 10,0 | 4,7 |\n| Độ dốc đường hồi quy (hiệu suất theo điểm test) | 0,60 | 0,60 |\n| Độ lệch chuẩn phần dư | 8,0 | 8,0 |\n| Hệ số tương quan Pearson r | 0,60 | 0,33 |\n\nGiải thích nào đúng cho việc r giảm?",
    options: [
      { content: "Ở nhóm điểm cao, mỗi điểm test tăng thêm đi kèm với mức tăng hiệu suất nhỏ hơn so với ở toàn bộ ứng viên" },
      { content: "Cỡ mẫu giảm từ 1 000 xuống 200 người, mà mẫu càng nhỏ thì hệ số tương quan càng bị kéo về gần 0" },
      { content: "Điểm test của nhóm này ít biến thiên hơn trong khi nhiễu giữ nguyên, nên điểm test giải thích được ít khác biệt hơn", correct: true },
      { content: "Hiệu suất của nhóm điểm cao dao động quanh đường hồi quy mạnh hơn, nên các điểm nằm xa đường thẳng hơn trước" },
    ],
  },
  {
    domain: "Descriptive statistics",
    difficulty: "hard", type: "single_choice",
    stem: "Hai chi nhánh, mỗi chi nhánh 50 khách. Doanh thu mỗi khách (nghìn đồng) có trung bình 100 ở chi nhánh 1 và 120 ở chi nhánh 2; độ lệch chuẩn mẫu ở mỗi chi nhánh đều là 10. Độ lệch chuẩn mẫu của doanh thu 100 khách gộp lại xấp xỉ bao nhiêu?",
    options: [
      { content: "10,0" },
      { content: "14,1", correct: true },
      { content: "17,3" },
      { content: "20,0" },
    ],
  },

  // ───────────── Data quality & preparation ─────────────
  {
    domain: "Data quality & preparation",
    difficulty: "easy", type: "single_choice",
    stem: "Bảng `orders` có mỗi đơn một dòng: đơn A tổng 100, đơn B tổng 50, đơn C tổng 80 (nghìn đồng). Bảng `order_items` có 3 dòng cho đơn A, 2 dòng cho đơn B và 1 dòng cho đơn C. Ghép `orders` với `order_items` theo mã đơn, rồi cộng cột tổng tiền đơn trên bảng ghép. Kết quả là bao nhiêu?",
    options: [
      { content: "230" },
      { content: "460" },
      { content: "690" },
      { content: "480", correct: true },
    ],
  },
  {
    domain: "Data quality & preparation",
    difficulty: "easy", type: "single_choice",
    stem: "Cột `doanh_thu` của bảng đơn hàng phần lớn có giá trị trong khoảng 800–5 000, nhưng khoảng 3% dòng có giá trị cỡ 800 000–5 000 000. Tất cả các dòng cỡ lớn đều đến từ một hệ thống nhập liệu cũ. Bước xử lý hợp lý nhất là gì?",
    options: [
      { content: "Kiểm tra xem các dòng đó có ghi theo đơn vị khác (đồng thay vì nghìn đồng) không rồi quy về một đơn vị", correct: true },
      { content: "Loại các dòng đó khỏi bảng vì chúng là outlier theo quy tắc 1,5 × IQR và làm lệch trung bình" },
      { content: "Thay các giá trị lớn bằng trung vị của cột để trung bình không bị kéo lên bởi dòng bất thường" },
      { content: "Chuẩn hoá cả cột bằng z-score để giá trị lớn và nhỏ được đưa về cùng một thang đo với nhau" },
    ],
  },
  {
    domain: "Data quality & preparation",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các tình huống có nguy cơ cao bị survivorship bias hoặc selection bias khi rút kết luận.",
    options: [
      { content: "Ước lượng mức tăng trưởng của các công ty khởi nghiệp chỉ từ danh sách những công ty còn hoạt động sau 10 năm", correct: true },
      { content: "Đánh giá mức hài lòng về một khoá học bằng khảo sát chỉ gửi cho những học viên đã học hết khoá", correct: true },
      { content: "Tính chiều cao trung bình của học sinh toàn trường từ 300 em chọn ngẫu nhiên trong danh sách cả trường" },
      { content: "Tìm lý do khách bỏ dịch vụ bằng các cuộc gọi chăm sóc khách hàng, chỉ gồm khách chủ động gọi vào phản ánh", correct: true },
      { content: "Tính doanh thu trung bình mỗi ngày của tháng trước từ toàn bộ đơn hàng đã ghi nhận trong hệ thống" },
    ],
  },
  {
    domain: "Data quality & preparation",
    difficulty: "medium", type: "single_choice",
    stem: "Khảo sát thu nhập 1 000 người, 30% bỏ trống câu thu nhập. Đối chiếu với nguồn thuế thì thấy nhóm có thu nhập thật từ 50 triệu trở lên bỏ trống 60%, nhóm dưới 50 triệu bỏ trống 15%. Trong từng nhóm, người bỏ trống và người trả lời có phân phối thu nhập như nhau. Nếu chỉ tính trung bình trên các dòng có câu trả lời thì kết quả so với thực tế thế nào?",
    options: [
      { content: "Gần đúng thực tế, vì còn 700 câu trả lời, đủ nhiều để phần bỏ trống không làm lệch trung bình" },
      { content: "Thấp hơn thực tế, vì nhóm thu nhập cao bỏ trống nhiều nên chiếm tỉ trọng quá nhỏ trong phần còn lại", correct: true },
      { content: "Cao hơn thực tế, vì mẫu nhỏ đi nên vài mức thu nhập rất lớn còn lại kéo trung bình lên mạnh hơn" },
      { content: "Gần đúng thực tế, vì cả hai nhóm đều có người bỏ trống nên phần lệch của hai nhóm bù trừ cho nhau" },
    ],
  },
  {
    domain: "Data quality & preparation",
    difficulty: "medium", type: "single_choice",
    stem: "Bảng đơn hàng lưu thời điểm tạo đơn theo UTC; giờ Việt Nam là UTC+7. Doanh thu (nghìn đồng) của bốn đơn:\n\n| Thời điểm tạo (UTC) | Doanh thu |\n|---|---|\n| 2026-12-31 16:30 | 100 |\n| 2026-12-31 17:00 | 200 |\n| 2027-01-01 10:00 | 50 |\n| 2027-01-01 17:30 | 70 |\n\nDoanh thu của ngày 01/01/2027 theo giờ Việt Nam là bao nhiêu?",
    options: [
      { content: "120" },
      { content: "300" },
      { content: "250", correct: true },
      { content: "420" },
    ],
  },
  {
    domain: "Data quality & preparation",
    difficulty: "medium", type: "multiple_choice",
    stem: "Báo cáo doanh thu tháng (triệu đồng, mỗi số đã làm tròn đến đơn vị triệu) có bảng theo vùng gồm Bắc 420, Trung 180, Nam 560, nhưng ô \"Tổng công ty\" tính từ cùng bảng đơn hàng là 1 200. Chọn các nguyên nhân hợp lý cần kiểm tra trước.",
    options: [
      { content: "Có đơn hàng bị trống vùng hoặc ghi sai chính tả nên không rơi vào ba vùng trên", correct: true },
      { content: "Làm tròn từng số vùng đến đơn vị triệu gây ra chênh lệch 40 triệu so với tổng" },
      { content: "Bảng theo vùng có bộ lọc loại bớt một nhóm đơn (ví dụ đơn đã hủy) mà ô tổng vẫn tính", correct: true },
      { content: "Một số đơn bị tính hai lần trong bảng theo vùng nên tổng các vùng bị thổi phồng" },
    ],
  },
  {
    domain: "Data quality & preparation",
    difficulty: "hard", type: "single_choice",
    stem: "Khảo sát hài lòng gửi tới toàn bộ khách hàng, thang điểm nguyên từ 1 đến 5. Chỉ 20% khách trả lời, điểm trung bình của họ là 4,6. Không đưa thêm giả định nào về 80% khách không trả lời, khoảng hẹp nhất chắc chắn chứa điểm trung bình thật của toàn bộ khách hàng là khoảng nào?",
    options: [
      { content: "3,88 đến 4,68" },
      { content: "1,72 đến 4,60" },
      { content: "1,00 đến 5,00" },
      { content: "1,72 đến 4,92", correct: true },
    ],
  },
  {
    domain: "Data quality & preparation",
    difficulty: "hard", type: "multiple_choice",
    stem: "Một bảng có 100 dòng với hai biến x và y. Cột x đầy đủ; cột y thiếu 30 ô hoàn toàn ngẫu nhiên (việc thiếu không liên quan tới x hay y). Trên 70 dòng đủ cả hai biến, x và y có tương quan dương. Một bạn điền 30 ô thiếu bằng trung bình của 70 giá trị y đã có, rồi tính thống kê trên cả 100 dòng. So với khi chỉ dùng 70 dòng đầy đủ, chọn các nhận định đúng.",
    options: [
      { content: "Sai số chuẩn s/√n tính với n = 100 phản ánh đúng độ bất định của trung bình y, vì bảng đã đủ 100 giá trị" },
      { content: "Trung bình của y giữ nguyên, vì giá trị điền vào chính là trung bình của 70 giá trị đã có", correct: true },
      { content: "Độ lệch chuẩn của y nhỏ đi, vì 30 giá trị điền không lệch chút nào khỏi trung bình", correct: true },
      { content: "Trung bình của y bớt chệch, vì bỏ 30 dòng thiếu ngẫu nhiên làm trung bình bị chệch còn điền vào thì không" },
      { content: "Hệ số tương quan giữa x và y gần 0 hơn, vì 30 dòng điền không góp gì vào phần biến thiên chung", correct: true },
    ],
  },

  // ───────────── Metrics & segmentation ─────────────
  {
    domain: "Metrics & segmentation",
    difficulty: "easy", type: "single_choice",
    stem: "Trang bán hàng ghi nhận trong một tuần: 10 000 phiên truy cập từ 8 000 người dùng duy nhất; có 400 đơn hàng do 350 người mua khác nhau tạo ra. Định nghĩa: tỉ lệ chuyển đổi theo người dùng = số người dùng có ít nhất một đơn / số người dùng duy nhất. Tỉ lệ này là bao nhiêu?",
    options: [
      { content: "4,4%", correct: true },
      { content: "5,0%" },
      { content: "4,0%" },
      { content: "3,5%" },
    ],
  },
  {
    domain: "Metrics & segmentation",
    difficulty: "easy", type: "single_choice",
    stem: "Đầu tháng một ứng dụng có 1 000 thuê bao. Trong tháng có thêm 100 thuê bao mới đăng ký, và có 60 thuê bao huỷ, trong đó 10 người vừa đăng ký trong tháng rồi huỷ luôn. Định nghĩa: churn tháng = số thuê bao đã có từ đầu tháng và huỷ trong tháng / số thuê bao đầu tháng. Churn của tháng là bao nhiêu?",
    options: [
      { content: "6,0%" },
      { content: "5,5%" },
      { content: "5,0%", correct: true },
      { content: "4,5%" },
    ],
  },
  {
    domain: "Metrics & segmentation",
    difficulty: "medium", type: "single_choice",
    stem: "Phễu mua hàng của một tuần:\n\n| Bước | Số người |\n|---|---|\n| Xem trang | 10 000 |\n| Xem sản phẩm | 4 000 |\n| Thêm vào giỏ | 800 |\n| Bắt đầu thanh toán | 400 |\n| Thanh toán xong | 320 |\n\nBước chuyển nào có tỉ lệ rời bỏ so với bước liền trước cao nhất?",
    options: [
      { content: "Từ xem trang sang xem sản phẩm" },
      { content: "Từ xem sản phẩm sang thêm vào giỏ", correct: true },
      { content: "Từ thêm vào giỏ sang bắt đầu thanh toán" },
      { content: "Từ bắt đầu thanh toán sang thanh toán xong" },
    ],
  },
  {
    domain: "Metrics & segmentation",
    difficulty: "medium", type: "single_choice",
    stem: "Hai banner A và B được hiển thị trong cùng một tuần, không chia ngẫu nhiên: A chủ yếu hiển thị cho người dùng desktop, B chủ yếu cho người dùng mobile. Số đơn / số lượt xem:\n\n| | Mobile | Desktop | Gộp |\n|---|---|---|---|\n| A | 9 / 100 | 280 / 700 | 289 / 800 |\n| B | 70 / 700 | 45 / 100 | 115 / 800 |\n\nNhận định nào hợp lý nhất?",
    options: [
      { content: "A tốt hơn B vì tỉ lệ đặt hàng gộp của A cao hơn B hơn 20 điểm phần trăm trên cùng 800 lượt xem" },
      { content: "Số liệu tự mâu thuẫn nên bảng bị tính sai và cần xuất lại dữ liệu trước khi so sánh" },
      { content: "A tốt hơn trên desktop còn B tốt hơn trên mobile nên dùng A cho desktop và B cho mobile" },
      { content: "B có tỉ lệ cao hơn A ở cả hai loại thiết bị; số gộp ngược chiều vì cơ cấu thiết bị của hai banner khác nhau", correct: true },
    ],
  },
  {
    domain: "Metrics & segmentation",
    difficulty: "medium", type: "single_choice",
    stem: "Trong một tháng 30 ngày, một ứng dụng có MAU = 10 000 (số người dùng duy nhất hoạt động ít nhất một ngày trong tháng) và DAU trung bình = 3 000 (DAU là số người dùng duy nhất hoạt động trong một ngày). Chỉ từ hai số này, suy ra được điều gì?",
    options: [
      { content: "Bình quân mỗi người dùng của tháng hoạt động 9 ngày", correct: true },
      { content: "Khoảng 3 000 người dùng hoạt động đủ cả 30 ngày" },
      { content: "Khoảng 30% người dùng của tháng sẽ quay lại tháng sau" },
      { content: "Khoảng 7 000 người dùng đã rời bỏ trước khi hết tháng" },
    ],
  },
  {
    domain: "Metrics & segmentation",
    difficulty: "hard", type: "single_choice",
    stem: "Số người còn dùng ứng dụng theo cohort đăng ký (ai đã ngừng dùng thì không quay lại):\n\n| Cohort | Đăng ký | Còn dùng ở tuần 4 | Còn dùng ở tuần 8 |\n|---|---|---|---|\n| 1 | 1 000 | 400 | 300 |\n| 2 | 2 000 | 900 | 700 |\n| 3 | 4 000 | 2 000 | chưa tới tuần 8 |\n\nTheo số liệu có được đến nay, trong số người còn dùng ở tuần 4 có bao nhiêu phần trăm vẫn còn dùng ở tuần 8?",
    options: [
      { content: "70,7%" },
      { content: "33,3%" },
      { content: "76,9%", correct: true },
      { content: "30,3%" },
    ],
  },
  {
    domain: "Metrics & segmentation",
    difficulty: "hard", type: "single_choice",
    stem: "Số thuê bao đầu tháng và số hủy trong tháng của một ứng dụng, tách theo thâm niên:\n\n| | Người mới: đầu tháng / hủy | Lâu năm: đầu tháng / hủy | Churn gộp |\n|---|---|---|---|\n| Tháng 3 | 1 000 / 150 | 4 000 / 120 | 5,4% |\n| Tháng 6 | 500 / 80 | 4 500 / 144 | 4,5% |\n\nChurn = số hủy / số thuê bao đầu tháng. Để loại ảnh hưởng của cơ cấu, nhóm tính churn gộp của tháng 6 với tỉ trọng người mới và lâu năm như tháng 3. Kết quả xấp xỉ bao nhiêu và cho thấy điều gì?",
    options: [
      { content: "4,5%: giữ chân tốt lên so với tháng 3" },
      { content: "5,8%: giữ chân kém đi so với tháng 3", correct: true },
      { content: "4,2%: giữ chân tốt lên so với tháng 3" },
      { content: "5,4%: giữ chân không đổi so với tháng 3" },
    ],
  },
  {
    domain: "Metrics & segmentation",
    difficulty: "hard", type: "multiple_choice",
    stem: "Một trung tâm hỗ trợ bắt đầu trả thưởng theo số ticket đóng mỗi giờ. Sau 2 tháng, số ticket đóng mỗi giờ tăng 40%, còn tỉ lệ mở lại (số ticket bị mở lại trong 7 ngày / số ticket đã đóng) tăng từ 6% lên 19%. Không có nhóm nào giữ cách trả thưởng cũ để so sánh. Chọn các kết luận hợp lý.",
    options: [
      { content: "Số ticket đóng mà không bị mở lại, tính mỗi giờ, tăng khoảng 21%", correct: true },
      { content: "Tỉ lệ mở lại tăng 13% so với mức cũ, nên phần chất lượng mất đi nhỏ hơn nhiều so với mức tăng năng suất 40%" },
      { content: "Các thay đổi xuất hiện sau khi trả thưởng nên đủ cơ sở kết luận chính cách trả thưởng đã gây ra chúng" },
      { content: "Nên báo cáo tỉ lệ mở lại cạnh chỉ số được thưởng, vì đóng ticket sớm cũng làm chỉ số đó tăng", correct: true },
    ],
  },

  // ───────────── Experiments & inference ─────────────
  {
    domain: "Experiments & inference",
    difficulty: "easy", type: "multiple_choice",
    stem: "Một A/B test cho p = 0,03 (kiểm định hai phía, mức ý nghĩa 0,05, các giả định của kiểm định đều thoả). Chọn các nhận định đúng.",
    options: [
      { content: "Nếu hai phiên bản thật ra như nhau, khoảng 3% lần thử cho chênh lệch lớn bằng hoặc hơn mức này", correct: true },
      { content: "Xác suất để hai phiên bản thật sự không có khác biệt nào là 3%, nên tin hai phiên bản khác nhau ở mức 97%" },
      { content: "Giá trị p này không cho biết chênh lệch có đủ lớn để đáng triển khai về mặt kinh doanh hay không", correct: true },
      { content: "Có 97% khả năng chênh lệch này sẽ lặp lại nếu chạy lại đúng thí nghiệm với một mẫu mới" },
    ],
  },
  {
    domain: "Experiments & inference",
    difficulty: "easy", type: "single_choice",
    stem: "Một cửa hàng online thống kê 50 000 khách: trong 5 000 khách có chat với tư vấn viên, 18% mua hàng; trong 45 000 khách không chat, 6% mua hàng. Giám đốc muốn bật chat bắt buộc cho mọi khách vì cho rằng chat làm tỉ lệ mua tăng gấp ba. Điểm yếu lớn nhất của lập luận này là gì?",
    options: [
      { content: "Nhóm chat nhỏ hơn nhóm không chat 9 lần nên không thể so tỉ lệ mua của hai nhóm với nhau" },
      { content: "Từ 6% lên 18% là tăng 12 điểm phần trăm nên nói tỉ lệ mua của nhóm chat gấp ba là tính sai" },
      { content: "Tỉ lệ 18% phải được so với tỉ lệ mua chung của cả 50 000 khách thay vì so với nhóm không chat" },
      { content: "Khách vốn định mua thường chủ động chat hơn nên hai nhóm đã khác nhau từ trước khi chat", correct: true },
    ],
  },
  {
    domain: "Experiments & inference",
    difficulty: "medium", type: "single_choice",
    stem: "Một A/B test có tỉ lệ chuyển đổi nền 10%, mức ý nghĩa 5% hai phía, độ mạnh 80%, chia hai nhóm bằng nhau. Để phát hiện mức tăng +2 điểm phần trăm (10% lên 12%) cần khoảng 3 800 người mỗi nhóm. Muốn phát hiện mức tăng chỉ +1 điểm phần trăm (10% lên 11%), cỡ mẫu mỗi nhóm cần khoảng bao nhiêu?",
    options: [
      { content: "14 700", correct: true },
      { content: "7 600" },
      { content: "5 400" },
      { content: "30 500" },
    ],
  },
  {
    domain: "Experiments & inference",
    difficulty: "medium", type: "single_choice",
    stem: "Một thí nghiệm được thiết kế chia 50/50 giữa kiểm soát và biến thể. Sau 1 tuần có 50 900 người ở nhóm kiểm soát và 49 100 người ở nhóm biến thể. Kiểm định chi-square cho tỉ lệ chia 50/50 cho p ≈ 1,3 × 10⁻⁸. Biến thể có tỉ lệ chuyển đổi cao hơn 4% tương đối với p = 0,01. Nên làm gì?",
    options: [
      { content: "Chấp nhận kết quả, vì số người hai nhóm chỉ lệch nhau rất ít còn p = 0,01 đã đủ ý nghĩa thống kê" },
      { content: "Bỏ ngẫu nhiên 1 800 người ở nhóm kiểm soát cho hai nhóm bằng nhau rồi tính lại tỉ lệ chuyển đổi và p" },
      { content: "Chưa dùng kết quả, tìm nguyên nhân làm lệch tỉ lệ chia (lỗi gán nhóm, lọc bot, mất sự kiện) trước", correct: true },
      { content: "Chạy tiếp đến khi hai nhóm có số người bằng nhau rồi dùng kết quả của giai đoạn chạy thêm đó" },
    ],
  },
  {
    domain: "Experiments & inference",
    difficulty: "medium", type: "single_choice",
    stem: "Một thí nghiệm A/B thật ra không có tác động nào lên bất kỳ chỉ số nào. Nhóm kiểm tra 20 chỉ số độc lập với nhau, mỗi chỉ số dùng mức ý nghĩa 0,05 (hai phía). Xác suất có ít nhất một chỉ số cho p < 0,05 là khoảng bao nhiêu?",
    options: [
      { content: "5%" },
      { content: "64%", correct: true },
      { content: "36%" },
      { content: "100%" },
    ],
  },
  {
    domain: "Experiments & inference",
    difficulty: "hard", type: "single_choice",
    stem: "Một A/A test (hai nhóm giống hệt nhau, không có tác động thật). Nhóm phân tích xem kết quả 5 lần, cách đều nhau theo lượng dữ liệu; mỗi lần chạy kiểm định z hai phía mức 0,05 trên toàn bộ dữ liệu tích luỹ đến lúc đó, và dừng ngay để tuyên bố \"có tác động\" nếu p < 0,05 ở bất kỳ lần nào. Xác suất tuyên bố nhầm xấp xỉ bao nhiêu?",
    options: [
      { content: "5%" },
      { content: "25%" },
      { content: "23%" },
      { content: "14%", correct: true },
    ],
  },
  {
    domain: "Experiments & inference",
    difficulty: "hard", type: "single_choice",
    stem: "Một hệ thống A/B test gán ngẫu nhiên theo người dùng: mỗi nhóm 2 000 người, mỗi người có đúng 10 phiên. Chỉ số là tỉ lệ phiên có đơn hàng. Nhóm phân tích chạy kiểm định z cho hai tỉ lệ trên 20 000 phiên mỗi nhóm, coi mỗi phiên là một quan sát độc lập, và chỉ đọc kết quả một lần khi kết thúc. Để kiểm tra quy trình, họ chạy nhiều A/A test (hai nhóm dùng cùng một phiên bản) và thấy khoảng 40% số test cho p < 0,05. Giải thích nào đúng?",
    options: [
      { content: "Các phiên của cùng một người giống nhau nên sai số chuẩn bị tính quá nhỏ; cần phân tích ở mức người dùng", correct: true },
      { content: "Mẫu 20 000 phiên quá lớn nên kiểm định bắt cả chênh lệch rất nhỏ; cần giảm số phiên hoặc hạ mức ý nghĩa" },
      { content: "Chạy nhiều A/A test làm sai lầm loại I cộng dồn; cần chia mức ý nghĩa 0,05 cho số test đã chạy" },
      { content: "Mỗi người góp nhiều phiên nên tỉ lệ chia giữa hai nhóm bị lệch; cần bỏ bớt phiên để hai nhóm bằng nhau" },
    ],
  },
  {
    domain: "Experiments & inference",
    difficulty: "hard", type: "single_choice",
    stem: "Ở các khoá trước, khi chưa có lớp học thêm, điểm bài 1 và bài 2 của học sinh có cùng trung bình 60, cùng độ lệch chuẩn, hệ số tương quan 0,7 và quan hệ tuyến tính. Khoá này có đặc điểm giống các khoá trước. Nhà trường chọn các em điểm thấp nhất bài 1 (trung bình nhóm 42) cho học thêm; ở bài 2 nhóm này đạt trung bình 54. Không có nhóm đối chứng. Tác động của lớp học thêm ước lượng hợp lý nhất là bao nhiêu điểm?",
    options: [
      { content: "0,0" },
      { content: "12,0" },
      { content: "6,6", correct: true },
      { content: "−0,6" },
    ],
  },

  // ───────────── Visualization & communication ─────────────
  {
    domain: "Visualization & communication",
    difficulty: "easy", type: "single_choice",
    stem: "Cần so sánh doanh thu tháng này của 12 sản phẩm; tên sản phẩm khá dài và người xem muốn xếp hạng nhanh. Biểu đồ nào phù hợp nhất?",
    options: [
      { content: "Biểu đồ tròn với 12 lát, mỗi lát một sản phẩm" },
      { content: "Biểu đồ cột ngang, sắp xếp theo doanh thu giảm dần", correct: true },
      { content: "Biểu đồ đường nối 12 sản phẩm theo thứ tự bảng chữ cái" },
      { content: "Biểu đồ cột dọc, giữ thứ tự mã sản phẩm, tên xoay 90 độ" },
    ],
  },
  {
    domain: "Visualization & communication",
    difficulty: "easy", type: "single_choice",
    stem: "Biểu đồ cột so sánh chỉ số hài lòng của hai sản phẩm: A = 96, B = 100. Trục y của biểu đồ bắt đầu từ 95 thay vì 0. Tính từ đường đáy của trục, chiều cao hiển thị của cột B gấp bao nhiêu lần cột A?",
    options: [
      { content: "1,04 lần" },
      { content: "4 lần" },
      { content: "2,5 lần" },
      { content: "5 lần", correct: true },
    ],
  },
  {
    domain: "Visualization & communication",
    difficulty: "easy", type: "single_choice",
    stem: "Tỉ lệ nhấp quảng cáo tăng từ 8% lên 10%. Cách mô tả nào đúng?",
    options: [
      { content: "Tăng 2 điểm phần trăm, tương đương tăng 25% so với mức cũ", correct: true },
      { content: "Tăng 2 điểm phần trăm, tương đương tăng 20% so với mức cũ" },
      { content: "Tăng 25 điểm phần trăm, tương đương tăng 2% so với mức cũ" },
      { content: "Tăng 2%, tương đương tăng 2 điểm phần trăm so với mức cũ" },
    ],
  },
  {
    domain: "Visualization & communication",
    difficulty: "medium", type: "single_choice",
    stem: "Điểm thi (0–100) của 100 học sinh được vẽ histogram hai cách.\n\nBin rộng 10:\n\n| 0–10 | 10–20 | 20–30 | 30–40 | 40–50 | 50–60 | 60–70 | 70–80 | 80–90 | 90–100 |\n|---|---|---|---|---|---|---|---|---|---|\n| 4 | 12 | 22 | 12 | 0 | 0 | 12 | 22 | 12 | 4 |\n\nBin rộng 50: 0–50 có 50 học sinh, 50–100 có 50 học sinh. Nhận định nào đúng?",
    options: [
      { content: "Phân phối gần đều vì hai cột bin rộng 50 bằng nhau, còn các đỉnh ở bin rộng 10 chỉ là nhiễu ngẫu nhiên" },
      { content: "Hai biểu đồ mâu thuẫn nhau nên chỉ nên tin biểu đồ có ít cột hơn vì nó đơn giản và dễ đọc hơn" },
      { content: "Có hai nhóm học sinh tách biệt quanh 25 và 75 điểm; bin rộng 50 che mất điều đó nên cần thử nhiều độ rộng bin", correct: true },
      { content: "Bin rộng 10 sai vì bin quá hẹp tạo ra các đỉnh giả, nên cần gộp thành vài bin rộng để thấy phân phối thật" },
    ],
  },
  {
    domain: "Visualization & communication",
    difficulty: "medium", type: "multiple_choice",
    stem: "Biểu đồ đường có trục x là tháng (chia đều) và trục y theo thang logarit cơ số 10. Chọn các nhận định đúng.",
    options: [
      { content: "Đoạn từ 20 lên 200 và đoạn từ 300 lên 3 000 có cùng chiều cao trên trục y", correct: true },
      { content: "Chiều cao chênh lệch giữa hai điểm tỉ lệ thuận với hiệu số tuyệt đối của hai giá trị tại hai điểm đó" },
      { content: "Đường thẳng dốc lên ứng với mức tăng cùng tỉ lệ phần trăm mỗi tháng", correct: true },
      { content: "Tháng có giá trị bằng 0 không có vị trí nào trên trục y này", correct: true },
      { content: "Điểm nằm chính giữa vạch 10 và vạch 1 000 trên trục y ứng với giá trị 505, trung bình cộng của hai vạch" },
    ],
  },
  {
    domain: "Visualization & communication",
    difficulty: "hard", type: "multiple_choice",
    stem: "Báo cáo của 12 lớp: số video xem trung bình mỗi học viên và điểm thi trung bình của lớp có hệ số tương quan r = 0,9 (mỗi lớp là một điểm dữ liệu, không có thí nghiệm nào). Chọn các nhận định phù hợp với dữ liệu này.",
    options: [
      { content: "Nếu tính trên từng học viên thay vì trung bình lớp thì hệ số tương quan cũng xấp xỉ 0,9" },
      { content: "Trong 12 lớp này, lớp xem nhiều video hơn có xu hướng có điểm thi trung bình cao hơn", correct: true },
      { content: "Nếu yêu cầu mọi lớp xem thêm video thì điểm thi trung bình của các lớp sẽ tăng theo mức đã quan sát" },
      { content: "Trình độ đầu vào của lớp vẫn có thể là nguyên nhân chung của cả hai biến", correct: true },
    ],
  },
  {
    domain: "Visualization & communication",
    difficulty: "hard", type: "single_choice",
    stem: "Một slide vẽ tỉ lệ hài lòng của hai nhóm khách độc lập, mỗi nhóm 1 000 người, kèm khoảng tin cậy 95%: nhóm A 52% (48,9%–55,1%), nhóm B 57% (53,9%–60,1%). Slide ghi: \"Hai khoảng chồng nhau nên khác biệt chưa có ý nghĩa thống kê ở mức 0,05.\" Khoảng tin cậy 95% của hiệu B − A (điểm phần trăm) xấp xỉ bao nhiêu, và câu ghi trên slide có đúng không?",
    options: [
      { content: "Từ −1,2 đến 11,2; câu ghi trên slide đúng" },
      { content: "Từ 0,6 đến 9,4; câu ghi trên slide sai", correct: true },
      { content: "Từ 1,9 đến 8,1; câu ghi trên slide sai" },
      { content: "Từ 2,8 đến 7,2; câu ghi trên slide sai" },
    ],
  },
  {
    domain: "Visualization & communication",
    difficulty: "hard", type: "single_choice",
    stem: "Tỉ lệ khách hài lòng của 4 cửa hàng, kèm khoảng tin cậy 95% (phương pháp Wilson):\n\n| Cửa hàng | Hài lòng / Phản hồi | Tỉ lệ | Khoảng tin cậy 95% |\n|---|---|---|---|\n| A | 5 / 5 | 100% | 56,6%–100% |\n| B | 45 / 50 | 90% | 78,6%–95,7% |\n| C | 470 / 500 | 94% | 91,6%–95,8% |\n| D | 1 880 / 2 000 | 94% | 92,9%–95,0% |\n\nQuản lý muốn đăng bảng xếp hạng lên bảng tin. Kết luận nào được số liệu này ủng hộ?",
    options: [
      { content: "A tốt nhất: cả 5 phản hồi đều hài lòng nên tỉ lệ 100% của A không có sai số lấy mẫu" },
      { content: "B kém C và D: từ 50 phản hồi trở lên thì chênh lệch 4 điểm phần trăm là khác biệt thật" },
      { content: "A kém nhất: tỉ lệ thật của A là 56,6%, thấp hơn tỉ lệ của cả ba cửa hàng còn lại" },
      { content: "Chưa xếp hạng được: khoảng của A rất rộng, còn chênh lệch giữa B, C và D chưa vượt sai số", correct: true },
    ],
  },
];
