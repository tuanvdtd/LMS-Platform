import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 8 câu multiple_choice; 6–7 câu/domain. Theo C++17 nếu đề không ghi khác.
// Đáp án có code đã biên dịch và chạy bằng g++ 10 -std=c++17; phần undefined behavior đối chiếu cppreference và C++ Core Guidelines.
export const C_PLUS_PLUS: SkillSeedQuestion[] = [
  // Types & references
  {
    domain: "Types & references",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nint main() {\n    double avg = (3 + 4) / 2;\n    std::cout << avg;\n}\n```",
    options: [
      { content: "4" },
      { content: "3", correct: true },
      { content: "3.5" },
      { content: "Lỗi biên dịch vì gán `int` cho `double`" },
    ],
  },
  {
    domain: "Types & references",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nint main() {\n    int a = 1, b = 2;\n    int& r = a;\n    r = b;\n    b = 5;\n    std::cout << a << \" \" << r;\n}\n```",
    options: [
      { content: "1 5" },
      { content: "1 2" },
      { content: "5 5" },
      { content: "2 2", correct: true },
    ],
  },
  {
    domain: "Types & references",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nint main() {\n    std::vector<int> v{1, 2, 3};\n    for (auto x : v) x *= 2;\n    for (auto& x : v) x += 1;\n    for (int x : v) std::cout << x << \" \";\n}\n```",
    options: [
      { content: "1 2 3" },
      { content: "3 5 7" },
      { content: "2 3 4", correct: true },
      { content: "2 4 6" },
    ],
  },
  {
    domain: "Types & references",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nint main() {\n    std::vector<int> v{1, 2, 3};\n    int i = -1;\n    if (i < v.size())\n        std::cout << \"nho hon\";\n    else\n        std::cout << \"khong nho hon\";\n}\n```",
    options: [
      { content: "Hành vi không xác định, vì so sánh số âm với một kiểu không dấu" },
      { content: "khong nho hon", correct: true },
      { content: "Lỗi biên dịch vì so sánh hai kiểu khác nhau" },
      { content: "nho hon" },
    ],
  },
  {
    domain: "Types & references",
    difficulty: "medium", type: "multiple_choice",
    stem: "Cho các khai báo:\n\n```cpp\nint a = 1, b = 2;\nconst int* p = &a;\nint* const q = &a;\n```\n\nChọn các câu lệnh **không** biên dịch được (xét riêng từng câu, đặt ngay sau đoạn trên).",
    options: [
      { content: "`*p = 5;`", correct: true },
      { content: "`int* r = p;`", correct: true },
      { content: "`*q = 5;`" },
      { content: "`p = &b;`" },
      { content: "`q = &b;`", correct: true },
    ],
  },
  {
    domain: "Types & references",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nint main() {\n    std::vector<int> a(3, 1);\n    std::vector<int> b{3, 1};\n    std::vector<std::string> c{3, \"a\"};\n    std::cout << a.size() << \" \" << b.size() << \" \" << c.size();\n}\n```",
    options: [
      { content: "Lỗi biên dịch ở dòng khai báo `c`" },
      { content: "3 3 3" },
      { content: "3 2 3", correct: true },
      { content: "3 2 2" },
    ],
  },
  {
    domain: "Types & references",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì (`int` 32 bit)?\n\n```cpp\nint main() {\n    std::uint8_t a = 200, b = 100, m = 0x0F;\n    std::cout << a + b << \" \" << (~m == 0xF0);\n}\n```",
    options: [
      { content: "300 1" },
      { content: "44 0" },
      { content: "44 1" },
      { content: "300 0", correct: true },
    ],
  },
  // Memory & undefined behavior
  {
    domain: "Memory & undefined behavior",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nint main() {\n    int a[] = {10, 20, 30, 40};\n    int* p = a + 1;\n    std::cout << *p + 1 << \" \" << *(p + 1);\n}\n```",
    options: [
      { content: "21 30", correct: true },
      { content: "30 30" },
      { content: "11 20" },
      { content: "21 21" },
    ],
  },
  {
    domain: "Memory & undefined behavior",
    difficulty: "easy", type: "single_choice",
    stem: "Xét hàm sau và lời gọi `int* p = make(); std::cout << *p;`. Nhận định nào đúng?\n\n```cpp\nint* make() {\n    int x = 5;\n    return &x;\n}\n```",
    options: [
      { content: "Hành vi không xác định, vì `x` đã bị huỷ khi hàm `make` kết thúc", correct: true },
      { content: "In ra 5, vì con trỏ giữ cho `x` tồn tại đến khi `p` hết phạm vi" },
      { content: "In ra 5, nhưng rò rỉ bộ nhớ nếu không gọi `delete p`" },
      { content: "In ra 0, vì vùng nhớ của `x` được xoá về 0 khi hàm kết thúc" },
    ],
  },
  {
    domain: "Memory & undefined behavior",
    difficulty: "medium", type: "multiple_choice",
    stem: "`std::vector<int> v` đang có size 4 và capacity 10; `it` là iterator trỏ tới `v[2]`. Chọn các thao tác làm `it` mất hiệu lực (xét riêng từng thao tác).",
    options: [
      { content: "`v.pop_back();`" },
      { content: "`v.erase(v.begin());`", correct: true },
      { content: "`v.reserve(100);`", correct: true },
      { content: "`v.insert(v.begin(), 7);`", correct: true },
      { content: "`v.emplace_back(v.front() + 7);`" },
    ],
  },
  {
    domain: "Memory & undefined behavior",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau chạy trên hệ 64 bit, `int` 4 byte. Nó in ra gì?\n\n```cpp\nvoid f(int a[10]) {\n    std::cout << sizeof(a) / sizeof(a[0]);\n}\nint main() {\n    int x[10] = {};\n    f(x);\n}\n```",
    options: [
      { content: "1" },
      { content: "40" },
      { content: "2", correct: true },
      { content: "10" },
    ],
  },
  {
    domain: "Memory & undefined behavior",
    difficulty: "medium", type: "single_choice",
    stem: "Nhận định nào đúng về đoạn code sau?\n\n```cpp\nstd::string first = \"hello\";\nstd::string_view v = first + \" world\";\nstd::cout << v;\n```",
    options: [
      { content: "Hành vi không xác định, vì chuỗi vừa nối đã bị huỷ ở cuối câu lệnh khai báo `v`", correct: true },
      { content: "In ra `hello world`, vì gán vào `v` kéo dài thời gian sống của chuỗi vừa nối" },
      { content: "In ra `hello world`, vì `v` giữ một bản sao của chuỗi vừa nối" },
      { content: "Không biên dịch được, vì `std::string` không chuyển ngầm được sang `std::string_view`" },
    ],
  },
  {
    domain: "Memory & undefined behavior",
    difficulty: "hard", type: "multiple_choice",
    stem: "Chọn các đoạn có hành vi không xác định (undefined behavior). Xét riêng từng đoạn.",
    options: [
      { content: "`int* p = nullptr; delete p;`" },
      { content: "`int x = INT_MAX; x = x + 1;`", correct: true },
      { content: "`unsigned x = 0; x = x - 1;`" },
      { content: "`int a[3] = {}; int* p = a + 4;` (không đọc `*p`)", correct: true },
      { content: "`int a[3] = {}; int* p = a + 3;` (không đọc `*p`)" },
    ],
  },
  {
    domain: "Memory & undefined behavior",
    difficulty: "hard", type: "single_choice",
    stem: "Biên dịch theo chuẩn C++20. Nhận định nào đúng về vòng lặp trong `main`?\n\n```cpp\nstruct User {\n    std::string name_ = \"Nguyen Van A, lop CNTT K66\";\n    const std::string& name() const { return name_; }\n};\nUser load() { return User{}; }\n\nint main() {\n    for (char c : load().name()) std::cout << c;\n}\n```",
    options: [
      { content: "Hành vi không xác định, vì đối tượng `User` tạm bị huỷ trước khi vòng lặp bắt đầu chạy", correct: true },
      { content: "In đủ tên, vì vòng `for` giữ một tham chiếu nên kéo dài thời gian sống của đối tượng `User`" },
      { content: "Không biên dịch được, vì không gọi được hàm thành viên trả về tham chiếu trên đối tượng tạm" },
      { content: "In đủ tên, vì `name()` là hàm `const` nên chuỗi trả về được sao chép trước khi lặp" },
    ],
  },
  // Classes & polymorphism
  {
    domain: "Classes & polymorphism",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nstruct A { void f() { std::cout << \"A\"; } };\nstruct B : A { void f() { std::cout << \"B\"; } };\n\nint main() {\n    B b;\n    A& r = b;\n    r.f();\n    b.f();\n}\n```",
    options: [
      { content: "BB" },
      { content: "Lỗi biên dịch vì `B::f` trùng tên với `A::f`" },
      { content: "AB", correct: true },
      { content: "AA" },
    ],
  },
  {
    domain: "Classes & polymorphism",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nstruct A {\n    A() { std::cout << \"A \"; }\n    ~A() { std::cout << \"~A \"; }\n};\nstruct B : A {\n    B() { std::cout << \"B \"; }\n    ~B() { std::cout << \"~B \"; }\n};\nint main() { B b; }\n```",
    options: [
      { content: "B ~B" },
      { content: "B A ~A ~B" },
      { content: "A B ~A ~B" },
      { content: "A B ~B ~A", correct: true },
    ],
  },
  {
    domain: "Classes & polymorphism",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nstruct Animal {\n    virtual void speak() const { std::cout << \"im lang\"; }\n    virtual ~Animal() = default;\n};\nstruct Dog : Animal {\n    void speak() const override { std::cout << \"gau\"; }\n};\nint main() {\n    std::vector<Animal> zoo;\n    zoo.push_back(Dog{});\n    zoo[0].speak();\n}\n```",
    options: [
      { content: "im lang", correct: true },
      { content: "im langgau" },
      { content: "gau" },
      { content: "Lỗi biên dịch vì không đưa được `Dog` vào `std::vector<Animal>`" },
    ],
  },
  {
    domain: "Classes & polymorphism",
    difficulty: "medium", type: "single_choice",
    stem: "Sau khi tạo `S s(5);`, nhận định nào đúng về các thành viên của `s`?\n\n```cpp\nstruct S {\n    int a;\n    int b;\n    S(int x) : b(x), a(b + 1) {}\n};\n```",
    options: [
      { content: "`a` bằng 6 và `b` bằng 5" },
      { content: "`a` bằng 1 và `b` bằng 5" },
      { content: "`b` bằng 5, còn `a` được tính từ giá trị chưa khởi tạo của `b`", correct: true },
      { content: "Không biên dịch được, vì danh sách khởi tạo không theo thứ tự khai báo" },
    ],
  },
  {
    domain: "Classes & polymorphism",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nstruct Base {\n    Base() { who(); }\n    virtual void who() { std::cout << \"B \"; }\n    virtual ~Base() { who(); }\n};\nstruct Derived : Base {\n    Derived() { who(); }\n    void who() override { std::cout << \"D \"; }\n};\nint main() { Derived d; }\n```",
    options: [
      { content: "D D B" },
      { content: "D D D" },
      { content: "B D D" },
      { content: "B D B", correct: true },
    ],
  },
  {
    domain: "Classes & polymorphism",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nstruct Base {\n    virtual void f(int x = 1) { std::cout << \"B\" << x; }\n    virtual ~Base() = default;\n};\nstruct Derived : Base {\n    void f(int x = 2) override { std::cout << \"D\" << x; }\n};\nint main() {\n    Derived d;\n    Base& b = d;\n    b.f();\n    d.f();\n}\n```",
    options: [
      { content: "B1D2" },
      { content: "D1D2", correct: true },
      { content: "D2D2" },
      { content: "D1D1" },
    ],
  },
  {
    domain: "Classes & polymorphism",
    difficulty: "hard", type: "multiple_choice",
    stem: "`Base` **không** khai báo destructor là `virtual`; `Derived` kế thừa `Base` và có thêm thành viên `std::string`. Chọn các đoạn mà đối tượng `Derived` được huỷ đúng, không có undefined behavior, khi ra khỏi khối lệnh.",
    options: [
      { content: "`std::shared_ptr<Base> p = std::make_shared<Derived>();`", correct: true },
      { content: "`std::unique_ptr<Base> p = std::make_unique<Derived>();`" },
      { content: "`Derived d; Base& r = d;`", correct: true },
      { content: "`Base* p = new Derived; delete p;`" },
    ],
  },
  // RAII & smart pointers
  {
    domain: "RAII & smart pointers",
    difficulty: "easy", type: "single_choice",
    stem: "Hàm `risky()` ném exception và exception được bắt ở nơi gọi `work()`. Sau đó mutex `m` ở trạng thái nào?\n\n```cpp\nstd::mutex m;\n\nvoid work() {\n    std::lock_guard<std::mutex> g(m);\n    risky();\n    std::cout << \"xong\";\n}\n```",
    options: [
      { content: "Vẫn bị khoá, vì `work()` chưa chạy tới dấu ngoặc đóng" },
      { content: "Vẫn bị khoá, cho đến khi nơi bắt exception gọi `m.unlock()`" },
      { content: "Đã được mở khoá, vì `g` bị huỷ khi exception rời khỏi `work()`", correct: true },
      { content: "Đã được mở khoá, vì thư viện mở mọi mutex khi có exception" },
    ],
  },
  {
    domain: "RAII & smart pointers",
    difficulty: "easy", type: "single_choice",
    stem: "`a` là một `std::unique_ptr<int>` đang giữ một số nguyên. Cách nào làm `b` trở thành chủ sở hữu duy nhất của số nguyên đó, sau đó `a` rỗng?",
    options: [
      { content: "`std::unique_ptr<int> b(a.get());`" },
      { content: "`auto& b = a;`" },
      { content: "`auto b = a;`" },
      { content: "`auto b = std::move(a);`", correct: true },
    ],
  },
  {
    domain: "RAII & smart pointers",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nint main() {\n    auto a = std::make_shared<int>(7);\n    std::weak_ptr<int> w = a;\n    auto b = a;\n    {\n        auto c = w.lock();\n        std::cout << a.use_count() << \" \";\n    }\n    std::cout << a.use_count();\n}\n```",
    options: [
      { content: "3 2", correct: true },
      { content: "4 3" },
      { content: "2 2" },
      { content: "3 3" },
    ],
  },
  {
    domain: "RAII & smart pointers",
    difficulty: "medium", type: "multiple_choice",
    stem: "Hai nút trỏ vòng vào nhau nên không được giải phóng khi `a` và `b` hết phạm vi:\n\n```cpp\nstruct Node {\n    std::shared_ptr<Node> next;\n    std::shared_ptr<Node> prev;\n};\nauto a = std::make_shared<Node>();\nauto b = std::make_shared<Node>();\na->next = b;\nb->prev = a;\n```\n\nChọn các thay đổi (xét riêng từng cái) làm cả hai nút được giải phóng.",
    options: [
      { content: "Gọi `a->next.reset();` ở cuối đoạn", correct: true },
      { content: "Tạo nút bằng `std::shared_ptr<Node>(new Node)` thay cho `std::make_shared`" },
      { content: "Gọi `a.reset(); b.reset();` ở cuối đoạn" },
      { content: "Đổi kiểu của `prev` thành `std::weak_ptr<Node>`", correct: true },
      { content: "Đổi kiểu của `prev` thành `Node*`, gán `b->prev = a.get();`", correct: true },
    ],
  },
  {
    domain: "RAII & smart pointers",
    difficulty: "medium", type: "single_choice",
    stem: "Nhận định nào đúng về đoạn code sau khi `a` và `b` cùng hết phạm vi?\n\n```cpp\nint* raw = new int(1);\nstd::shared_ptr<int> a(raw);\nstd::shared_ptr<int> b(raw);\n```",
    options: [
      { content: "Số nguyên được giải phóng một lần, vì `a` và `b` dùng chung bộ đếm bằng 2" },
      { content: "Số nguyên bị rò rỉ, vì không bộ đếm nào về 0" },
      { content: "Không biên dịch được, vì `raw` đã có chủ sở hữu" },
      { content: "Số nguyên bị giải phóng hai lần, vì `a` và `b` có hai bộ đếm riêng", correct: true },
    ],
  },
  {
    domain: "RAII & smart pointers",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nstruct Log {\n    Log() { std::cout << \"+L \"; }\n    ~Log() { std::cout << \"-L \"; }\n};\nstruct S {\n    Log log;\n    S() { std::cout << \"+S \"; throw 1; }\n    ~S() { std::cout << \"-S \"; }\n};\nint main() {\n    try { S s; } catch (int) { std::cout << \"bat\"; }\n}\n```",
    options: [
      { content: "+L +S bat" },
      { content: "+L +S bat -L" },
      { content: "+L +S -S -L bat" },
      { content: "+L +S -L bat", correct: true },
    ],
  },
  {
    domain: "RAII & smart pointers",
    difficulty: "hard", type: "single_choice",
    stem: "Một lớp `Big` chứa sẵn mảng 100 MB ngay trong đối tượng. Một chương trình tạo `auto p = std::make_shared<Big>();` và lưu thêm một `std::weak_ptr<Big>` trong cache. Trên các thư viện chuẩn phổ biến (`make_shared` cấp phát một khối chung cho đối tượng và bộ đếm), điều gì xảy ra khi `shared_ptr` cuối cùng bị huỷ mà `weak_ptr` trong cache vẫn còn?",
    options: [
      { content: "Destructor của `Big` chạy ngay, nhưng 100 MB chỉ được trả lại khi `weak_ptr` bị huỷ", correct: true },
      { content: "Destructor của `Big` chạy và 100 MB được trả lại ngay, cache chỉ còn giữ bộ đếm" },
      { content: "Destructor của `Big` chưa chạy, vì `weak_ptr` tự chuyển thành `shared_ptr` giữ đối tượng" },
      { content: "Destructor của `Big` chưa chạy, và 100 MB chưa được trả lại cho tới khi `weak_ptr` bị huỷ" },
    ],
  },
  // Move semantics & value categories
  {
    domain: "Move semantics & value categories",
    difficulty: "easy", type: "single_choice",
    stem: "Sau hai dòng dưới đây, chuẩn C++ đảm bảo điều gì về `a`?\n\n```cpp\nstd::string a = \"xin chao\";\nstd::string b = std::move(a);\n```",
    options: [
      { content: "`a` đã bị huỷ, mọi thao tác với `a` đều là undefined behavior" },
      { content: "`a` vẫn là chuỗi hợp lệ nhưng nội dung không được chỉ rõ, gán giá trị mới rồi dùng tiếp được", correct: true },
      { content: "`a` trở thành tham chiếu tới `b`, sửa chuỗi này thì chuỗi kia đổi theo" },
      { content: "`a` vẫn giữ nguyên nội dung `\"xin chao\"` cho tới khi `b` bị thay đổi lần đầu tiên" },
    ],
  },
  {
    domain: "Move semantics & value categories",
    difficulty: "easy", type: "multiple_choice",
    stem: "`v` là một biến `std::vector<int>` có 1 triệu phần tử. Chọn các khai báo hàm mà lời gọi `f(v)` biên dịch được và **không** sao chép các phần tử.",
    options: [
      { content: "`void f(const std::vector<int> x);`" },
      { content: "`void f(std::vector<int>& x);`", correct: true },
      { content: "`void f(std::vector<int> x);`" },
      { content: "`void f(std::vector<int>&& x);`" },
      { content: "`void f(const std::vector<int>& x);`", correct: true },
    ],
  },
  {
    domain: "Move semantics & value categories",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nstruct T {\n    T() = default;\n    T(const T&) { std::cout << \"C\"; }\n    T(T&&) noexcept { std::cout << \"M\"; }\n};\nint main() {\n    const T a;\n    T b = std::move(a);\n    T c = std::move(b);\n    T d = c;\n}\n```",
    options: [
      { content: "MMM" },
      { content: "CMC", correct: true },
      { content: "Lỗi biên dịch vì không move được từ biến `const`" },
      { content: "MMC" },
    ],
  },
  {
    domain: "Move semantics & value categories",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nstruct T {\n    T() = default;\n    T(const T&) { std::cout << \"C\"; }\n    T(T&&) noexcept { std::cout << \"M\"; }\n};\nvoid f(T&& x) {\n    T y = x;\n    T z = std::move(x);\n}\nint main() { f(T{}); }\n```",
    options: [
      { content: "MM" },
      { content: "CM", correct: true },
      { content: "MCM" },
      { content: "MC" },
    ],
  },
  {
    domain: "Move semantics & value categories",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nstruct T {\n    T() = default;\n    T(const T&) { std::cout << \"C\"; }\n    T(T&&) noexcept { std::cout << \"M\"; }\n};\nstruct X { T t; ~X() {} };\nstruct Y { T t; };\n\nint main() {\n    X x1; X x2 = std::move(x1);\n    Y y1; Y y2 = std::move(y1);\n}\n```",
    options: [
      { content: "CC" },
      { content: "CM", correct: true },
      { content: "MM" },
      { content: "MC" },
    ],
  },
  {
    domain: "Move semantics & value categories",
    difficulty: "hard", type: "multiple_choice",
    stem: "Một `std::vector` đã đầy và phải cấp phát vùng nhớ mới khi `push_back`. Chọn các kiểu phần tử mà những phần tử cũ được **move** (không phải copy) sang vùng nhớ mới.",
    options: [
      { content: "`struct P { P(); P(const P&) = delete; P(P&&); };`", correct: true },
      { content: "`struct Q { Q(); Q(const Q&); Q(Q&&); };`" },
      { content: "`struct R { std::unique_ptr<int> p; };`", correct: true },
      { content: "`struct S { S(); S(const S&); S(S&&) noexcept; };`", correct: true },
      { content: "`struct T { std::string s; std::vector<int> v; ~T() {} };`" },
    ],
  },
  // Templates & standard library
  {
    domain: "Templates & standard library",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nint main() {\n    std::map<std::string, int> m{{\"a\", 1}};\n    std::cout << m[\"b\"] << \" \";\n    std::cout << m.size();\n}\n```",
    options: [
      { content: "Hành vi không xác định ở lần đọc `m[\"b\"]`" },
      { content: "0 1" },
      { content: "0 2", correct: true },
      { content: "Ném `std::out_of_range` ở lần đọc `m[\"b\"]`" },
    ],
  },
  {
    domain: "Templates & standard library",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về `std::vector<int> v` có n phần tử.",
    options: [
      { content: "Đọc `v[i]` tốn O(1) với mọi `i` hợp lệ", correct: true },
      { content: "Chèn vào đầu bằng `v.insert(v.begin(), x)` tốn O(1)" },
      { content: "Chuỗi nhiều lần `push_back` tốn trung bình O(1) cho mỗi lần", correct: true },
      { content: "Đọc `v[n]` được kiểm tra chỉ số lúc chạy và ném `std::out_of_range`" },
    ],
  },
  {
    domain: "Templates & standard library",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nint main() {\n    std::vector<int> v{1, 2, 3, 2, 4};\n    std::remove(v.begin(), v.end(), 2);\n    std::cout << v.size();\n}\n```",
    options: [
      { content: "3" },
      { content: "Lỗi biên dịch vì `std::remove` cần một `vector`, không nhận iterator" },
      { content: "Hành vi không xác định, vì bỏ qua giá trị trả về của `std::remove`" },
      { content: "5", correct: true },
    ],
  },
  {
    domain: "Templates & standard library",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau cho kết quả gì?\n\n```cpp\ntemplate <class T>\nT larger(T a, T b) { return a > b ? a : b; }\n\nint main() { std::cout << larger(1, 2.5); }\n```",
    options: [
      { content: "Lỗi biên dịch", correct: true },
      { content: "In ra 1" },
      { content: "In ra 2" },
      { content: "In ra 2.5" },
    ],
  },
  {
    domain: "Templates & standard library",
    difficulty: "hard", type: "single_choice",
    stem: "Nhận định nào đúng về lời gọi sau, với `v` là `std::vector<int>` chứa nhiều phần tử trùng nhau?\n\n```cpp\nstd::sort(v.begin(), v.end(), [](int a, int b) { return a <= b; });\n```",
    options: [
      { content: "Sắp xếp đúng thứ tự tăng dần, chỉ tốn thêm vài lần hoán đổi giữa các phần tử bằng nhau" },
      { content: "Không biên dịch được, vì hàm so sánh không thoả yêu cầu của `std::sort`" },
      { content: "Sắp xếp đúng thứ tự tăng dần, và giữ nguyên thứ tự ban đầu giữa các phần tử bằng nhau" },
      { content: "Hành vi không xác định, vì hàm so sánh trả về `true` khi hai phần tử bằng nhau", correct: true },
    ],
  },
  {
    domain: "Templates & standard library",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```cpp\nvoid h(int&) { std::cout << \"L\"; }\nvoid h(int&&) { std::cout << \"R\"; }\n\ntemplate <class T> void g1(T&& x) { h(x); }\ntemplate <class T> void g2(T&& x) { h(std::forward<T>(x)); }\n\nint main() {\n    int a = 0;\n    g1(1);\n    g2(a);\n    g2(1);\n}\n```",
    options: [
      { content: "RRR" },
      { content: "LLR", correct: true },
      { content: "RLR" },
      { content: "LRR" },
    ],
  },
];
