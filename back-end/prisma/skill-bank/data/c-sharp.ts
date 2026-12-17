import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 8 câu multiple_choice; 6–7 câu/domain. C# 12 trở lên, bật nullable và implicit usings.
export const C_SHARP: SkillSeedQuestion[] = [
  // Types & null safety
  {
    domain: "Types & null safety",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nvar a = new Point { X = 1 };\nvar b = a;\nb.X = 5;\nConsole.WriteLine($\"{a.X} {b.X}\");\n\nstruct Point { public int X; }\n```",
    options: [
      { content: "`1 5`", correct: true },
      { content: "`5 5`" },
      { content: "Lỗi biên dịch, vì `Point` không khai báo constructor" },
      { content: "`1 1`" },
    ],
  },
  {
    domain: "Types & null safety",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nint? stock = null;\nint total = (stock ?? 10) + 5;\nConsole.WriteLine($\"{total} {stock.HasValue} {stock.GetValueOrDefault()}\");\n```",
    options: [
      { content: "Ném `InvalidOperationException`, vì `stock` không có giá trị" },
      { content: "`15 True 10`" },
      { content: "`15 False 10`" },
      { content: "`15 False 0`", correct: true },
    ],
  },
  {
    domain: "Types & null safety",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các kiểu là kiểu giá trị (value type).",
    options: [
      { content: "`(int, string)`", correct: true },
      { content: "`DayOfWeek` (một `enum`)", correct: true },
      { content: "`int[]`" },
      { content: "`string`" },
      { content: "`DateTime`", correct: true },
    ],
  },
  {
    domain: "Types & null safety",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau biên dịch với thiết lập mặc định của dự án. Kết quả in ra là gì?\n\n```csharp\ndouble avg = 7 / 2;\nint big = int.MaxValue;\nbig++;\nConsole.WriteLine($\"{avg} {big < 0}\");\n```",
    options: [
      { content: "`3.5 False`" },
      { content: "Ném `OverflowException` ở dòng `big++`" },
      { content: "`3 True`", correct: true },
      { content: "`3.5 True`" },
    ],
  },
  {
    domain: "Types & null safety",
    difficulty: "medium", type: "single_choice",
    stem: "Dự án bật `<Nullable>enable</Nullable>`, các thiết lập khác giữ mặc định. Điều gì xảy ra với đoạn sau?\n\n```csharp\nstring? FindName(int id) => id == 1 ? \"An\" : null;\n\nstring? name = FindName(2);\nConsole.WriteLine(name.Length);\n```",
    options: [
      { content: "Biên dịch không có cảnh báo nào, khi chạy ném `NullReferenceException`" },
      { content: "Biên dịch được kèm cảnh báo, khi chạy ném `NullReferenceException`", correct: true },
      { content: "Biên dịch được, chạy in ra `0`" },
      { content: "Không biên dịch được, vì `name` có thể là `null`" },
    ],
  },
  {
    domain: "Types & null safety",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nobject a = 5;\nobject b = 5;\nobject c = 5L;\nConsole.WriteLine($\"{a == b} {a.Equals(b)} {a.Equals(c)}\");\n```",
    options: [
      { content: "`False True False`", correct: true },
      { content: "`True True False`" },
      { content: "`True True True`" },
      { content: "`False True True`" },
    ],
  },
  {
    domain: "Types & null safety",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nvar h = new Holder();\nh.Counter.Increase();\nh.Counter.Increase();\nConsole.WriteLine(h.Counter.Value);\n\nstruct Counter\n{\n    public int Value;\n    public void Increase() => Value++;\n}\n\nclass Holder\n{\n    public readonly Counter Counter = new();\n}\n```",
    options: [
      { content: "Lỗi biên dịch, vì `Increase` sửa một trường `readonly`" },
      { content: "`1`" },
      { content: "`0`", correct: true },
      { content: "`2`" },
    ],
  },
  // Methods & delegates
  {
    domain: "Methods & delegates",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nvoid Update(List<int> items)\n{\n    items.Add(3);\n    items = new List<int>();\n}\n\nvar data = new List<int> { 1, 2 };\nUpdate(data);\nConsole.WriteLine(data.Count);\n```",
    options: [
      { content: "`3`", correct: true },
      { content: "`0`" },
      { content: "Lỗi biên dịch, vì không được gán lại tham số" },
      { content: "`2`" },
    ],
  },
  {
    domain: "Methods & delegates",
    difficulty: "easy", type: "multiple_choice",
    stem: "Cho phương thức sau:\n\n```csharp\nvoid Send(string to, string subject = \"\", bool urgent = false) { }\n```\n\nChọn các lời gọi biên dịch được.",
    options: [
      { content: "`Send(\"an@x.vn\");`", correct: true },
      { content: "`Send(subject: \"Chào\");`" },
      { content: "`Send(\"an@x.vn\", true);`" },
      { content: "`Send(\"an@x.vn\", urgent: true);`", correct: true },
      { content: "`Send(subject: \"Chào\", to: \"an@x.vn\");`", correct: true },
    ],
  },
  {
    domain: "Methods & delegates",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nvar actions = new List<Action>();\n\nfor (int i = 0; i < 3; i++)\n    actions.Add(() => Console.Write(i));\n\nforeach (int n in new[] { 0, 1, 2 })\n    actions.Add(() => Console.Write(n));\n\nforeach (var action in actions)\n    action();\n```",
    options: [
      { content: "`222012`" },
      { content: "`012012`" },
      { content: "`333012`", correct: true },
      { content: "`333222`" },
    ],
  },
  {
    domain: "Methods & delegates",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nFunc<int> f = () => 1;\nf += () => 2;\nf += () => 3;\nConsole.WriteLine(f());\n```",
    options: [
      { content: "Lỗi biên dịch, vì delegate có giá trị trả về không ghép được bằng `+=`" },
      { content: "`1`" },
      { content: "`3`", correct: true },
      { content: "`6`" },
    ],
  },
  {
    domain: "Methods & delegates",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nReport r = new SalesReport();\nr.Print();\n\nclass Report\n{\n    public virtual void Print(int copies = 1) => Console.WriteLine($\"Report {copies}\");\n}\n\nclass SalesReport : Report\n{\n    public override void Print(int copies = 2) => Console.WriteLine($\"Sales {copies}\");\n}\n```",
    options: [
      { content: "`Sales 1`", correct: true },
      { content: "`Report 1`" },
      { content: "`Sales 2`" },
      { content: "Lỗi biên dịch, vì hai giá trị mặc định khác nhau" },
    ],
  },
  {
    domain: "Methods & delegates",
    difficulty: "hard", type: "multiple_choice",
    stem: "`p.Changed` là một `event EventHandler` chưa có ai đăng ký, `OnChanged` là phương thức của đối tượng hiện tại. Code dưới đây nằm ngoài lớp khai báo event. Đoạn nào biên dịch được và chắc chắn để event trở lại trạng thái không còn ai đăng ký?",
    options: [
      { content: "`p.Changed += OnChanged; p.Changed -= OnChanged;`", correct: true },
      { content: "`EventHandler h = (s, e) => Log(); p.Changed += h; p.Changed -= h;`", correct: true },
      { content: "`p.Changed += (s, e) => Log(); p.Changed -= (s, e) => Log();`" },
      { content: "`p.Changed += OnChanged; p.Changed -= new EventHandler(OnChanged);`", correct: true },
      { content: "`p.Changed += OnChanged; p.Changed = null;`" },
    ],
  },
  // Classes, records & interfaces
  {
    domain: "Classes, records & interfaces",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nvar a = new UserRecord(\"An\", 20);\nvar b = new UserRecord(\"An\", 20);\nvar c = new UserClass { Name = \"An\", Age = 20 };\nvar d = new UserClass { Name = \"An\", Age = 20 };\nConsole.WriteLine($\"{a == b} {c == d}\");\n\nrecord UserRecord(string Name, int Age);\n\nclass UserClass\n{\n    public string Name { get; set; } = \"\";\n    public int Age { get; set; }\n}\n```",
    options: [
      { content: "`False False`" },
      { content: "`False True`" },
      { content: "`True True`" },
      { content: "`True False`", correct: true },
    ],
  },
  {
    domain: "Classes, records & interfaces",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nvar dog = new Dog();\n\nclass Animal\n{\n    public Animal() => Console.Write(\"Animal \");\n}\n\nclass Dog : Animal\n{\n    public Dog() => Console.Write(\"Dog \");\n}\n```",
    options: [
      { content: "`Dog Animal`" },
      { content: "`Dog`" },
      { content: "`Animal Dog`", correct: true },
      { content: "Lỗi biên dịch, vì `Dog` không gọi `base()`" },
    ],
  },
  {
    domain: "Classes, records & interfaces",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nAnimal a = new Dog();\nConsole.WriteLine($\"{a.Name()} {a.Sound()}\");\n\nclass Animal\n{\n    public string Name() => \"animal\";\n    public virtual string Sound() => \"im\";\n}\n\nclass Dog : Animal\n{\n    public new string Name() => \"dog\";\n    public override string Sound() => \"gau\";\n}\n```",
    options: [
      { content: "`animal im`" },
      { content: "`dog gau`" },
      { content: "`dog im`" },
      { content: "`animal gau`", correct: true },
    ],
  },
  {
    domain: "Classes, records & interfaces",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nvar a = new Order(\"A1\", new List<string> { \"bút\" });\nvar b = a with { Code = \"B2\" };\nb.Items.Add(\"vở\");\nConsole.WriteLine($\"{a.Code} {a.Items.Count}\");\n\nrecord Order(string Code, List<string> Items);\n```",
    options: [
      { content: "`A1 2`", correct: true },
      { content: "`B2 2`" },
      { content: "`A1 1`" },
      { content: "Lỗi biên dịch, vì record là bất biến nên không gọi `Add` được" },
    ],
  },
  {
    domain: "Classes, records & interfaces",
    difficulty: "medium", type: "multiple_choice",
    stem: "Cho lớp sau và biến `u` là một `User` đã tạo xong:\n\n```csharp\nclass User\n{\n    public required string Email { get; init; }\n    public string Name { get; set; } = \"\";\n    public int Age { get; private set; }\n}\n```\n\nChọn các câu lệnh biên dịch được khi viết ở ngoài lớp `User`.",
    options: [
      { content: "`u.Email = \"binh@x.vn\";`" },
      { content: "`var v = new User { Email = \"an@x.vn\" };`", correct: true },
      { content: "`var v = new User { Name = \"An\" };`" },
      { content: "`u.Age++;`" },
      { content: "`u.Name = \"Bình\";`", correct: true },
    ],
  },
  {
    domain: "Classes, records & interfaces",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nvar c = new Child();\n\nclass Parent\n{\n    public Parent() => Show();\n    protected virtual void Show() => Console.WriteLine(\"parent\");\n}\n\nclass Child : Parent\n{\n    int a = 5;\n    int b;\n\n    public Child() { b = 7; }\n\n    protected override void Show() => Console.WriteLine($\"{a} {b}\");\n}\n```",
    options: [
      { content: "`0 0`" },
      { content: "`5 7`" },
      { content: "`parent`" },
      { content: "`5 0`", correct: true },
    ],
  },
  {
    domain: "Classes, records & interfaces",
    difficulty: "hard", type: "single_choice",
    stem: "Điều gì xảy ra với chương trình sau?\n\n```csharp\nvar logger = new ConsoleLogger();\nlogger.Log(\"start\");\n\ninterface ILogger\n{\n    void Write(string text);\n    void Log(string text) => Write($\"[{text}]\");\n}\n\nclass ConsoleLogger : ILogger\n{\n    public void Write(string text) => Console.WriteLine(text);\n}\n```",
    options: [
      { content: "Lỗi biên dịch, vì `ConsoleLogger` chưa cài đặt `Log`" },
      { content: "In ra `[start]`" },
      { content: "Lỗi biên dịch, vì `Log` chỉ gọi được qua biến kiểu `ILogger`", correct: true },
      { content: "Lỗi biên dịch, vì interface không được chứa thân phương thức" },
    ],
  },
  // Collections & LINQ
  {
    domain: "Collections & LINQ",
    difficulty: "easy", type: "single_choice",
    stem: "`stock` là `Dictionary<string, int>` chỉ có khoá `\"bút\"`. Câu lệnh `int n = stock[\"vở\"];` cho kết quả gì?",
    options: [
      { content: "Lỗi biên dịch, vì giá trị có thể là `null`" },
      { content: "Ném `KeyNotFoundException`", correct: true },
      { content: "`n` bằng `0` và từ điển có thêm khoá `\"vở\"`" },
      { content: "`n` bằng `0`" },
    ],
  },
  {
    domain: "Collections & LINQ",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nint[] xs = { 5, 2, 8, 1 };\nvar first = xs.Where(x => x > 1).OrderBy(x => x).Select(x => x * 10).First();\nConsole.WriteLine($\"{first} {xs[0]}\");\n```",
    options: [
      { content: "`20 1`" },
      { content: "`20 5`", correct: true },
      { content: "`50 5`" },
      { content: "`10 5`" },
    ],
  },
  {
    domain: "Collections & LINQ",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nvar xs = new List<int> { 1, 2, 3 };\nvar big = xs.Where(x => x > 1);\nvar saved = big.ToList();\nxs.Add(4);\nConsole.WriteLine($\"{big.Count()} {saved.Count}\");\n```",
    options: [
      { content: "`3 3`" },
      { content: "`3 2`", correct: true },
      { content: "`2 3`" },
      { content: "`2 2`" },
    ],
  },
  {
    domain: "Collections & LINQ",
    difficulty: "medium", type: "multiple_choice",
    stem: "`xs` là `List<int>` chứa `2, 4, 5, 6`. Chọn các đoạn chạy xong thì `xs` chỉ còn `5`.",
    options: [
      { content: "`xs.Where(x => x % 2 != 0).ToList();`" },
      { content: "`for (int i = xs.Count - 1; i >= 0; i--) if (xs[i] % 2 == 0) xs.RemoveAt(i);`", correct: true },
      { content: "`xs.RemoveAll(x => x % 2 == 0);`", correct: true },
      { content: "`foreach (var x in xs) if (x % 2 == 0) xs.Remove(x);`" },
      { content: "`for (int i = 0; i < xs.Count; i++) if (xs[i] % 2 == 0) xs.RemoveAt(i);`" },
    ],
  },
  {
    domain: "Collections & LINQ",
    difficulty: "medium", type: "multiple_choice",
    stem: "Cho `int[] xs = { 3, 7, 7 };`. Chọn các biểu thức ném ngoại lệ khi chạy.",
    options: [
      { content: "`xs.FirstOrDefault(x => x > 10)`" },
      { content: "`xs.Where(x => x > 10).Sum()`" },
      { content: "`xs.Single(x => x == 7)`", correct: true },
      { content: "`xs.SingleOrDefault(x => x == 7)`", correct: true },
      { content: "`xs.First(x => x > 10)`", correct: true },
    ],
  },
  {
    domain: "Collections & LINQ",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nIEnumerable<int> Numbers(int count)\n{\n    if (count < 0) throw new ArgumentException(\"count\");\n    for (int i = 0; i < count; i++) yield return i;\n}\n\ntry\n{\n    var numbers = Numbers(-1);\n    Console.Write(\"A \");\n    foreach (var n in numbers) Console.Write(\"B \");\n    Console.Write(\"C \");\n}\ncatch (ArgumentException)\n{\n    Console.Write(\"D \");\n}\n```",
    options: [
      { content: "`D`" },
      { content: "`A B D`" },
      { content: "`A C`" },
      { content: "`A D`", correct: true },
    ],
  },
  {
    domain: "Collections & LINQ",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nvar p = new Item { Id = 1 };\nvar set = new HashSet<Item> { p };\np.Id = 2;\nConsole.WriteLine($\"{set.Contains(p)} {set.Count}\");\n\nrecord Item\n{\n    public int Id { get; set; }\n}\n```",
    options: [
      { content: "Ném `InvalidOperationException`, vì phần tử bị sửa khi đang nằm trong tập" },
      { content: "`False 1`", correct: true },
      { content: "`True 1`" },
      { content: "`False 0`" },
    ],
  },
  // Exceptions & resource management
  {
    domain: "Exceptions & resource management",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nint Run()\n{\n    try\n    {\n        Console.Write(\"try \");\n        return 1;\n    }\n    finally\n    {\n        Console.Write(\"finally \");\n    }\n}\n\nConsole.Write(Run());\n```",
    options: [
      { content: "`try finally 1`", correct: true },
      { content: "`try 1 finally`" },
      { content: "`finally try 1`" },
      { content: "`try 1`" },
    ],
  },
  {
    domain: "Exceptions & resource management",
    difficulty: "easy", type: "single_choice",
    stem: "Trong một phương thức có dòng `using var reader = new StreamReader(path);`. File được đóng khi nào?",
    options: [
      { content: "Ngay sau lần đọc cuối cùng của `reader`" },
      { content: "Khi bộ gom rác thu hồi đối tượng `reader`, thời điểm không xác định trước" },
      { content: "Khi ra khỏi khối chứa khai báo, trừ lúc có ngoại lệ" },
      { content: "Khi ra khỏi khối chứa khai báo, kể cả lúc có ngoại lệ", correct: true },
    ],
  },
  {
    domain: "Exceptions & resource management",
    difficulty: "medium", type: "single_choice",
    stem: "Trong khối `catch (Exception ex)`, cần ghi log rồi chuyển đúng ngoại lệ ban đầu cho nơi gọi, giữ nguyên stack trace từ chỗ phát sinh lỗi. Sau dòng ghi log nên viết gì?",
    options: [
      { content: "`throw ex;`" },
      { content: "`throw;`", correct: true },
      { content: "`throw new Exception(ex.Message);`" },
      { content: "`return;`" },
    ],
  },
  {
    domain: "Exceptions & resource management",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\n{\n    using var a = new Resource(\"A\");\n    using var b = new Resource(\"B\");\n    Console.Write(\"dùng \");\n}\nConsole.Write(\"xong\");\n\nclass Resource(string name) : IDisposable\n{\n    public void Dispose() => Console.Write($\"đóng {name} \");\n}\n```",
    options: [
      { content: "`dùng đóng B đóng A xong`", correct: true },
      { content: "`dùng đóng A đóng B xong`" },
      { content: "`đóng A đóng B dùng xong`" },
      { content: "`dùng xong đóng B đóng A`" },
    ],
  },
  {
    domain: "Exceptions & resource management",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nbool Check()\n{\n    Console.Write(\"lọc \");\n    return true;\n}\n\ntry\n{\n    try { throw new InvalidOperationException(); }\n    finally { Console.Write(\"finally \"); }\n}\ncatch (InvalidOperationException) when (Check())\n{\n    Console.Write(\"catch\");\n}\n```",
    options: [
      { content: "`lọc finally catch`", correct: true },
      { content: "`finally lọc catch`" },
      { content: "`finally catch lọc`" },
      { content: "`lọc catch finally`" },
    ],
  },
  {
    domain: "Exceptions & resource management",
    difficulty: "hard", type: "multiple_choice",
    stem: "Các đối tượng dưới đây đều cài đặt `IDisposable` và không có finalizer. Chọn các trường hợp `Dispose` của đối tượng được gọi mà không phải tự viết lời gọi.",
    options: [
      { content: "`r` trong `using var r = new Resource();`, khi constructor ném ngoại lệ" },
      { content: "Một đối tượng không còn ai tham chiếu, khi bộ gom rác thu hồi nó" },
      { content: "Enumerator của một vòng `foreach`, khi vòng lặp thoát bằng `break`", correct: true },
      { content: "`r` trong khối `using (r)`, khi phương thức `return` sớm từ giữa khối", correct: true },
      { content: "Đối tượng trong biến cục bộ không dùng `using`, khi phương thức kết thúc" },
    ],
  },
  // Async & concurrency
  {
    domain: "Async & concurrency",
    difficulty: "easy", type: "single_choice",
    stem: "Điều gì xảy ra với đoạn sau?\n\n```csharp\nasync Task<int> GetPriceAsync()\n{\n    await Task.Delay(100);\n    return 50;\n}\n\nvar price = GetPriceAsync();\nConsole.WriteLine(price + 1);\n```",
    options: [
      { content: "In ra `1`, vì kết quả chưa có" },
      { content: "In ra `51`" },
      { content: "Ném ngoại lệ khi chạy, vì tác vụ chưa hoàn thành" },
      { content: "Lỗi biên dịch, vì `price` có kiểu `Task<int>`", correct: true },
    ],
  },
  {
    domain: "Async & concurrency",
    difficulty: "easy", type: "single_choice",
    stem: "Ba phương thức bất đồng bộ lần lượt chờ 1, 2 và 3 giây bằng `Task.Delay`. Câu lệnh sau mất khoảng bao lâu?\n\n```csharp\nawait Task.WhenAll(LoadAAsync(), LoadBAsync(), LoadCAsync());\n```",
    options: [
      { content: "6 giây" },
      { content: "1 giây" },
      { content: "2 giây" },
      { content: "3 giây", correct: true },
    ],
  },
  {
    domain: "Async & concurrency",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nasync Task WorkAsync()\n{\n    Console.Write(\"1 \");\n    await Task.Delay(50);\n    Console.Write(\"2 \");\n}\n\nvar task = WorkAsync();\nConsole.Write(\"3 \");\nawait task;\nConsole.Write(\"4\");\n```",
    options: [
      { content: "`3 1 2 4`" },
      { content: "`1 3 2 4`", correct: true },
      { content: "`3 4 1 2`" },
      { content: "`1 2 3 4`" },
    ],
  },
  {
    domain: "Async & concurrency",
    difficulty: "medium", type: "single_choice",
    stem: "Điều gì xảy ra khi chạy đoạn sau trong ứng dụng console?\n\n```csharp\nasync void Save()\n{\n    await Task.Delay(10);\n    throw new InvalidOperationException();\n}\n\ntry\n{\n    Save();\n    await Task.Delay(1000);\n}\ncatch (InvalidOperationException)\n{\n    Console.WriteLine(\"đã bắt\");\n}\n```",
    options: [
      { content: "Lỗi biên dịch, vì phương thức `async` không được trả về `void`" },
      { content: "In ra `đã bắt`" },
      { content: "Khối `catch` không bắt được, ứng dụng dừng vì ngoại lệ chưa xử lý", correct: true },
      { content: "Ngoại lệ bị bỏ qua, ứng dụng kết thúc bình thường và không in gì" },
    ],
  },
  {
    domain: "Async & concurrency",
    difficulty: "hard", type: "multiple_choice",
    stem: "`Parallel.For(0, 100_000, i => { ... })` chạy một trong các thân lặp sau. `count` là trường `int` bắt đầu từ 0, `gate` là trường `object` dùng chung. Chọn các thân lặp luôn cho `count` bằng 100.000.",
    options: [
      { content: "`count++;`" },
      { content: "`count++;` với `count` khai báo thêm `volatile`" },
      { content: "`Interlocked.Increment(ref count);`", correct: true },
      { content: "`lock (gate) { count++; }`", correct: true },
      { content: "`lock (new object()) { count++; }`" },
    ],
  },
  {
    domain: "Async & concurrency",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```csharp\nasync Task FailA()\n{\n    await Task.Delay(10);\n    throw new InvalidOperationException();\n}\n\nasync Task FailB()\n{\n    await Task.Delay(500);\n    throw new ArgumentException();\n}\n\nvar all = Task.WhenAll(FailA(), FailB());\ntry\n{\n    await all;\n}\ncatch (Exception ex)\n{\n    Console.WriteLine($\"{ex.GetType().Name} {all.Exception!.InnerExceptions.Count}\");\n}\n```",
    options: [
      { content: "`InvalidOperationException 2`", correct: true },
      { content: "`AggregateException 2`" },
      { content: "`InvalidOperationException 1`" },
      { content: "`ArgumentException 1`" },
    ],
  },
  {
    domain: "Async & concurrency",
    difficulty: "hard", type: "single_choice",
    stem: "Ứng dụng WPF có đoạn sau. Người dùng nhấn nút thì điều gì xảy ra?\n\n```csharp\nasync Task<string> LoadAsync()\n{\n    await Task.Delay(1000);\n    return \"xong\";\n}\n\nvoid Button_Click(object sender, RoutedEventArgs e)\n{\n    label.Content = LoadAsync().Result;\n}\n```",
    options: [
      { content: "Giao diện vẫn phản hồi, khoảng 1 giây sau hiện `xong`" },
      { content: "Ném `InvalidOperationException`, vì `.Result` được đọc khi tác vụ chưa hoàn thành" },
      { content: "Giao diện đứng khoảng 1 giây rồi hiện `xong`" },
      { content: "Giao diện treo mãi, vì phần sau `await` chờ luồng UI đang bị `.Result` giữ", correct: true },
    ],
  },
];
