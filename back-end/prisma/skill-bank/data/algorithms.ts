import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 9 câu multiple_choice; 8 câu/domain.
// Code mẫu Python 3.13 chỉ là phương tiện; đáp án có code hoặc số liệu đã chạy thật, phần lý thuyết đối chiếu CLRS.
export const ALGORITHMS: SkillSeedQuestion[] = [
  // Divide & conquer
  {
    domain: "Divide & conquer",
    difficulty: "easy", type: "single_choice",
    stem: "Tìm giá trị lớn nhất của mảng `n` phần tử (n là luỹ thừa của 2) bằng chia để trị: chia mảng làm hai nửa, tìm max của mỗi nửa bằng đệ quy, rồi so sánh hai kết quả. Tổng số phép so sánh giữa các phần tử là bao nhiêu?",
    options: [
      { content: "log₂ n" },
      { content: "n log₂ n" },
      { content: "n / 2" },
      { content: "n − 1", correct: true },
    ],
  },
  {
    domain: "Divide & conquer",
    difficulty: "easy", type: "single_choice",
    stem: "Một phần mềm có 1.000 phiên bản đánh số 1 đến 1.000. Từ một phiên bản nào đó trở đi, mọi phiên bản đều bị lỗi; phiên bản 1.000 chắc chắn lỗi. Mỗi lần kiểm tra cho biết một phiên bản có lỗi hay không. Trong trường hợp xấu nhất, cần ít nhất bao nhiêu lần kiểm tra để chắc chắn tìm ra phiên bản lỗi đầu tiên?",
    options: [
      { content: "500" },
      { content: "10", correct: true },
      { content: "32" },
      { content: "999" },
    ],
  },
  {
    domain: "Divide & conquer",
    difficulty: "easy", type: "single_choice",
    stem: "Hai danh sách đã sắp xếp tăng dần có `m` và `n` phần tử. Thuật toán trộn (merge) giữ một con trỏ ở đầu mỗi danh sách, mỗi lần so sánh hai phần tử đang trỏ rồi lấy phần tử nhỏ hơn. Số phép so sánh trong trường hợp xấu nhất là bao nhiêu?",
    options: [
      { content: "m × n" },
      { content: "min(m, n)" },
      { content: "(m + n) log₂(m + n)" },
      { content: "m + n − 1", correct: true },
    ],
  },
  {
    domain: "Divide & conquer",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ndef sort_count(a):\n    if len(a) <= 1:\n        return a, 0\n    m = len(a) // 2\n    left, x = sort_count(a[:m])\n    right, y = sort_count(a[m:])\n    out, i, j, c = [], 0, 0, x + y\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            out.append(left[i]); i += 1\n        else:\n            out.append(right[j]); j += 1\n            c += len(left) - i\n    return out + left[i:] + right[j:], c\n\nprint(sort_count([4, 2, 4, 1, 3])[1])\n```",
    options: [
      { content: "7" },
      { content: "6", correct: true },
      { content: "5" },
      { content: "4" },
    ],
  },
  {
    domain: "Divide & conquer",
    difficulty: "medium", type: "single_choice",
    stem: "Nhân hai số nguyên `n` chữ số bằng cách tách mỗi số làm hai nửa rồi nhân các nửa với nhau cần 4 phép nhân cỡ n/2, cộng thêm O(n) phép cộng và dịch; tổng thời gian là O(n²). Một cách biến đổi đại số giảm được từ 4 xuống 3 phép nhân cỡ n/2, phần còn lại vẫn O(n), và áp dụng đệ quy ở mọi mức. Thời gian chạy mới là bao nhiêu?",
    options: [
      { content: "Θ(n^(3/2)), tức n^1,5" },
      { content: "Θ(n^log₂3), khoảng n^1,585", correct: true },
      { content: "Θ(n²)" },
      { content: "Θ(n log n)" },
    ],
  },
  {
    domain: "Divide & conquer",
    difficulty: "medium", type: "multiple_choice",
    stem: "Tìm nhị phân trên đáp án cần một phép kiểm `P(x)` đơn điệu: khi `x` tăng, kết quả đổi giữa sai và đúng nhiều nhất một lần. Chọn các phép kiểm đơn điệu theo `x`.",
    options: [
      { content: "Đồ thị có trọng số nguyên dương; `P(x)`: có đường đi từ s đến t với tổng trọng số đúng bằng x" },
      { content: "Chở n kiện hàng theo đúng thứ tự cho trước trong D ngày; `P(x)`: tàu có tải trọng x mỗi ngày chở kịp", correct: true },
      { content: "Mảng số nguyên có cả số âm; `P(x)`: có đoạn con liên tiếp dài đúng x với tổng ≥ S" },
      { content: "Chọn k trong n vị trí cho trước để đặt router; `P(x)`: có cách chọn để mọi cặp router cách nhau ít nhất x", correct: true },
      { content: "Có m máy, máy i làm một sản phẩm hết tᵢ giây; `P(x)`: cả xưởng làm đủ N sản phẩm trong x giây", correct: true },
    ],
  },
  {
    domain: "Divide & conquer",
    difficulty: "hard", type: "single_choice",
    stem: "Hai cách chọn pivot cho thuật toán tìm phần tử nhỏ thứ k dẫn tới hai hệ thức sau (c > 0 là hằng số, bỏ qua làm tròn):\n\n- Cách A: T(n) = T(n/5) + T(7n/10) + c·n\n- Cách B: T(n) = T(n/3) + T(2n/3) + c·n\n\nNghiệm của A và B lần lượt là gì?",
    options: [
      { content: "Θ(n log n) và Θ(n²)" },
      { content: "Θ(n) và Θ(n log n)", correct: true },
      { content: "Θ(n) và Θ(n)" },
      { content: "Θ(n log n) và Θ(n log n)" },
    ],
  },
  {
    domain: "Divide & conquer",
    difficulty: "hard", type: "multiple_choice",
    stem: "Hàm sau cần trả về số nguyên `x` lớn nhất trong đoạn `[lo, hi]` thoả `x <= T` (biết `lo <= T <= hi`). Với một số giá trị `T`, vòng lặp không bao giờ dừng. Chọn các lời gọi chạy mãi không dừng.\n\n```python\ndef search(lo, hi, T):\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if mid <= T:\n            lo = mid\n        else:\n            hi = mid - 1\n    return lo\n```",
    options: [
      { content: "`search(0, 6, 3)`" },
      { content: "`search(0, 6, 1)`", correct: true },
      { content: "`search(0, 6, 4)`" },
      { content: "`search(0, 6, 6)`", correct: true },
    ],
  },
  // Greedy
  {
    domain: "Greedy",
    difficulty: "easy", type: "single_choice",
    stem: "Một máy trả tiền thừa dùng các đồng mệnh giá 1, 7 và 10 (số lượng không hạn chế). Máy luôn lấy đồng có mệnh giá lớn nhất còn vừa với số tiền phải trả. Với số tiền 14, máy trả bao nhiêu đồng, và số đồng ít nhất có thể là bao nhiêu?",
    options: [
      { content: "Máy trả 5 đồng; ít nhất là 2 đồng", correct: true },
      { content: "Máy trả 5 đồng; ít nhất là 5 đồng" },
      { content: "Máy trả 2 đồng; ít nhất là 2 đồng" },
      { content: "Máy trả 5 đồng; ít nhất là 3 đồng" },
    ],
  },
  {
    domain: "Greedy",
    difficulty: "easy", type: "single_choice",
    stem: "Ba lô chứa tối đa 10 kg. Có ba món, mỗi món một cái: A nặng 6 kg giá 30, B nặng 5 kg giá 20, C nặng 5 kg giá 20. Tổng giá trị lớn nhất là bao nhiêu nếu (1) được cắt nhỏ từng món, và (2) mỗi món phải lấy nguyên hoặc bỏ?",
    options: [
      { content: "(1) 40 và (2) 40" },
      { content: "(1) 46 và (2) 30" },
      { content: "(1) 46 và (2) 40", correct: true },
      { content: "(1) 50 và (2) 40" },
    ],
  },
  {
    domain: "Greedy",
    difficulty: "easy", type: "single_choice",
    stem: "Các cuộc họp diễn ra trong những khoảng giờ sau, tính cả lúc bắt đầu và không tính lúc kết thúc (họp xong lúc 10:30 thì phòng trống ngay lúc 10:30):\n\n9:00–10:30, 9:30–11:00, 10:00–11:30, 10:30–12:00, 11:00–12:00\n\nCần ít nhất bao nhiêu phòng để tổ chức đủ cả năm cuộc họp?",
    options: [
      { content: "4" },
      { content: "3", correct: true },
      { content: "2" },
      { content: "5" },
    ],
  },
  {
    domain: "Greedy",
    difficulty: "medium", type: "single_choice",
    stem: "Một văn bản chỉ gồm bốn ký tự với số lần xuất hiện: a 2 lần, b 3 lần, c 5 lần, d 10 lần. Nén bằng mã Huffman (không tính bảng mã), văn bản dài bao nhiêu bit?",
    options: [
      { content: "40" },
      { content: "45" },
      { content: "35", correct: true },
      { content: "30" },
    ],
  },
  {
    domain: "Greedy",
    difficulty: "medium", type: "single_choice",
    stem: "Có năm việc, mỗi việc làm hết đúng một ngày, mỗi ngày làm được một việc, bắt đầu từ ngày 1. Một việc chỉ được trả tiền nếu làm chậm nhất vào ngày hạn của nó.\n\n| Việc | A | B | C | D | E |\n|---|---|---|---|---|---|\n| Hạn (ngày) | 1 | 2 | 2 | 3 | 3 |\n| Tiền | 10 | 50 | 40 | 30 | 60 |\n\nSố tiền lớn nhất có thể nhận là bao nhiêu?",
    options: [
      { content: "140" },
      { content: "120" },
      { content: "150", correct: true },
      { content: "190" },
    ],
  },
  {
    domain: "Greedy",
    difficulty: "medium", type: "multiple_choice",
    stem: "Có n cuộc họp với giờ bắt đầu và kết thúc cho trước, chỉ có một phòng. Cần chọn được nhiều cuộc họp không chồng giờ nhất. Mỗi chiến lược dưới đây lặp lại việc chọn một cuộc họp rồi bỏ các cuộc chồng giờ với nó. Chọn các chiến lược cho kết quả tối ưu trên mọi dữ liệu.",
    options: [
      { content: "Chọn cuộc họp bắt đầu muộn nhất trong số còn lại", correct: true },
      { content: "Chọn cuộc họp ngắn nhất trong số còn lại" },
      { content: "Chọn cuộc họp chồng giờ với ít cuộc khác nhất" },
      { content: "Chọn cuộc họp kết thúc sớm nhất trong số còn lại", correct: true },
      { content: "Chọn cuộc họp bắt đầu sớm nhất trong số còn lại" },
    ],
  },
  {
    domain: "Greedy",
    difficulty: "hard", type: "single_choice",
    stem: "Một máy xử lý lần lượt n việc, mỗi lúc một việc, không bị ngắt giữa chừng. Việc j có thời gian xử lý tⱼ > 0 và trọng số wⱼ > 0; chi phí của việc là wⱼ nhân với thời điểm nó hoàn thành (tính từ 0). Xếp việc theo tiêu chí nào thì tổng chi phí nhỏ nhất với mọi dữ liệu?",
    options: [
      { content: "tⱼ tăng dần" },
      { content: "wⱼ giảm dần" },
      { content: "wⱼ − tⱼ giảm dần" },
      { content: "wⱼ / tⱼ giảm dần", correct: true },
    ],
  },
  {
    domain: "Greedy",
    difficulty: "hard", type: "multiple_choice",
    stem: "Chọn các bài toán mà cách làm tham lam kèm theo cho kết quả tối ưu trên mọi dữ liệu.",
    options: [
      { content: "Xếp n file lên băng từ để tổng thời gian đọc nhỏ nhất, mỗi lần đọc phải quét từ đầu băng, các file được đọc với tần suất như nhau: file ngắn xếp trước", correct: true },
      { content: "Phủ kín một tập bằng ít tập con nhất: mỗi bước lấy tập con chứa nhiều phần tử chưa được phủ nhất" },
      { content: "Cây khung có tổng trọng số lớn nhất: duyệt cạnh theo trọng số giảm dần, thêm cạnh nếu không tạo chu trình", correct: true },
      { content: "Chia n việc cho 2 máy để máy xong sau cùng xong sớm nhất: việc dài giao trước, giao cho máy đang ít việc hơn" },
      { content: "Knapsack 0/1 với dữ liệu mà khối lượng các món đôi một khác nhau và món nhẹ hơn không bao giờ có giá trị thấp hơn: lấy từ món nhẹ nhất đến khi không thêm được nữa", correct: true },
    ],
  },
  // Dynamic programming
  {
    domain: "Dynamic programming",
    difficulty: "easy", type: "single_choice",
    stem: "Cầu thang có 5 bậc. Mỗi lần bước lên 1 hoặc 2 bậc. Bậc 3 bị hỏng, không được đặt chân lên. Có bao nhiêu cách đi từ mặt đất (bậc 0) lên đúng bậc 5?",
    options: [
      { content: "8" },
      { content: "5" },
      { content: "3" },
      { content: "2", correct: true },
    ],
  },
  {
    domain: "Dynamic programming",
    difficulty: "easy", type: "multiple_choice",
    stem: "Mỗi bài dưới đây được giải bằng hàm đệ quy viết trực tiếp từ công thức. Chọn các bài mà việc lưu lại kết quả các lời gọi đã tính (memoization) làm giảm hẳn bậc của thời gian chạy.",
    options: [
      { content: "Số Fibonacci thứ n: F(n) = F(n−1) + F(n−2)", correct: true },
      { content: "Merge sort: sắp xếp nửa trái, sắp xếp nửa phải, rồi trộn" },
      { content: "Đếm đường đi từ góc trên trái xuống góc dưới phải của lưới m × n, chỉ đi phải hoặc xuống", correct: true },
      { content: "Tìm nhị phân trên mảng đã sắp xếp: gọi tiếp với một nửa còn lại" },
    ],
  },
  {
    domain: "Dynamic programming",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\nitems = [(2, 3), (5, 7)]        # (khối lượng, giá trị)\nW = 6\ndp = [0] * (W + 1)\nfor w, v in items:\n    for c in range(w, W + 1):\n        dp[c] = max(dp[c], dp[c - w] + v)\nprint(dp[W])\n```",
    options: [
      { content: "10" },
      { content: "7" },
      { content: "9", correct: true },
      { content: "3" },
    ],
  },
  {
    domain: "Dynamic programming",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ncoins, target = [1, 2, 5], 5\nways = [1] + [0] * target\nfor s in range(1, target + 1):\n    for c in coins:\n        if c <= s:\n            ways[s] += ways[s - c]\nprint(ways[target])\n```",
    options: [
      { content: "9", correct: true },
      { content: "8" },
      { content: "3" },
      { content: "4" },
    ],
  },
  {
    domain: "Dynamic programming",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\nfrom bisect import bisect_left\n\ntails = []\nfor x in [3, 1, 4, 1, 5, 9, 2, 6]:\n    i = bisect_left(tails, x)\n    if i == len(tails):\n        tails.append(x)\n    else:\n        tails[i] = x\nprint(tails)\n```",
    options: [
      { content: "`[1, 1, 2, 3, 4, 5, 6, 9]`" },
      { content: "`[1, 4, 5, 6]`" },
      { content: "`[3, 4, 5, 9]`" },
      { content: "`[1, 2, 5, 6]`", correct: true },
    ],
  },
  {
    domain: "Dynamic programming",
    difficulty: "hard", type: "single_choice",
    stem: "Bảng `dp[i][j]` tính edit distance (thêm, xoá, thay ký tự, mỗi thao tác tốn 1) giữa `i` ký tự đầu của mẫu `p` và `j` ký tự đầu của văn bản `t`. Công thức truy hồi và cột `dp[i][0] = i` giữ nguyên, nhưng một dev khởi tạo `dp[0][j] = 0` với mọi `j` (bản chuẩn là `dp[0][j] = j`), và lấy kết quả là giá trị **nhỏ nhất của hàng cuối** `dp[len(p)]`. Kết quả đó là gì?",
    options: [
      { content: "Edit distance nhỏ nhất giữa `p` và một đoạn con liên tiếp của `t`", correct: true },
      { content: "Số ký tự của `p` không nằm trong dãy con chung dài nhất với `t`" },
      { content: "Edit distance giữa `p` và toàn bộ `t`" },
      { content: "Edit distance nhỏ nhất giữa `p` và một tiền tố của `t`" },
    ],
  },
  {
    domain: "Dynamic programming",
    difficulty: "hard", type: "multiple_choice",
    stem: "Quy hoạch động trên đoạn: với `i < j`, ô `dp[i][j]` được tính từ các ô `dp[i][k]` và `dp[k+1][j]` với mọi `k` thoả `i <= k < j`; các ô `dp[i][i]` đã có sẵn. Chọn các thứ tự duyệt mà mọi ô cần dùng đều đã được tính xong.",
    options: [
      { content: "Vòng ngoài `j` tăng dần, vòng trong `i` giảm dần từ `j - 1`", correct: true },
      { content: "Vòng ngoài `i` tăng dần, vòng trong `j` tăng dần từ `i + 1`" },
      { content: "Vòng ngoài `i` giảm dần, vòng trong `j` giảm dần tới `i + 1`" },
      { content: "Vòng ngoài là độ dài đoạn tăng dần, vòng trong `i` tăng dần", correct: true },
      { content: "Vòng ngoài `i` giảm dần, vòng trong `j` tăng dần từ `i + 1`", correct: true },
    ],
  },
  {
    domain: "Dynamic programming",
    difficulty: "hard", type: "single_choice",
    stem: "Hàm sau đếm số cách chọn tập con (phân biệt theo chỉ số) có tổng bằng `s`. Đoạn code in ra gì?\n\n```python\ndef count(nums, s, i=0):\n    if s == 0:\n        return 1\n    if i == len(nums):\n        return 0\n    return count(nums, s, i + 1) + count(nums, s - nums[i], i + 1)\n\nprint(count([0, 0, 1], 1), count([1, 0, 0], 1))\n```",
    options: [
      { content: "4 4" },
      { content: "4 1", correct: true },
      { content: "1 1" },
      { content: "1 4" },
    ],
  },
  // Graph algorithms
  {
    domain: "Graph algorithms",
    difficulty: "easy", type: "single_choice",
    stem: "Mạng lưới bạn bè được biểu diễn bằng đồ thị vô hướng không trọng số. Cần tìm số bước quen biết ít nhất giữa hai người. Cách nào chắc chắn cho đáp án đúng và có độ phức tạp thấp nhất?",
    options: [
      { content: "Floyd–Warshall trên toàn đồ thị rồi đọc ô tương ứng với hai người" },
      { content: "BFS từ người thứ nhất, dừng khi gặp người thứ hai rồi lấy số tầng", correct: true },
      { content: "DFS từ người thứ nhất, dừng khi gặp người thứ hai rồi đếm số cạnh đã đi" },
      { content: "Tìm cây khung nhỏ nhất rồi đếm số cạnh giữa hai người trên cây" },
    ],
  },
  {
    domain: "Graph algorithms",
    difficulty: "easy", type: "single_choice",
    stem: "Cần nối cáp cho 5 toà nhà A, B, C, D, E sao cho toà nào cũng liên lạc được với nhau (có thể qua toà trung gian) và tổng chiều dài cáp nhỏ nhất. Các đoạn có thể kéo: AC 1, BC 2, DE 2, AB 4, BD 5, CD 8, CE 10. Tổng chiều dài nhỏ nhất là bao nhiêu?",
    options: [
      { content: "10", correct: true },
      { content: "9" },
      { content: "13" },
      { content: "14" },
    ],
  },
  {
    domain: "Graph algorithms",
    difficulty: "medium", type: "single_choice",
    stem: "Một dev muốn tìm giá rẻ nhất từ `S` đến `T` đi qua **tối đa 2 chặng**. Đoạn code sau in ra gì?\n\n```python\nINF = float('inf')\nedges = [('S', 'A', 1), ('A', 'B', 1), ('B', 'T', 1), ('S', 'B', 5), ('S', 'T', 10)]\ndist = {'S': 0, 'A': INF, 'B': INF, 'T': INF}\nfor _ in range(2):\n    for u, v, w in edges:\n        dist[v] = min(dist[v], dist[u] + w)\nprint(dist['T'])\n```",
    options: [
      { content: "10" },
      { content: "3", correct: true },
      { content: "6" },
      { content: "inf" },
    ],
  },
  {
    domain: "Graph algorithms",
    difficulty: "medium", type: "multiple_choice",
    stem: "Cho đồ thị vô hướng liên thông, trọng số các cạnh là những số nguyên dương **đôi một khác nhau**. Chọn các nhận định đúng với mọi đồ thị như vậy.",
    options: [
      { content: "Cộng 5 vào trọng số mọi cạnh: đường đi ngắn nhất từ s đến t vẫn là đường ngắn nhất" },
      { content: "Bình phương trọng số mọi cạnh: cây khung nhỏ nhất vẫn gồm đúng các cạnh cũ", correct: true },
      { content: "Bình phương trọng số mọi cạnh: đường đi ngắn nhất từ s đến t vẫn là đường ngắn nhất" },
      { content: "Nhân trọng số mọi cạnh với 3: đường đi ngắn nhất từ s đến t vẫn là đường ngắn nhất", correct: true },
      { content: "Cộng 5 vào trọng số mọi cạnh: cây khung nhỏ nhất vẫn gồm đúng các cạnh cũ", correct: true },
    ],
  },
  {
    domain: "Graph algorithms",
    difficulty: "medium", type: "single_choice",
    stem: "Một dự án có sáu việc. Việc chỉ bắt đầu khi mọi việc nó phụ thuộc đã xong; số người không hạn chế nên các việc không phụ thuộc nhau làm song song được.\n\n| Việc | Số ngày | Phụ thuộc |\n|---|---|---|\n| A | 3 | – |\n| B | 5 | – |\n| C | 4 | A |\n| D | 1 | A, B |\n| E | 5 | C, D |\n| F | 4 | B |\n\nDự án xong sớm nhất sau bao nhiêu ngày?",
    options: [
      { content: "22" },
      { content: "11" },
      { content: "9" },
      { content: "12", correct: true },
    ],
  },
  {
    domain: "Graph algorithms",
    difficulty: "hard", type: "single_choice",
    stem: "A* tìm đường từ `S` đến `G`, dừng ngay khi lấy `G` ra khỏi hàng đợi ưu tiên (khoá là `f = g + h`, với `g` là chi phí đã đi). Các cạnh có hướng: S→A chi phí 1, A→G chi phí 5, S→B chi phí 2, B→G chi phí 3. Heuristic: h(S) = 4, h(A) = 1, h(B) = 7, h(G) = 0. A* trả về đường có chi phí bao nhiêu?",
    options: [
      { content: "9" },
      { content: "5" },
      { content: "8" },
      { content: "6", correct: true },
    ],
  },
  {
    domain: "Graph algorithms",
    difficulty: "hard", type: "single_choice",
    stem: "Đồ thị có hướng gồm 8 đỉnh A, B, C, D, E, F, G, H và các cạnh: A→B, B→C, C→A, C→D, D→E, G→F, F→E. Đỉnh H không có cạnh nào. Cần thêm ít nhất bao nhiêu cạnh có hướng để từ mọi đỉnh đi được tới mọi đỉnh khác?",
    options: [
      { content: "4" },
      { content: "2" },
      { content: "3", correct: true },
      { content: "5" },
    ],
  },
  {
    domain: "Graph algorithms",
    difficulty: "hard", type: "single_choice",
    stem: "Mạng luồng có các cạnh với dung lượng: S→A 6, S→B 4, A→B 5, A→T 6, B→T 5. Một dev cài thuật toán: lặp lại việc tìm một đường từ S đến T còn dung lượng bằng DFS (thử đỉnh kề theo thứ tự bảng chữ cái: A, B, rồi T), đẩy qua đường đó lượng lớn nhất có thể và trừ dung lượng các cạnh; dừng khi hết đường. Dev **không** thêm cạnh ngược. Tổng luồng thuật toán tìm được và luồng cực đại thật lần lượt là bao nhiêu?",
    options: [
      { content: "6 và 10", correct: true },
      { content: "10 và 11" },
      { content: "10 và 10" },
      { content: "6 và 11" },
    ],
  },
  // Backtracking & intractability
  {
    domain: "Backtracking & intractability",
    difficulty: "easy", type: "single_choice",
    stem: "Một chương trình thử lần lượt mọi tập con của `n` phần tử, mỗi tập con tốn thời gian như nhau. Với n = 20 chương trình chạy hết 1 giây. Với n = 30 nó chạy hết khoảng bao lâu?",
    options: [
      { content: "10 giây" },
      { content: "1,5 giây" },
      { content: "12 ngày" },
      { content: "17 phút", correct: true },
    ],
  },
  {
    domain: "Backtracking & intractability",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình quay lui tìm mọi tập con có tổng đúng bằng `S` trong một mảng số **dương**. Để chạy nhanh hơn, nó bỏ ngay nhánh nào có tổng hiện tại lớn hơn `S`. Giữ nguyên luật này nhưng đưa vào mảng có cả số âm thì điều gì xảy ra?",
    options: [
      { content: "Chương trình có thể in ra cả những tập con có tổng khác `S`" },
      { content: "Chương trình có thể lặp vô hạn vì tổng lúc tăng lúc giảm" },
      { content: "Chương trình có thể bỏ sót một số tập con có tổng bằng `S`", correct: true },
      { content: "Chương trình vẫn tìm đủ tập con, nhưng phải duyệt nhiều nhánh hơn" },
    ],
  },
  {
    domain: "Backtracking & intractability",
    difficulty: "easy", type: "multiple_choice",
    stem: "Tìm lộ trình ngắn nhất đi qua mọi điểm giao hàng rồi quay về kho (bài toán người bán hàng) là bài toán NP-hard. Chọn các nhận định đúng.",
    options: [
      { content: "Dùng nhiều máy chạy song song sẽ đưa thời gian giải đúng về mức đa thức" },
      { content: "Với khoảng 10 điểm giao, máy tính thông thường vẫn tìm được lộ trình ngắn nhất", correct: true },
      { content: "Với hàng nghìn điểm giao, có thể dùng thuật toán gần đúng để có lộ trình đủ tốt", correct: true },
      { content: "Người ta đã chứng minh không có thuật toán thời gian đa thức nào giải đúng bài toán này" },
    ],
  },
  {
    domain: "Backtracking & intractability",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\nres = []\n\ndef go(i, path):\n    if i == 2:\n        res.append(path)\n        return\n    go(i + 1, path)\n    path.append(i)\n    go(i + 1, path)\n    path.pop()\n\ngo(0, [])\nprint(res)\n```",
    options: [
      { content: "`[[], [], [], []]`", correct: true },
      { content: "`[[], [0], [1], [0, 1]]`" },
      { content: "`[[0, 1], [0, 1], [0, 1], [0, 1]]`" },
      { content: "`[[], [1], [0], [0, 1]]`" },
    ],
  },
  {
    domain: "Backtracking & intractability",
    difficulty: "medium", type: "single_choice",
    stem: "Bài vertex cover: chọn ít đỉnh nhất sao cho cạnh nào cũng có ít nhất một đầu được chọn. Một thuật toán gần đúng duyệt các cạnh theo thứ tự cho trước; gặp cạnh chưa được phủ thì chọn **cả hai** đầu của nó. Với đồ thị là đường thẳng A–B–C–D–E–F và thứ tự cạnh AB, BC, CD, DE, EF, thuật toán chọn bao nhiêu đỉnh, và tối ưu là bao nhiêu?",
    options: [
      { content: "Thuật toán chọn 3 đỉnh; tối ưu là 3 đỉnh" },
      { content: "Thuật toán chọn 6 đỉnh; tối ưu là 2 đỉnh" },
      { content: "Thuật toán chọn 6 đỉnh; tối ưu là 3 đỉnh", correct: true },
      { content: "Thuật toán chọn 4 đỉnh; tối ưu là 3 đỉnh" },
    ],
  },
  {
    domain: "Backtracking & intractability",
    difficulty: "hard", type: "single_choice",
    stem: "Bạn viết được một hàm chạy trong thời gian đa thức, biến mỗi bộ dữ liệu của bài toán quyết định X thành một công thức SAT, sao cho đáp án của X là \"có\" đúng khi công thức thoả được. SAT là bài toán NP-complete. Từ đó kết luận được gì về X?",
    options: [
      { content: "X không khó hơn SAT, xét theo quy dẫn đa thức", correct: true },
      { content: "X là NP-hard" },
      { content: "SAT không khó hơn X, xét theo quy dẫn đa thức" },
      { content: "X giải được trong thời gian đa thức" },
    ],
  },
  {
    domain: "Backtracking & intractability",
    difficulty: "hard", type: "multiple_choice",
    stem: "Nhánh cận cho knapsack 0/1 (tối đa hoá giá trị, mọi khối lượng và giá trị đều dương): tại mỗi nút, tính cận = giá trị đã lấy + một ước lượng cho các món **chưa xét** với sức chứa còn lại `R`; nếu cận không lớn hơn lời giải tốt nhất đã biết thì bỏ nhánh. Chọn các ước lượng đảm bảo không bao giờ bỏ mất lời giải tối ưu.",
    options: [
      { content: "`R` nhân với tỉ lệ giá trị/khối lượng lớn nhất trong các món chưa xét", correct: true },
      { content: "Giá trị thu được khi lấy nguyên món theo tỉ lệ giá trị/khối lượng giảm dần, món nào không vừa thì bỏ qua" },
      { content: "Giá trị tối ưu của phần còn lại khi được phép cắt nhỏ món", correct: true },
      { content: "`R` nhân với tỉ lệ giá trị/khối lượng trung bình của các món chưa xét" },
    ],
  },
  {
    domain: "Backtracking & intractability",
    difficulty: "hard", type: "single_choice",
    stem: "Một bạn lập luận: \"Knapsack 0/1 là NP-hard. Quy hoạch động giải đúng nó trong O(n·W), với W là sức chứa, mà n·W là đa thức. Vậy P = NP.\" Lập luận sai ở đâu?",
    options: [
      { content: "O(n·W) là thời gian trung bình; ở trường hợp xấu nhất quy hoạch động vẫn phải duyệt 2ⁿ tập con" },
      { content: "Bảng quy hoạch động cần O(n·W) bộ nhớ, mà lớp P giới hạn cả bộ nhớ ở mức tuyến tính" },
      { content: "Độ dài đầu vào tăng theo số chữ số của W, nên n·W có thể lớn theo hàm mũ so với độ dài đó", correct: true },
      { content: "Quy hoạch động cho lời giải gần đúng, vì nó làm tròn khối lượng các món về số nguyên" },
    ],
  },
];
