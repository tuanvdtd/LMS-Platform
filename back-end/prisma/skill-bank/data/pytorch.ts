import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 15 medium · 12 hard; 8 câu multiple_choice; 6–7 câu/domain. Chỉ hành vi của thư viện; lý thuyết mạng nơ-ron nằm ở topic deep-learning.
// Kết quả các đoạn code đã chạy thật trên CPU; riêng câu về GPU dựa vào tài liệu.
export const PYTORCH: SkillSeedQuestion[] = [
  // Tensors & broadcasting
  {
    domain: "Tensors & broadcasting",
    difficulty: "easy", type: "multiple_choice",
    stem: "`a` là tensor có shape `(2, 3)`. Chọn các tensor cộng được với `a`.",
    options: [
      { content: "Tensor có shape `(1,)`", correct: true },
      { content: "Tensor có shape `(2, 1)`", correct: true },
      { content: "Tensor có shape `(3, 2)`" },
      { content: "Tensor có shape `(2,)`" },
      { content: "Tensor có shape `(3,)`", correct: true },
    ],
  },
  {
    domain: "Tensors & broadcasting",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nx = torch.tensor([1, 2, 3])\nprint(x.dtype, (x / 2).dtype)\n```",
    options: [
      { content: "`torch.float32 torch.float32`" },
      { content: "`torch.int64 torch.float32`", correct: true },
      { content: "`torch.int64 torch.int64`" },
      { content: "`torch.int32 torch.float64`" },
    ],
  },
  {
    domain: "Tensors & broadcasting",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nx = torch.arange(6).view(2, 3)\nprint(x.t().tolist())\nprint(x.view(3, 2).tolist())\n```",
    options: [
      { content: "Hai dòng giống nhau: `[[0, 3], [1, 4], [2, 5]]`" },
      { content: "`[[0, 1], [2, 3], [4, 5]]` rồi `[[0, 3], [1, 4], [2, 5]]`" },
      { content: "Hai dòng giống nhau: `[[0, 1], [2, 3], [4, 5]]`" },
      { content: "`[[0, 3], [1, 4], [2, 5]]` rồi `[[0, 1], [2, 3], [4, 5]]`", correct: true },
    ],
  },
  {
    domain: "Tensors & broadcasting",
    difficulty: "medium", type: "multiple_choice",
    stem: "`x = torch.ones(4, 3)`. Chọn các biểu thức trả về tensor dùng chung bộ nhớ với `x`, tức là sửa tại chỗ trên kết quả thì `x` cũng đổi.",
    options: [
      { content: "`x[[1, 2]]`" },
      { content: "`x[1:3]`", correct: true },
      { content: "`x.t()`", correct: true },
      { content: "`x[x > 0]`" },
      { content: "`x.view(-1)`", correct: true },
    ],
  },
  {
    domain: "Tensors & broadcasting",
    difficulty: "medium", type: "single_choice",
    stem: "`a` và `b` cùng có shape `(2, 3)`. Shape của `torch.cat([a, b], dim=0)` và `torch.stack([a, b], dim=0)` lần lượt là gì?",
    options: [
      { content: "`(2, 6)` và `(2, 2, 3)`" },
      { content: "`(4, 3)` và `(2, 2, 3)`", correct: true },
      { content: "`(2, 2, 3)` và `(4, 3)`" },
      { content: "`(4, 3)` và `(4, 3)`" },
    ],
  },
  {
    domain: "Tensors & broadcasting",
    difficulty: "hard", type: "single_choice",
    stem: "Dự đoán của mô hình đã trùng khớp với nhãn. Đoạn sau in ra gì?\n\n```python\nimport torch\npred = torch.tensor([[1.0], [2.0]])\ntarget = torch.tensor([1.0, 2.0])\nprint(((pred - target) ** 2).mean().item())\n```",
    options: [
      { content: "`1.0`" },
      { content: "Báo lỗi, vì hai shape `(2, 1)` và `(2,)` khác nhau" },
      { content: "`0.5`", correct: true },
      { content: "`0.0`" },
    ],
  },
  {
    domain: "Tensors & broadcasting",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\na = torch.zeros(1)\nb = a\na += 1\na = a + 1\nprint(a.item(), b.item())\n```",
    options: [
      { content: "`2.0 1.0`", correct: true },
      { content: "`1.0 1.0`" },
      { content: "`2.0 0.0`" },
      { content: "`2.0 2.0`" },
    ],
  },
  // Autograd
  {
    domain: "Autograd",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nx = torch.tensor(2.0, requires_grad=True)\ny = 3 * x ** 2\ny.backward()\nprint(x.grad.item())\n```",
    options: [
      { content: "`4.0`" },
      { content: "`6.0`" },
      { content: "`12.0`", correct: true },
      { content: "`36.0`" },
    ],
  },
  {
    domain: "Autograd",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nw = torch.ones(3, requires_grad=True)\nwith torch.no_grad():\n    y = (w * 2).sum()\nprint(w.requires_grad, y.requires_grad)\n```",
    options: [
      { content: "`False True`" },
      { content: "`True False`", correct: true },
      { content: "`False False`" },
      { content: "`True True`" },
    ],
  },
  {
    domain: "Autograd",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nx = torch.tensor(3.0, requires_grad=True)\ny = x * x\nz = y.detach() * x\nz.backward()\nprint(x.grad.item())\n```",
    options: [
      { content: "`27.0`" },
      { content: "`9.0`", correct: true },
      { content: "`6.0`" },
      { content: "`18.0`" },
    ],
  },
  {
    domain: "Autograd",
    difficulty: "medium", type: "multiple_choice",
    stem: "Sau khi chạy đoạn sau, những tensor nào có `.grad` khác `None`?\n\n```python\nx = torch.ones(3)\nw = torch.ones(3, requires_grad=True)\nb = torch.zeros(1, requires_grad=True)\nh = w * x\nloss = (h + b).sum()\nloss.backward()\n```",
    options: [
      { content: "`b`", correct: true },
      { content: "`h`" },
      { content: "`w`", correct: true },
      { content: "`x`" },
      { content: "`loss`" },
    ],
  },
  {
    domain: "Autograd",
    difficulty: "medium", type: "single_choice",
    stem: "Chạy đoạn sau thì điều gì xảy ra?\n\n```python\nimport torch\nw = torch.ones(3, requires_grad=True)\nloss = (w * 2) ** 2\nloss.backward()\nprint(w.grad)\n```",
    options: [
      { content: "In `tensor([24., 24., 24.])`" },
      { content: "In `tensor([8., 8., 8.])`" },
      { content: "Báo lỗi ở `backward()`, vì `loss` không phải một số duy nhất", correct: true },
      { content: "In `None`" },
    ],
  },
  {
    domain: "Autograd",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn sau tự viết một bước gradient descent. Nó in ra gì?\n\n```python\nimport torch\nw = torch.tensor(1.0, requires_grad=True)\n(w * 3).backward()\nwith torch.no_grad():\n    w = w - 0.1 * w.grad\nprint(round(w.item(), 2), w.requires_grad)\n```",
    options: [
      { content: "Báo lỗi, vì không được sửa `w` trong `no_grad()`" },
      { content: "`1.0 True`" },
      { content: "`0.7 True`" },
      { content: "`0.7 False`", correct: true },
    ],
  },
  {
    domain: "Autograd",
    difficulty: "hard", type: "single_choice",
    stem: "Bộ nhớ của tiến trình huấn luyện tăng dần theo số batch, dù kích thước batch không đổi. Nguyên nhân nằm ở đâu?\n\n```python\ntotal = 0\nfor x, y in loader:\n    optimizer.zero_grad()\n    loss = loss_fn(model(x), y)\n    loss.backward()\n    optimizer.step()\n    total += loss\nprint(total / len(loader))\n```",
    options: [
      { content: "`loader` giữ lại mọi batch đã đọc cho tới hết epoch" },
      { content: "`total` là tensor còn nối với đồ thị tính toán của mọi batch đã qua", correct: true },
      { content: "`backward()` giữ lại toàn bộ đồ thị cho tới khi vòng lặp kết thúc" },
      { content: "`zero_grad()` đứng đầu vòng lặp nên gradient của batch trước không được giải phóng" },
    ],
  },
  // nn.Module & layers
  {
    domain: "nn.Module & layers",
    difficulty: "easy", type: "single_choice",
    stem: "`nn.Linear(10, 5)` có bao nhiêu tham số học được?",
    options: [
      { content: "60" },
      { content: "50" },
      { content: "55", correct: true },
      { content: "15" },
    ],
  },
  {
    domain: "nn.Module & layers",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn sau in ra shape nào?\n\n```python\nimport torch\nfrom torch import nn\nconv = nn.Conv2d(3, 16, kernel_size=3, padding=1)\nprint(tuple(conv(torch.zeros(8, 3, 32, 32)).shape))\n```",
    options: [
      { content: "`(8, 16, 30, 30)`" },
      { content: "`(8, 3, 32, 32)`" },
      { content: "`(16, 3, 32, 32)`" },
      { content: "`(8, 16, 32, 32)`", correct: true },
    ],
  },
  {
    domain: "nn.Module & layers",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nfrom torch import nn\n\nclass Net(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.hidden = [nn.Linear(4, 4) for _ in range(3)]\n        self.head = nn.Linear(4, 2)\n\nprint(sum(p.numel() for p in Net().parameters()))\n```",
    options: [
      { content: "`60`" },
      { content: "`70`" },
      { content: "`10`", correct: true },
      { content: "`30`" },
    ],
  },
  {
    domain: "nn.Module & layers",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nx = torch.zeros(8, 16, 4, 4)\nprint(tuple(x.flatten().shape), tuple(x.flatten(1).shape))\n```",
    options: [
      { content: "`(8, 256) (8, 256)`" },
      { content: "`(8, 256) (2048,)`" },
      { content: "`(2048,) (128, 16)`" },
      { content: "`(2048,) (8, 256)`", correct: true },
    ],
  },
  {
    domain: "nn.Module & layers",
    difficulty: "medium", type: "multiple_choice",
    stem: "Chọn những thay đổi xảy ra khi gọi `model.eval()`.",
    options: [
      { content: "`optimizer.step()` không còn cập nhật được các tham số" },
      { content: "Các phép tính của mô hình không còn được ghi vào đồ thị gradient" },
      { content: "`nn.Dropout` cho dữ liệu đi qua nguyên vẹn", correct: true },
      { content: "`nn.BatchNorm2d` dùng trung bình và phương sai đã tích luỹ khi huấn luyện", correct: true },
      { content: "Tham số được chuyển sang kiểu `float16` để chạy nhanh hơn" },
    ],
  },
  {
    domain: "nn.Module & layers",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nfrom torch import nn\nlayer = nn.Linear(4, 4)\nnet = nn.Sequential(layer, nn.ReLU(), layer)\nprint(sum(p.numel() for p in net.parameters()))\n```",
    options: [
      { content: "`40`" },
      { content: "`16`" },
      { content: "`20`", correct: true },
      { content: "`32`" },
    ],
  },
  {
    domain: "nn.Module & layers",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nfrom torch import nn\n\nclass Scale(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.weight = nn.Parameter(torch.ones(2))\n        self.offset = torch.ones(2)\n        self.register_buffer('mean', torch.zeros(2))\n\nprint(list(Scale().state_dict()))\n```",
    options: [
      { content: "`['weight', 'mean']`", correct: true },
      { content: "`['weight', 'offset', 'mean']`" },
      { content: "`['weight', 'offset']`" },
      { content: "`['weight']`" },
    ],
  },
  // Training loop & optimizers
  {
    domain: "Training loop & optimizers",
    difficulty: "easy", type: "single_choice",
    stem: "Trong một bước huấn luyện thông thường, sau khi đã tính `loss`, ba lệnh sau được gọi theo thứ tự nào?",
    options: [
      { content: "`loss.backward()`, `optimizer.zero_grad()`, `optimizer.step()`" },
      { content: "`optimizer.zero_grad()`, `loss.backward()`, `optimizer.step()`", correct: true },
      { content: "`optimizer.zero_grad()`, `optimizer.step()`, `loss.backward()`" },
      { content: "`optimizer.step()`, `loss.backward()`, `optimizer.zero_grad()`" },
    ],
  },
  {
    domain: "Training loop & optimizers",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nw = torch.tensor(1.0, requires_grad=True)\nopt = torch.optim.SGD([w], lr=0.1)\nloss = 3 * w\nloss.backward()\nopt.step()\nprint(round(w.item(), 2))\n```",
    options: [
      { content: "`1.3`" },
      { content: "`0.9`" },
      { content: "`-2.0`" },
      { content: "`0.7`", correct: true },
    ],
  },
  {
    domain: "Training loop & optimizers",
    difficulty: "easy", type: "single_choice",
    stem: "Learning rate ban đầu là 1.0. `StepLR(optimizer, step_size=2, gamma=0.1)` được gọi `step()` một lần ở cuối mỗi epoch. Learning rate dùng trong bốn epoch đầu lần lượt là bao nhiêu?",
    options: [
      { content: "1.0, 1.0, 0.1, 0.1", correct: true },
      { content: "1.0, 0.1, 0.1, 0.01" },
      { content: "1.0, 0.1, 0.01, 0.001" },
      { content: "1.0, 1.0, 1.0, 0.1" },
    ],
  },
  {
    domain: "Training loop & optimizers",
    difficulty: "medium", type: "multiple_choice",
    stem: "`logits` có shape `(8, 10)` và kiểu `float32`: 8 mẫu, 10 lớp. Chọn các `target` mà `nn.CrossEntropyLoss()` nhận được.",
    options: [
      { content: "Shape `(8,)`, kiểu `int64`, giá trị từ 0 đến 9", correct: true },
      { content: "Shape `(8,)`, kiểu `float32`, giá trị từ 0 đến 9" },
      { content: "Shape `(8, 1)`, kiểu `int64`, giá trị từ 0 đến 9" },
      { content: "Shape `(8, 10)`, kiểu `float32`, mỗi hàng là một phân phối xác suất", correct: true },
    ],
  },
  {
    domain: "Training loop & optimizers",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau thay lớp cuối của một mô hình đã huấn luyện sẵn để phân loại 5 lớp, rồi chạy vòng lặp huấn luyện bình thường. Điều gì xảy ra?\n\n```python\nmodel = load_pretrained()          # lớp cuối là model.fc\noptimizer = torch.optim.SGD(model.parameters(), lr=0.01)\nmodel.fc = nn.Linear(512, 5)\n```",
    options: [
      { content: "Các lớp khác được cập nhật, còn `fc` mới giữ nguyên giá trị khởi tạo", correct: true },
      { content: "Chỉ `fc` mới được cập nhật, vì các lớp khác đã huấn luyện sẵn" },
      { content: "Báo lỗi ở `optimizer.step()`, vì tham số cũ của `fc` không còn trong mô hình" },
      { content: "Cả mạng được cập nhật, vì optimizer theo dõi `model`" },
    ],
  },
  {
    domain: "Training loop & optimizers",
    difficulty: "hard", type: "single_choice",
    stem: "Hai đoạn chỉ khác tham số `set_to_none`. Giá trị in ra lần lượt là gì?\n\n```python\nimport torch\nfor flag in (False, True):\n    w = torch.tensor(1.0, requires_grad=True)\n    opt = torch.optim.SGD([w], lr=0.1, weight_decay=0.5)\n    (w * 2).backward()\n    opt.zero_grad(set_to_none=flag)\n    opt.step()\n    print(round(w.item(), 2))\n```",
    options: [
      { content: "`1.0` và `1.0`" },
      { content: "`1.0` và `0.95`" },
      { content: "`0.95` và `0.95`" },
      { content: "`0.95` và `1.0`", correct: true },
    ],
  },
  {
    domain: "Training loop & optimizers",
    difficulty: "hard", type: "single_choice",
    stem: "Tập validation có 5 mẫu, batch size 4; `loss_fn` lấy trung bình trên batch. Batch đầu (4 mẫu) có loss 1.0, batch cuối (1 mẫu) có loss 6.0. Code cộng loss của các batch rồi chia cho số batch. Con số này so với loss trung bình trên mỗi mẫu thế nào?",
    options: [
      { content: "Code ra 1,4 còn trung bình trên mỗi mẫu là 2,0" },
      { content: "Bằng nhau, đều là 3,5" },
      { content: "Code ra 3,5 còn trung bình trên mỗi mẫu là 2,0", correct: true },
      { content: "Code ra 2,0 còn trung bình trên mỗi mẫu là 3,5" },
    ],
  },
  // Data loading
  {
    domain: "Data loading",
    difficulty: "easy", type: "single_choice",
    stem: "Dataset có 10 mẫu. `len(DataLoader(ds, batch_size=3))` và `len(DataLoader(ds, batch_size=3, drop_last=True))` lần lượt bằng bao nhiêu?",
    options: [
      { content: "4 và 3", correct: true },
      { content: "4 và 4" },
      { content: "3 và 3" },
      { content: "10 và 9" },
    ],
  },
  {
    domain: "Data loading",
    difficulty: "easy", type: "multiple_choice",
    stem: "Viết một lớp kế thừa `Dataset` kiểu truy cập theo chỉ số để dùng với `DataLoader(ds, batch_size=8, shuffle=True)`. Chọn các phương thức lớp đó cần có.",
    options: [
      { content: "`collate_fn`" },
      { content: "`__len__`", correct: true },
      { content: "`__iter__`" },
      { content: "`__getitem__`", correct: true },
      { content: "`forward`" },
    ],
  },
  {
    domain: "Data loading",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nfrom torch.utils.data import DataLoader\ndata = [(torch.zeros(3), i) for i in range(8)]\nx, y = next(iter(DataLoader(data, batch_size=4)))\nprint(tuple(x.shape), type(y).__name__, tuple(y.shape))\n```",
    options: [
      { content: "`(4, 3) Tensor (4,)`", correct: true },
      { content: "`(12,) Tensor (4,)`" },
      { content: "`(4, 3) Tensor (4, 1)`" },
      { content: "`(4, 3) list (4,)`" },
    ],
  },
  {
    domain: "Data loading",
    difficulty: "medium", type: "single_choice",
    stem: "Mỗi mẫu là một tensor một chiều, dài ngắn khác nhau. `DataLoader(ds, batch_size=4)` báo lỗi khi lấy batch đầu tiên. Cách sửa nào đúng, nếu vẫn muốn mỗi batch là một tensor?",
    options: [
      { content: "Thêm `num_workers=4` để mỗi mẫu được đọc riêng" },
      { content: "Truyền `collate_fn=torch.stack` để xếp chồng các mẫu" },
      { content: "Truyền `collate_fn=list` để gom các mẫu vào một batch" },
      { content: "Truyền `collate_fn` đệm các mẫu trong batch về cùng độ dài", correct: true },
    ],
  },
  {
    domain: "Data loading",
    difficulty: "hard", type: "single_choice",
    stem: "`Numbers` là một `IterableDataset` có `__iter__` như sau. Duyệt hết `DataLoader(Numbers(), batch_size=None, num_workers=2)` nhận được bao nhiêu số?\n\n```python\nclass Numbers(IterableDataset):\n    def __iter__(self):\n        yield from range(4)\n```",
    options: [
      { content: "8", correct: true },
      { content: "Báo lỗi, vì `IterableDataset` không dùng được nhiều worker" },
      { content: "4" },
      { content: "2" },
    ],
  },
  {
    domain: "Data loading",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn sau muốn tắt augmentation riêng cho tập validation. Nó in ra gì?\n\n```python\nimport torch\nfrom torch.utils.data import Dataset, random_split\n\nclass Photos(Dataset):\n    def __init__(self): self.augment = True\n    def __len__(self): return 10\n    def __getitem__(self, i): return i\n\ntrain, val = random_split(Photos(), [8, 2])\nval.dataset.augment = False\nprint(train.dataset.augment)\n```",
    options: [
      { content: "Báo lỗi, vì `train` là `Subset` nên không có `dataset`" },
      { content: "`False`", correct: true },
      { content: "`True`" },
      { content: "`None`" },
    ],
  },
  // Saving, devices & inference
  {
    domain: "Saving, devices & inference",
    difficulty: "easy", type: "single_choice",
    stem: "Trọng số được lưu bằng `torch.save(model.state_dict(), 'net.pt')`. Đoạn nào nạp lại đúng?",
    options: [
      { content: "`model = Net(); model.state_dict = torch.load('net.pt')`" },
      { content: "`model = torch.load('net.pt')`" },
      { content: "`model = Net('net.pt')`" },
      { content: "`model = Net(); model.load_state_dict(torch.load('net.pt'))`", correct: true },
    ],
  },
  {
    domain: "Saving, devices & inference",
    difficulty: "easy", type: "single_choice",
    stem: "Máy có GPU. Đoạn sau cho kết quả gì?\n\n```python\nmodel = nn.Linear(4, 2).to('cuda')\nx = torch.zeros(1, 4)\nout = model(x)\n```",
    options: [
      { content: "Chạy được, `out` nằm trên CPU" },
      { content: "Báo lỗi, vì `x` và tham số của mô hình nằm ở hai thiết bị khác nhau", correct: true },
      { content: "Chạy được, nhưng có cảnh báo về tốc độ chép dữ liệu" },
      { content: "Chạy được, `out` nằm trên GPU" },
    ],
  },
  {
    domain: "Saving, devices & inference",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau in ra gì?\n\n```python\nimport torch\nfrom torch import nn\nx = torch.zeros(2)\nlayer = nn.Linear(2, 2)\nx.to(torch.float64)\nlayer.to(torch.float64)\nprint(x.dtype, layer.weight.dtype)\n```",
    options: [
      { content: "`torch.float32 torch.float64`", correct: true },
      { content: "`torch.float64 torch.float32`" },
      { content: "`torch.float64 torch.float64`" },
      { content: "`torch.float32 torch.float32`" },
    ],
  },
  {
    domain: "Saving, devices & inference",
    difficulty: "medium", type: "multiple_choice",
    stem: "Huấn luyện bằng Adam kèm một learning rate scheduler và bị ngắt giữa chừng. Muốn chạy tiếp gần như chưa từng bị ngắt thì checkpoint cần có những gì?",
    options: [
      { content: "Gradient của batch cuối cùng" },
      { content: "`optimizer.state_dict()`", correct: true },
      { content: "Đồ thị tính toán của batch cuối cùng" },
      { content: "`model.state_dict()`", correct: true },
      { content: "`scheduler.state_dict()` và số epoch đã chạy", correct: true },
    ],
  },
  {
    domain: "Saving, devices & inference",
    difficulty: "hard", type: "multiple_choice",
    stem: "Mô hình mới giống mô hình cũ ở phần `backbone`, thêm một lớp `aux`, và lớp `head` có số đầu ra khác. `sd` là `state_dict` của mô hình cũ. Chọn các nhận định đúng.",
    options: [
      { content: "`load_state_dict(sd)` báo lỗi, vì `sd` thiếu trọng số của `aux`", correct: true },
      { content: "Sau khi nạp với `strict=False`, các khoá bị thiếu được gán toàn số 0" },
      { content: "Xoá các khoá của `head` khỏi `sd` rồi nạp với `strict=False` thì nạp được", correct: true },
      { content: "`load_state_dict(sd, strict=False)` nạp `backbone` và bỏ qua `head` khác kích thước" },
      { content: "Khi nạp thành công với `strict=False`, hàm trả về danh sách khoá bị thiếu và khoá thừa", correct: true },
    ],
  },
  {
    domain: "Saving, devices & inference",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn sau muốn giữ lại trọng số tốt nhất trước khi huấn luyện tiếp. Nó in ra gì?\n\n```python\nimport torch\nfrom torch import nn\nmodel = nn.Linear(1, 1, bias=False)\nnn.init.constant_(model.weight, 5.0)\nbest = model.state_dict()\nopt = torch.optim.SGD(model.parameters(), lr=1.0)\nmodel(torch.ones(1)).backward()\nopt.step()\nprint(best['weight'].item())\n```",
    options: [
      { content: "`5.0`" },
      { content: "`1.0`" },
      { content: "`4.0`", correct: true },
      { content: "`6.0`" },
    ],
  },
];
