import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 8 câu multiple_choice; 8 câu/domain. Câu có code dùng PyTorch 2.x.
// Đáp án có số liệu đã tính lại bằng numpy; phần lý thuyết đối chiếu docs PyTorch, sách Deep Learning (Goodfellow) và bài gốc (He init, Adam, AdamW, BatchNorm).
export const DEEP_LEARNING: SkillSeedQuestion[] = [
  // Neural networks & backpropagation
  {
    domain: "Neural networks & backpropagation",
    difficulty: "easy", type: "single_choice",
    stem: "Một mạng gồm ba lớp `Linear` nối tiếp 10 → 64 → 64 → 1, **không** có hàm kích hoạt ở giữa. So với một lớp `Linear` 10 → 1 duy nhất, mạng này biểu diễn được những hàm nào?",
    options: [
      { content: "Đúng những hàm mà lớp `Linear` 10 → 1 biểu diễn được", correct: true },
      { content: "Thêm các hàm bậc ba của đầu vào, do ba lớp nhân trọng số với nhau" },
      { content: "Mọi hàm liên tục, do hai lớp ẩn có đủ 64 neuron" },
      { content: "Ít hàm hơn, do tín hiệu bị yếu dần qua các lớp" },
    ],
  },
  {
    domain: "Neural networks & backpropagation",
    difficulty: "easy", type: "single_choice",
    stem: "Mạng phân loại ảnh 28×28 (đã duỗi thành vector 784 chiều) gồm hai lớp `Linear`: 784 → 128 rồi 128 → 10, cả hai đều có bias. Mạng có bao nhiêu tham số cần học?",
    options: [
      { content: "101.770", correct: true },
      { content: "101.632" },
      { content: "922" },
      { content: "100.480" },
    ],
  },
  {
    domain: "Neural networks & backpropagation",
    difficulty: "easy", type: "single_choice",
    stem: "Một ảnh đường phố có thể chứa đồng thời ô tô, xe máy và người đi bộ. Mạng cần cho biết từng loại **có xuất hiện hay không**. Lớp ra có 3 giá trị nên đi với hàm nào?",
    options: [
      { content: "Softmax trên 3 giá trị, huấn luyện bằng cross-entropy với một nhãn đúng" },
      { content: "Sigmoid cho từng giá trị, huấn luyện bằng binary cross-entropy cho từng loại", correct: true },
      { content: "Softmax trên 3 giá trị, rồi báo có những loại có xác suất trên 0,5" },
      { content: "ReLU cho từng giá trị, huấn luyện bằng mean squared error cho từng loại" },
    ],
  },
  {
    domain: "Neural networks & backpropagation",
    difficulty: "medium", type: "single_choice",
    stem: "Cho `L = (a·b + a)²` với a = 2, b = 3. Giá trị của ∂L/∂a là bao nhiêu?",
    options: [
      { content: "16" },
      { content: "128" },
      { content: "64", correct: true },
      { content: "48" },
    ],
  },
  {
    domain: "Neural networks & backpropagation",
    difficulty: "medium", type: "single_choice",
    stem: "Mạng phân loại 100 lớp (số mẫu mỗi lớp bằng nhau) vừa khởi tạo xong, chưa huấn luyện; logit ở lớp ra đều gần 0. Cross-entropy (log tự nhiên) của batch đầu tiên nên xấp xỉ bao nhiêu?",
    options: [
      { content: "100" },
      { content: "4,6", correct: true },
      { content: "0,01" },
      { content: "1,0" },
    ],
  },
  {
    domain: "Neural networks & backpropagation",
    difficulty: "medium", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về hàm kích hoạt.",
    options: [
      { content: "Đạo hàm của sigmoid không vượt quá 0,25, nên gradient dễ nhỏ dần khi đi qua nhiều lớp sigmoid", correct: true },
      { content: "Tanh cho đầu ra trong khoảng (−1, 1), nên không bị bão hoà như sigmoid" },
      { content: "Đạo hàm của ReLU bằng 1 ở phần dương, nên mạng chỉ dùng ReLU không gặp hiện tượng gradient bùng nổ" },
      { content: "Leaky ReLU vẫn cho gradient khác 0 đi qua khi w·x + b âm", correct: true },
      { content: "Một neuron ReLU có w·x + b âm với mọi mẫu train thì trọng số của nó không nhận được gradient từ loss", correct: true },
    ],
  },
  {
    domain: "Neural networks & backpropagation",
    difficulty: "hard", type: "single_choice",
    stem: "Một mạng phân loại 10 lớp được huấn luyện bằng PyTorch. Accuracy trên tập train đạt 99,9% nhưng loss đứng yên quanh 1,46 dù huấn luyện thêm nhiều epoch. Nguyên nhân nào khớp nhất với số liệu này?\n\n```python\nloss_fn = nn.CrossEntropyLoss()\n...\nout = model(x)\nloss = loss_fn(out, y)\n```",
    options: [
      { content: "Lớp cuối của `model` đã là `nn.Softmax`, trong khi hàm loss tự áp softmax lần nữa", correct: true },
      { content: "Mô hình overfit tập train nên loss không thể giảm tiếp" },
      { content: "Learning rate quá lớn nên trọng số dao động quanh điểm cực tiểu" },
      { content: "Hàm loss cộng dồn theo batch, nên giá trị 1,46 là tổng của nhiều mẫu" },
    ],
  },
  {
    domain: "Neural networks & backpropagation",
    difficulty: "hard", type: "single_choice",
    stem: "Mạng hai lớp: h = ReLU(W₁x + b₁), y = W₂h + b₂. **Mọi** trọng số và bias được khởi tạo bằng 0, loss là MSE, mọi nhãn đều dương, đạo hàm của ReLU tại 0 quy ước bằng 0. Sau một bước SGD, những tham số nào đã thay đổi?",
    options: [
      { content: "Không tham số nào" },
      { content: "W₂ và b₂" },
      { content: "Chỉ b₂", correct: true },
      { content: "Cả W₁, b₁, W₂ và b₂" },
    ],
  },
  // Optimization & initialization
  {
    domain: "Optimization & initialization",
    difficulty: "easy", type: "multiple_choice",
    stem: "Loss của năm bước huấn luyện đầu tiên lần lượt là 2,3 → 5,1 → 48 → 9.000 → NaN. Dữ liệu đã kiểm tra, không có giá trị lỗi. Chọn các việc hợp lý để thử trước.",
    options: [
      { content: "Tăng số lớp ẩn để mô hình mạnh hơn" },
      { content: "Tăng số epoch để loss có thời gian giảm trở lại" },
      { content: "Giới hạn chuẩn của gradient (gradient clipping)", correct: true },
      { content: "Giảm learning rate đi khoảng 10 lần", correct: true },
    ],
  },
  {
    domain: "Optimization & initialization",
    difficulty: "easy", type: "single_choice",
    stem: "Tập train có 50.000 mẫu, batch size 128, batch cuối thiếu mẫu vẫn được dùng. Huấn luyện 10 epoch thì optimizer cập nhật trọng số bao nhiêu lần?",
    options: [
      { content: "3.900" },
      { content: "500.000" },
      { content: "1.280" },
      { content: "3.910", correct: true },
    ],
  },
  {
    domain: "Optimization & initialization",
    difficulty: "easy", type: "single_choice",
    stem: "Vòng lặp huấn luyện PyTorch sau bị thiếu một dòng. Hậu quả trực tiếp là gì?\n\n```python\nfor x, y in loader:\n    loss = loss_fn(model(x), y)\n    loss.backward()\n    optimizer.step()\n```",
    options: [
      { content: "Trọng số không thay đổi, vì gradient chưa được tính" },
      { content: "Mỗi bước chỉ cập nhật lớp cuối cùng của mạng" },
      { content: "Gradient của các batch trước bị cộng dồn vào batch hiện tại", correct: true },
      { content: "Loss của các batch bị cộng dồn nên giá trị in ra tăng dần" },
    ],
  },
  {
    domain: "Optimization & initialization",
    difficulty: "medium", type: "single_choice",
    stem: "GPU chỉ chứa được batch 8 nhưng bạn muốn mỗi bước SGD tương đương batch 32. Mô hình không có BatchNorm hay dropout; `loss_fn` lấy **trung bình** trên batch; learning rate giữ nguyên như khi dùng batch 32. Bạn gọi `backward()` cho 4 batch nhỏ liên tiếp rồi mới `step()` và `zero_grad()`. Cần sửa thêm gì?",
    options: [
      { content: "Không cần gì, vì loss đã lấy trung bình trên từng batch" },
      { content: "Nhân learning rate với 4 trước khi gọi `step()`" },
      { content: "Gọi `zero_grad()` sau mỗi batch nhỏ thay vì sau 4 batch" },
      { content: "Chia loss của mỗi batch nhỏ cho 4 trước khi gọi `backward()`", correct: true },
    ],
  },
  {
    domain: "Optimization & initialization",
    difficulty: "medium", type: "multiple_choice",
    stem: "Mạng 20 lớp fully connected dùng sigmoid, trọng số khởi tạo N(0, 0,01²), huấn luyện rất chậm. Chuẩn của gradient đo được ở lớp cuối khoảng 10⁻¹, ở lớp đầu khoảng 10⁻¹². Chọn các thay đổi nhắm đúng vào nguyên nhân.",
    options: [
      { content: "Đổi sang ReLU và khởi tạo trọng số theo He", correct: true },
      { content: "Thêm skip connection quanh từng cụm hai lớp", correct: true },
      { content: "Giới hạn chuẩn của gradient ở mức 1,0" },
      { content: "Giảm learning rate đi 10 lần cho toàn mạng" },
      { content: "Thêm BatchNorm trước mỗi hàm kích hoạt", correct: true },
    ],
  },
  {
    domain: "Optimization & initialization",
    difficulty: "hard", type: "single_choice",
    stem: "Mạng sâu gồm các lớp `Linear` 512 → 512 theo sau bởi ReLU, bias bằng 0, trọng số lấy từ N(0, σ²) độc lập. Để trung bình bình phương của tín hiệu giữ nguyên khi đi qua từng lớp lúc khởi tạo, σ nên xấp xỉ bao nhiêu?",
    options: [
      { content: "0,0039" },
      { content: "0,0625", correct: true },
      { content: "1,0" },
      { content: "0,044" },
    ],
  },
  {
    domain: "Optimization & initialization",
    difficulty: "hard", type: "single_choice",
    stem: "Optimizer Adam mặc định (β₁ = 0,9; β₂ = 0,999; ε = 10⁻⁸; có bias correction; không weight decay), learning rate 0,001. Ở **bước đầu tiên**, tham số p có gradient 0,002 và tham số q có gradient 50. Độ lớn thay đổi của p và q xấp xỉ bao nhiêu?",
    options: [
      { content: "p: 0,0002 và q: 5" },
      { content: "p: 0,000002 và q: 0,05" },
      { content: "p: 0,001 và q: 0,001", correct: true },
      { content: "p: 0,0001 và q: 0,0001" },
    ],
  },
  {
    domain: "Optimization & initialization",
    difficulty: "hard", type: "single_choice",
    stem: "Hai trọng số u và v đang cùng bằng 1,0. Gradient của loss theo u lâu nay có độ lớn khoảng 10, theo v khoảng 0,01. So sánh Adam cộng thêm số hạng L2 (λ·w) vào gradient với AdamW (weight decay tách riêng), cùng λ = 0,01. Nhận định nào đúng về **phần kéo trọng số về 0**?",
    options: [
      { content: "Adam + L2 kéo u yếu hơn v nhiều lần, còn AdamW kéo u và v như nhau", correct: true },
      { content: "Cả hai cách kéo u và v về 0 với mức như nhau, vì λ và giá trị trọng số bằng nhau" },
      { content: "Adam + L2 kéo u mạnh hơn v nhiều lần, còn AdamW kéo u và v như nhau" },
      { content: "Adam + L2 kéo u và v như nhau, còn AdamW kéo u yếu hơn v nhiều lần" },
    ],
  },
  // Regularization & normalization
  {
    domain: "Regularization & normalization",
    difficulty: "easy", type: "single_choice",
    stem: "Một mô hình PyTorch có lớp dropout đã huấn luyện xong. Đưa **cùng một ảnh** vào nhiều lần thì mỗi lần ra một kết quả hơi khác nhau. Nguyên nhân hợp lý nhất là gì?",
    options: [
      { content: "Mô hình bị overfit nên kết quả không ổn định" },
      { content: "Trọng số được khởi tạo lại ngẫu nhiên mỗi lần gọi mô hình" },
      { content: "Quên đặt `torch.no_grad()` nên trọng số thay đổi sau mỗi lần dự đoán" },
      { content: "Quên gọi `model.eval()` nên dropout vẫn tắt ngẫu nhiên các giá trị", correct: true },
    ],
  },
  {
    domain: "Regularization & normalization",
    difficulty: "easy", type: "multiple_choice",
    stem: "Bạn huấn luyện mạng nhận dạng chữ số viết tay 0–9 và muốn tăng cường dữ liệu (augmentation). Chọn các phép biến đổi phù hợp, vẫn giữ đúng nhãn.",
    options: [
      { content: "Lật ảnh ngẫu nhiên theo chiều ngang" },
      { content: "Dịch ảnh ngẫu nhiên vài pixel theo chiều ngang và dọc", correct: true },
      { content: "Xoay ảnh ngẫu nhiên 0° hoặc 180°" },
      { content: "Xoay ảnh ngẫu nhiên trong khoảng ±10°", correct: true },
    ],
  },
  {
    domain: "Regularization & normalization",
    difficulty: "medium", type: "single_choice",
    stem: "Cho `x` là tensor gồm toàn số 1 và `drop = nn.Dropout(p=0.2)`. Các giá trị có thể có của `drop(x)` ở chế độ train và chế độ eval là gì?",
    options: [
      { content: "Train: 0 hoặc 1,25; eval: 1", correct: true },
      { content: "Train: 0 hoặc 5; eval: 1" },
      { content: "Train: 0 hoặc 1; eval: 0,8" },
      { content: "Train: 0 hoặc 1; eval: 1" },
    ],
  },
  {
    domain: "Regularization & normalization",
    difficulty: "medium", type: "single_choice",
    stem: "Early stopping theo validation loss với patience = 2: dừng khi đã 2 epoch liên tiếp không có giá trị thấp hơn mức thấp nhất từng đạt, rồi lấy lại trọng số của epoch tốt nhất. Validation loss theo từng epoch (nếu không dừng) là:\n\n| Epoch | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |\n|---|---|---|---|---|---|---|---|---|\n| Loss | 0,90 | 0,70 | 0,60 | 0,62 | 0,58 | 0,60 | 0,59 | 0,55 |\n\nKết quả là gì?",
    options: [
      { content: "Dừng sau epoch 4, lấy trọng số epoch 3" },
      { content: "Dừng sau epoch 7, lấy trọng số epoch 7" },
      { content: "Dừng sau epoch 7, lấy trọng số epoch 5", correct: true },
      { content: "Chạy hết epoch 8, lấy trọng số epoch 8" },
    ],
  },
  {
    domain: "Regularization & normalization",
    difficulty: "medium", type: "single_choice",
    stem: "Mô hình phát hiện vật thể dùng ảnh rất lớn nên mỗi GPU chỉ chứa được 2 ảnh một batch. Các lớp BatchNorm (tính riêng trên từng GPU) làm kết quả huấn luyện kém và thất thường. Cách thay đổi nào xử lý đúng nguyên nhân?",
    options: [
      { content: "Thêm dropout ngay sau mỗi lớp BatchNorm" },
      { content: "Bỏ bias ở các lớp convolution đứng trước BatchNorm" },
      { content: "Thay BatchNorm bằng GroupNorm", correct: true },
      { content: "Tăng learning rate để bù cho batch nhỏ" },
    ],
  },
  {
    domain: "Regularization & normalization",
    difficulty: "hard", type: "single_choice",
    stem: "Một mạng CNN (không có dropout) được huấn luyện bằng PyTorch. Trên **cùng** một tập validation, đo hai lần với batch size 256 và batch trộn đều các lớp: gọi `model.eval()` thì accuracy 55%, để nguyên `model.train()` thì accuracy 93%. Nguyên nhân hợp lý nhất là gì?",
    options: [
      { content: "Mô hình overfit tập train, và `eval()` làm lộ ra điều đó" },
      { content: "Trung bình và phương sai mà BatchNorm tích luỹ lúc huấn luyện lệch xa giá trị thật của dữ liệu", correct: true },
      { content: "`eval()` tắt các lớp BatchNorm nên đầu ra của chúng không còn được chuẩn hoá" },
      { content: "`train()` cập nhật trọng số theo nhãn của tập validation nên accuracy bị thổi phồng" },
    ],
  },
  {
    domain: "Regularization & normalization",
    difficulty: "hard", type: "single_choice",
    stem: "Huấn luyện phân loại 5 lớp với label smoothing ε = 0,1: nhãn đích là (1 − ε)·one-hot + ε/5 cho mỗi lớp. Với một mẫu, cross-entropy nhỏ nhất khi mô hình cho lớp đúng xác suất bao nhiêu?",
    options: [
      { content: "0,98" },
      { content: "0,90" },
      { content: "1,00" },
      { content: "0,92", correct: true },
    ],
  },
  {
    domain: "Regularization & normalization",
    difficulty: "hard", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về BatchNorm (BN) và LayerNorm (LN). Bỏ qua hằng số ε rất nhỏ ở mẫu số.",
    options: [
      { content: "Với LN, kết quả của một mẫu không phụ thuộc các mẫu khác trong cùng batch, kể cả lúc train", correct: true },
      { content: "Bias của lớp convolution ngay trước BN là thừa, vì BN trừ đi trung bình rồi cộng hệ số dịch riêng", correct: true },
      { content: "LN cần lưu trung bình và phương sai tích luỹ lúc train để dùng lúc dự đoán" },
      { content: "Nhân toàn bộ trọng số của lớp convolution (không bias) ngay trước BN với 2 không làm đổi đầu ra của BN ở chế độ train", correct: true },
      { content: "Với BN ở chế độ eval, kết quả của một mẫu thay đổi theo các mẫu đi cùng trong batch" },
    ],
  },
  // Convolutional networks
  {
    domain: "Convolutional networks",
    difficulty: "easy", type: "single_choice",
    stem: "Ảnh 32×32 đi qua một lớp convolution kernel 5×5 (stride 1, không padding), rồi qua max pooling 2×2 (stride 2). Chiều cao × chiều rộng của đầu ra là bao nhiêu?",
    options: [
      { content: "15×15" },
      { content: "28×28" },
      { content: "16×16" },
      { content: "14×14", correct: true },
    ],
  },
  {
    domain: "Convolutional networks",
    difficulty: "easy", type: "single_choice",
    stem: "Lớp `Conv2d(3, 16, kernel_size=3)` có bias nhận ảnh RGB 224×224. Lớp này có bao nhiêu tham số cần học?",
    options: [
      { content: "2.408.448" },
      { content: "448", correct: true },
      { content: "432" },
      { content: "160" },
    ],
  },
  {
    domain: "Convolutional networks",
    difficulty: "easy", type: "multiple_choice",
    stem: "Đầu vào là feature map 64 kênh, 56×56. Chọn các lớp cho đầu ra có chiều cao và chiều rộng **nhỏ hơn** 56×56.",
    options: [
      { content: "Convolution 1×1, stride 1, không padding, 16 kernel" },
      { content: "Convolution 3×3, stride 2, padding 1, 64 kernel", correct: true },
      { content: "Convolution 3×3, stride 1, không padding, 128 kernel", correct: true },
      { content: "Convolution 5×5, stride 1, padding 2, 32 kernel" },
    ],
  },
  {
    domain: "Convolutional networks",
    difficulty: "medium", type: "single_choice",
    stem: "Mạng gồm lần lượt: convolution 3×3 stride 1, max pooling 2×2 stride 2, convolution 3×3 stride 1. Một giá trị ở đầu ra cuối phụ thuộc vào vùng ảnh đầu vào rộng bao nhiêu (receptive field)?",
    options: [
      { content: "8×8", correct: true },
      { content: "7×7" },
      { content: "5×5" },
      { content: "6×6" },
    ],
  },
  {
    domain: "Convolutional networks",
    difficulty: "medium", type: "single_choice",
    stem: "Thay một lớp convolution 3×3 thường (128 kênh vào, 256 kênh ra) bằng depthwise separable convolution: depthwise 3×3 trên từng kênh vào, rồi convolution 1×1 sang 256 kênh. Không tính bias, số tham số đổi từ bao nhiêu thành bao nhiêu?",
    options: [
      { content: "294.912 thành 33.920", correct: true },
      { content: "294.912 thành 32.768" },
      { content: "294.912 thành 98.304" },
      { content: "294.912 thành 35.072" },
    ],
  },
  {
    domain: "Convolutional networks",
    difficulty: "medium", type: "single_choice",
    stem: "Một CNN gồm các lớp convolution và pooling, sau đó `Flatten` rồi `Linear(512 * 7 * 7, 10)`, huấn luyện với ảnh 224×224. Đưa ảnh 320×320 vào thì chương trình báo lỗi lệch kích thước ở lớp `Linear`. Sửa kiến trúc thế nào để mạng nhận được cả hai cỡ ảnh mà không phải thay đổi kích thước ảnh?",
    options: [
      { content: "Thêm một lớp convolution 1×1 trước `Flatten` để giảm số kênh từ 512 xuống 10" },
      { content: "Thay `Flatten` và `Linear` trên bằng global average pooling rồi `Linear(512, 10)`", correct: true },
      { content: "Thay các lớp max pooling bằng average pooling cùng kernel và stride" },
      { content: "Thêm padding vào các lớp convolution để feature map luôn là 7×7" },
    ],
  },
  {
    domain: "Convolutional networks",
    difficulty: "hard", type: "single_choice",
    stem: "Sau bước phát hiện vật thể, bốn khung cùng một lớp có điểm: P 0,9; Q 0,8; R 0,7; S 0,6. IoU giữa các cặp: PQ 0,6; QR 0,6; RS 0,55; PR 0,3; QS 0,3; PS 0,1. Áp dụng non-maximum suppression (bản greedy chuẩn), loại khung có IoU > 0,5. Những khung nào được giữ lại?",
    options: [
      { content: "Chỉ P" },
      { content: "P và S" },
      { content: "P, R và S" },
      { content: "P và R", correct: true },
    ],
  },
  {
    domain: "Convolutional networks",
    difficulty: "hard", type: "single_choice",
    stem: "Encoder gồm 3 lớp convolution 3×3, stride 2, padding 1. Lớp đầu tiên của decoder là `ConvTranspose2d` với `kernel_size=3, stride=2, padding=1, output_padding=1`; đầu ra của nó được ghép theo kênh (`torch.cat`) với đầu ra của lớp encoder **thứ hai**. Thử với ảnh 64×64 và ảnh 65×65 thì điều gì xảy ra ở phép ghép này?",
    options: [
      { content: "Cả hai cỡ ảnh đều ghép được" },
      { content: "Cả hai cỡ ảnh đều báo lỗi lệch kích thước" },
      { content: "Ảnh 65×65 ghép được, ảnh 64×64 báo lỗi lệch kích thước" },
      { content: "Ảnh 64×64 ghép được, ảnh 65×65 báo lỗi lệch kích thước", correct: true },
    ],
  },
  // Sequence models & transfer learning
  {
    domain: "Sequence models & transfer learning",
    difficulty: "easy", type: "single_choice",
    stem: "Bạn có 500 ảnh X-quang đã gán nhãn và một mạng CNN đã huấn luyện sẵn trên ImageNet. Cách bắt đầu nào hợp lý nhất?",
    options: [
      { content: "Giữ nguyên lớp phân loại cuối, khởi tạo lại các lớp trích đặc trưng rồi huấn luyện chúng" },
      { content: "Dùng thẳng lớp phân loại 1.000 lớp của ImageNet rồi ánh xạ tên lớp sang bệnh" },
      { content: "Khởi tạo ngẫu nhiên toàn bộ mạng rồi huấn luyện trên 500 ảnh với nhiều epoch" },
      { content: "Giữ nguyên các lớp trích đặc trưng, thay lớp phân loại cuối rồi huấn luyện lớp mới", correct: true },
    ],
  },
  {
    domain: "Sequence models & transfer learning",
    difficulty: "easy", type: "single_choice",
    stem: "Một mạng RNN có trạng thái ẩn 128 chiều, mỗi từ vào là vector 50 chiều. Chuyển từ câu dài 10 từ sang câu dài 100 từ thì số tham số của lớp RNN thay đổi thế nào?",
    options: [
      { content: "Tăng 10 lần" },
      { content: "Không đổi", correct: true },
      { content: "Tăng thêm 90 × 128 tham số" },
      { content: "Tăng thêm 90 × 50 tham số" },
    ],
  },
  {
    domain: "Sequence models & transfer learning",
    difficulty: "medium", type: "multiple_choice",
    stem: "Bạn fine-tune một mô hình ảnh đã pretrain cho 8 lớp mới, có khoảng 5.000 ảnh. Chọn các cách làm hợp lý.",
    options: [
      { content: "Dùng learning rate nhỏ cho các lớp đã pretrain và lớn hơn cho lớp phân loại mới", correct: true },
      { content: "Đóng băng các lớp đã pretrain trong vài epoch đầu, rồi mở ra huấn luyện tiếp", correct: true },
      { content: "Khởi tạo lại ngẫu nhiên các lớp gần đầu vào, giữ nguyên các lớp pretrain gần đầu ra" },
      { content: "Dùng cho các lớp đã pretrain một learning rate lớn hơn mức đã dùng lúc pretrain" },
      { content: "Chuẩn hoá ảnh vào bằng đúng trung bình và độ lệch chuẩn đã dùng lúc pretrain", correct: true },
    ],
  },
  {
    domain: "Sequence models & transfer learning",
    difficulty: "medium", type: "single_choice",
    stem: "Vì sao LSTM học được phụ thuộc xa trong chuỗi tốt hơn RNN thường?",
    options: [
      { content: "Cell state được cập nhật bằng phép cộng có cổng, nên gradient qua nhiều bước ít bị nhân nhỏ dần", correct: true },
      { content: "LSTM dùng ReLU thay cho tanh, nên đạo hàm qua mỗi bước bằng 1" },
      { content: "LSTM có bộ trọng số riêng cho từng bước thời gian, nên mỗi bước nhận gradient riêng" },
      { content: "LSTM nhìn toàn bộ chuỗi cùng lúc, nên khoảng cách giữa hai từ không còn ảnh hưởng" },
    ],
  },
  {
    domain: "Sequence models & transfer learning",
    difficulty: "medium", type: "single_choice",
    stem: "Một mô hình phân loại câu lấy **trung bình** vector embedding của mọi vị trí trong chuỗi rồi đưa vào lớp `Linear`. Token padding cũng có vector embedding riêng, khác 0. Cùng một câu 5 từ: chạy một mình cho kết quả A, chạy chung batch với một câu 40 từ (câu ngắn được thêm token padding) cho kết quả B khác hẳn A, dù đã gọi `model.eval()`. Cách sửa nào đúng?",
    options: [
      { content: "Thay phép trung bình bằng phép tổng trên mọi vị trí của chuỗi" },
      { content: "Tăng batch size để ảnh hưởng của padding được chia đều" },
      { content: "Tính trung bình trên các vị trí thật, bỏ các vị trí padding bằng mask", correct: true },
      { content: "Đổi vị trí thêm padding từ cuối câu lên đầu câu" },
    ],
  },
  {
    domain: "Sequence models & transfer learning",
    difficulty: "hard", type: "multiple_choice",
    stem: "Một lớp Transformer encoder chuẩn (self-attention đầy đủ và feed-forward) xử lý chuỗi dài L. Tăng L lên gấp đôi, giữ nguyên d_model, số head và kích thước feed-forward. Chọn các nhận định đúng.",
    options: [
      { content: "Tổng số phép tính của cả lớp tăng đúng 4 lần với mọi L" },
      { content: "Số tham số của các ma trận chiếu query, key, value tăng 2 lần" },
      { content: "Số phần tử của các ma trận trọng số attention tăng 4 lần", correct: true },
      { content: "Số phép tính của phần feed-forward tăng 2 lần", correct: true },
    ],
  },
  {
    domain: "Sequence models & transfer learning",
    difficulty: "hard", type: "single_choice",
    stem: "Để đóng băng backbone, một dev viết đoạn sau rồi huấn luyện 5 epoch trên dữ liệu mới. Backbone có các lớp BatchNorm. Sau huấn luyện, cùng một ảnh đưa qua backbone ở chế độ eval lại cho đặc trưng **khác** trước khi huấn luyện. Vì sao?\n\n```python\nfor p in model.backbone.parameters():\n    p.requires_grad = False\nopt = torch.optim.SGD(model.head.parameters(), lr=0.01)\nmodel.train()\n```",
    options: [
      { content: "`requires_grad = False` chỉ có tác dụng với lớp `Linear`, không có tác dụng với convolution" },
      { content: "Hệ số co giãn và dịch (γ, β) của BatchNorm vẫn được optimizer cập nhật" },
      { content: "BatchNorm vẫn cập nhật trung bình và phương sai tích luỹ khi ở chế độ train", correct: true },
      { content: "Gradient từ `head` vẫn truyền ngược và cập nhật trọng số của backbone" },
    ],
  },
  {
    domain: "Sequence models & transfer learning",
    difficulty: "hard", type: "single_choice",
    stem: "Huấn luyện RNN trên một chuỗi rất dài, cắt thành các đoạn 50 bước và truyền trạng thái ẩn từ đoạn trước sang đoạn sau. Đoạn thứ hai báo lỗi \"Trying to backward through the graph a second time\". Cách sửa nào vẫn truyền được trạng thái ẩn sang đoạn sau, nhưng chỉ lan truyền ngược trong phạm vi 50 bước?\n\n```python\nh = None\nfor x, y in segments:\n    out, h = rnn(x, h)\n    loss = loss_fn(head(out), y)\n    opt.zero_grad()\n    loss.backward()\n    opt.step()\n```",
    options: [
      { content: "Chuyển `opt.zero_grad()` xuống sau `opt.step()`" },
      { content: "Thêm `h = h.detach()` sau khi cập nhật trọng số", correct: true },
      { content: "Gọi `loss.backward(retain_graph=True)` ở mỗi đoạn" },
      { content: "Đặt lại `h = None` ở đầu mỗi vòng lặp" },
    ],
  },
];
