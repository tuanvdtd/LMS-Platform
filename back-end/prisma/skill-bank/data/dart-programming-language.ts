import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 15 medium · 12 hard; 8 câu multiple_choice; 6–7 câu/domain. Dart 3, chỉ ngôn ngữ và thư viện lõi, không Flutter.
// Kết quả in ra và lỗi biên dịch đã kiểm bằng Dart SDK thật.
export const DART_PROGRAMMING_LANGUAGE: SkillSeedQuestion[] = [
  // Null safety & types
  {
    domain: "Null safety & types",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các dòng biên dịch được.",
    options: [
      { content: "`int size(String? d) => d?.length;`" },
      { content: "`String c = 'An';`", correct: true },
      { content: "`int b = null;`" },
      { content: "`int? a = null;`", correct: true },
      { content: "`String? e; int n = e?.length ?? 0;`", correct: true },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nvoid main() {\n  final items = [1, 2];\n  items.add(3);\n  print(items);\n}\n```",
    options: [
      { content: "Lỗi biên dịch, vì `items` là `final`" },
      { content: "`[1, 2, 3]`", correct: true },
      { content: "Ném `UnsupportedError` khi chạy" },
      { content: "`[1, 2]`" },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau gặp vấn đề gì?\n\n```dart\nclass User {\n  String? name;\n\n  int nameLength() {\n    if (name != null) {\n      return name.length;\n    }\n    return 0;\n  }\n}\n```",
    options: [
      { content: "Không vấn đề gì, trình biên dịch biết `name` khác `null` trong khối `if`" },
      { content: "Lỗi biên dịch ở `name.length`, vì kiểm tra `null` không có tác dụng với trường này", correct: true },
      { content: "Biên dịch được, nhưng ném lỗi khi `name` là `null`" },
      { content: "Lỗi biên dịch, vì trường `name` chưa được khởi tạo" },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra các dòng theo thứ tự nào?\n\n```dart\nclass Report {\n  late final String data = load();\n\n  String load() {\n    print('đọc file');\n    return 'nội dung';\n  }\n}\n\nvoid main() {\n  final report = Report();\n  print('đã tạo');\n  print(report.data);\n  print(report.data);\n}\n```",
    options: [
      { content: "đọc file, đã tạo, nội dung, nội dung" },
      { content: "đã tạo, đọc file, nội dung, nội dung", correct: true },
      { content: "đã tạo, nội dung, nội dung" },
      { content: "đã tạo, đọc file, nội dung, đọc file, nội dung" },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nvoid main() {\n  print('${7 / 2} ${7 ~/ 2} ${-7 % 3}');\n}\n```",
    options: [
      { content: "`3 3 -1`" },
      { content: "`3.5 3 -1`" },
      { content: "`3.5 4 2`" },
      { content: "`3.5 3 2`", correct: true },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "hard", type: "multiple_choice",
    stem: "Chọn các đoạn bị báo lỗi ngay khi biên dịch.",
    options: [
      { content: "`Object o = 'An'; print(o.length);`", correct: true },
      { content: "`dynamic d = 5; print(d.length);`" },
      { content: "`var v; v = 'An'; v = 5;`" },
      { content: "`const now = DateTime.now();`", correct: true },
      { content: "`var v = 'An'; v = 5;`", correct: true },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nvoid main() {\n  print([1, 2] == [1, 2]);\n  print(identical(const [1, 2], const [1, 2]));\n}\n```",
    options: [
      { content: "`false` rồi `true`", correct: true },
      { content: "`true` rồi `false`" },
      { content: "`false` rồi `false`" },
      { content: "`true` rồi `true`" },
    ],
  },
  // Functions & collections
  {
    domain: "Functions & collections",
    difficulty: "easy", type: "multiple_choice",
    stem: "Hàm được khai báo `void order(String sku, {required int quantity, String note = ''})`. Chọn các lời gọi hợp lệ.",
    options: [
      { content: "`order('A1', 2)`" },
      { content: "`order(sku: 'A1', quantity: 2)`" },
      { content: "`order('A1', note: 'gấp', quantity: 2)`", correct: true },
      { content: "`order('A1', note: 'gấp')`" },
      { content: "`order('A1', quantity: 2)`", correct: true },
    ],
  },
  {
    domain: "Functions & collections",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nvoid main() {\n  final more = [1, 2];\n  final vip = false;\n  print([0, ...more, if (vip) 3, for (final n in more) n * 10]);\n}\n```",
    options: [
      { content: "`[0, 1, 2, null, 10, 20]`" },
      { content: "`[0, [1, 2], 10, 20]`" },
      { content: "`[0, 1, 2, 10, 20]`", correct: true },
      { content: "`[0, 1, 2, 3, 10, 20]`" },
    ],
  },
  {
    domain: "Functions & collections",
    difficulty: "medium", type: "single_choice",
    stem: "Chữ `tính` được in bao nhiêu lần?\n\n```dart\nvoid main() {\n  final doubled = [1, 2, 3].map((n) {\n    print('tính');\n    return n * 2;\n  });\n  doubled.toList();\n  doubled.toList();\n}\n```",
    options: [
      { content: "3" },
      { content: "1" },
      { content: "0" },
      { content: "6", correct: true },
    ],
  },
  {
    domain: "Functions & collections",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nvoid main() {\n  final tasks = <int Function()>[];\n  for (var i = 0; i < 3; i++) {\n    tasks.add(() => i);\n  }\n  print(tasks.map((task) => task()).toList());\n}\n```",
    options: [
      { content: "`[0, 1, 2]`", correct: true },
      { content: "`[3, 3, 3]`" },
      { content: "`[2, 2, 2]`" },
      { content: "Lỗi biên dịch, vì `i` không dùng được ngoài vòng lặp" },
    ],
  },
  {
    domain: "Functions & collections",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nvoid main() {\n  final count = <String, int>{};\n  for (final word in ['a', 'b', 'a']) {\n    count.update(word, (n) => n + 1, ifAbsent: () => 1);\n  }\n  print(count);\n}\n```",
    options: [
      { content: "`{a: 1, b: 1}`" },
      { content: "`{a: 3, b: 2}`" },
      { content: "Ném lỗi, vì khoá `a` chưa tồn tại ở lần đầu" },
      { content: "`{a: 2, b: 1}`", correct: true },
    ],
  },
  {
    domain: "Functions & collections",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau cho kết quả gì?\n\n```dart\nvoid main() {\n  final numbers = [1, 2, 3, 4];\n  for (final n in numbers) {\n    if (n.isEven) numbers.remove(n);\n  }\n  print(numbers);\n}\n```",
    options: [
      { content: "Lỗi biên dịch, vì `numbers` là `final`" },
      { content: "Ném `ConcurrentModificationError`", correct: true },
      { content: "In `[1, 3, 4]`" },
      { content: "In `[1, 3]`" },
    ],
  },
  {
    domain: "Functions & collections",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nvoid main() {\n  final a = List.filled(2, <int>[]);\n  final b = List.generate(2, (_) => <int>[]);\n  a[0].add(1);\n  b[0].add(1);\n  print('$a $b');\n}\n```",
    options: [
      { content: "`[[1], [1]] [[1], []]`", correct: true },
      { content: "`[[1], []] [[1], [1]]`" },
      { content: "`[[1], []] [[1], []]`" },
      { content: "`[[1], [1]] [[1], [1]]`" },
    ],
  },
  // Classes & constructors
  {
    domain: "Classes & constructors",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nclass Point {\n  final int x, y;\n  Point(this.x, this.y);\n  Point.onX(int x) : this(x, 0);\n}\n\nvoid main() {\n  final p = Point.onX(5);\n  print('${p.x} ${p.y}');\n}\n```",
    options: [
      { content: "`0 5`" },
      { content: "`5 null`" },
      { content: "Lỗi biên dịch, vì lớp có hai constructor" },
      { content: "`5 0`", correct: true },
    ],
  },
  {
    domain: "Classes & constructors",
    difficulty: "easy", type: "single_choice",
    stem: "Cho lớp sau và `final r = Box(3, 4);`. Biểu thức nào lấy được diện tích?\n\n```dart\nclass Box {\n  final int width, height;\n  Box(this.width, this.height);\n  int get area => width * height;\n}\n```",
    options: [
      { content: "`Box.area(r)`" },
      { content: "`r.getArea()`" },
      { content: "`r.area()`" },
      { content: "`r.area`", correct: true },
    ],
  },
  {
    domain: "Classes & constructors",
    difficulty: "medium", type: "single_choice",
    stem: "Cả đoạn sau nằm trong một file. Kết quả là gì?\n\n```dart\nclass Account {\n  int _balance = 100;\n}\n\nvoid main() {\n  print(Account()._balance);\n}\n```",
    options: [
      { content: "In `null`" },
      { content: "Lỗi biên dịch, vì `_balance` chỉ dùng được bên trong lớp `Account`" },
      { content: "Ném lỗi khi chạy, vì `_balance` là private" },
      { content: "In `100`", correct: true },
    ],
  },
  {
    domain: "Classes & constructors",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nclass Logger {\n  static final Map<String, Logger> _cache = {};\n  final String name;\n\n  Logger._(this.name);\n\n  factory Logger(String name) => _cache.putIfAbsent(name, () => Logger._(name));\n}\n\nvoid main() {\n  print(identical(Logger('api'), Logger('api')));\n  print(identical(Logger('api'), Logger('db')));\n}\n```",
    options: [
      { content: "`true` rồi `true`" },
      { content: "`false` rồi `false`" },
      { content: "`true` rồi `false`", correct: true },
      { content: "`false` rồi `true`" },
    ],
  },
  {
    domain: "Classes & constructors",
    difficulty: "medium", type: "multiple_choice",
    stem: "Lớp `Animal` là lớp thường, có trường `name` và phương thức `describe()` đã viết sẵn thân. Chọn các nhận định đúng.",
    options: [
      { content: "Một lớp có thể `extends` hai lớp, cách nhau bằng dấu phẩy" },
      { content: "`class Robot implements Animal` phải tự cung cấp cả `name` và `describe()`", correct: true },
      { content: "Một lớp có thể `implements` hai lớp, cách nhau bằng dấu phẩy", correct: true },
      { content: "`class Dog extends Animal` dùng được `describe()` mà không phải viết lại", correct: true },
      { content: "`class Robot implements Animal` dùng được `describe()` mà không phải viết lại" },
    ],
  },
  {
    domain: "Classes & constructors",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra theo thứ tự nào?\n\n```dart\nint log(String text) {\n  print(text);\n  return 0;\n}\n\nclass A {\n  final int a = log('trường A');\n  A() { print('thân A'); }\n}\n\nclass B extends A {\n  final int b = log('trường B');\n  B() { print('thân B'); }\n}\n\nvoid main() => B();\n```",
    options: [
      { content: "trường A, trường B, thân A, thân B" },
      { content: "trường B, trường A, thân A, thân B", correct: true },
      { content: "trường B, thân B, trường A, thân A" },
      { content: "trường A, thân A, trường B, thân B" },
    ],
  },
  {
    domain: "Classes & constructors",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nclass Tag {\n  final String name;\n  Tag(this.name);\n\n  @override\n  bool operator ==(Object other) => other is Tag && other.name == name;\n}\n\nvoid main() {\n  print(Tag('mới') == Tag('mới'));\n  print({Tag('mới'), Tag('mới')}.length);\n}\n```",
    options: [
      { content: "`true` rồi `1`" },
      { content: "`true` rồi `2`", correct: true },
      { content: "`false` rồi `1`" },
      { content: "`false` rồi `2`" },
    ],
  },
  // Mixins, generics & extensions
  {
    domain: "Mixins, generics & extensions",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nmixin Swimmer { String swim() => 'bơi'; }\nmixin Flyer { String fly() => 'bay'; }\n\nclass Duck with Swimmer, Flyer {}\n\nvoid main() {\n  final duck = Duck();\n  print('${duck.swim()} ${duck.fly()}');\n}\n```",
    options: [
      { content: "`bay bay`" },
      { content: "`bay bơi`" },
      { content: "`bơi bay`", correct: true },
      { content: "Lỗi biên dịch, vì một lớp chỉ dùng được một mixin" },
    ],
  },
  {
    domain: "Mixins, generics & extensions",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nextension Shout on String {\n  String shout() => '${toUpperCase()}!';\n}\n\nvoid main() => print('an'.shout());\n```",
    options: [
      { content: "Lỗi biên dịch, vì phải gọi `Shout.shout('an')`" },
      { content: "`AN`" },
      { content: "Lỗi biên dịch, vì không thêm được phương thức vào `String`" },
      { content: "`AN!`", correct: true },
    ],
  },
  {
    domain: "Mixins, generics & extensions",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nclass Base { String name() => 'Base'; }\nmixin A on Base { @override String name() => 'A'; }\nmixin B on Base { @override String name() => 'B'; }\n\nclass C extends Base with A, B {}\n\nvoid main() => print(C().name());\n```",
    options: [
      { content: "Lỗi biên dịch, vì `A` và `B` cùng có `name()`" },
      { content: "`A`" },
      { content: "`B`", correct: true },
      { content: "`Base`" },
    ],
  },
  {
    domain: "Mixins, generics & extensions",
    difficulty: "medium", type: "multiple_choice",
    stem: "`final Object list = <int>[1, 2];`. Chọn các biểu thức cho kết quả `true`.",
    options: [
      { content: "`list is List<double>`" },
      { content: "`list is List<Object>`", correct: true },
      { content: "`list is List<String>`" },
      { content: "`list is List<int>`", correct: true },
      { content: "`list is List<num>`", correct: true },
    ],
  },
  {
    domain: "Mixins, generics & extensions",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau cho kết quả gì?\n\n```dart\nvoid main() {\n  List<num> numbers = <int>[1, 2];\n  numbers.add(2.5);\n  print(numbers);\n}\n```",
    options: [
      { content: "Ném `TypeError` khi chạy `add(2.5)`", correct: true },
      { content: "In `[1, 2, 2.5]`" },
      { content: "Lỗi biên dịch, vì không gán được `List<int>` cho `List<num>`" },
      { content: "In `[1, 2, 2]`" },
    ],
  },
  {
    domain: "Mixins, generics & extensions",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra theo thứ tự nào?\n\n```dart\nclass Service { void run() => print('chạy'); }\n\nmixin Log on Service {\n  @override\n  void run() { print('ghi log'); super.run(); }\n}\n\nmixin Auth on Service {\n  @override\n  void run() { print('kiểm tra quyền'); super.run(); }\n}\n\nclass Api extends Service with Log, Auth {}\n\nvoid main() => Api().run();\n```",
    options: [
      { content: "kiểm tra quyền, ghi log, chạy", correct: true },
      { content: "chạy, ghi log, kiểm tra quyền" },
      { content: "ghi log, kiểm tra quyền, chạy" },
      { content: "kiểm tra quyền, chạy" },
    ],
  },
  // Records, patterns & enums
  {
    domain: "Records, patterns & enums",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\n(String, int) find() => ('An', 20);\n\nvoid main() {\n  final (name, age) = find();\n  print('$name $age');\n}\n```",
    options: [
      { content: "`An`" },
      { content: "Lỗi biên dịch, vì hàm chỉ trả về được một giá trị" },
      { content: "`An 20`", correct: true },
      { content: "`(An, 20)`" },
    ],
  },
  {
    domain: "Records, patterns & enums",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn sau gặp vấn đề gì?\n\n```dart\nenum Status { waiting, paid, cancelled }\n\nString label(Status s) => switch (s) {\n  Status.waiting => 'chờ',\n  Status.paid => 'đã trả',\n};\n```",
    options: [
      { content: "Không vấn đề gì, trạng thái còn lại cho kết quả `null`" },
      { content: "Lỗi biên dịch, vì `switch` chưa xét `Status.cancelled`", correct: true },
      { content: "Lỗi biên dịch, vì `switch` không trả về giá trị được" },
      { content: "Biên dịch được, nhưng ném lỗi khi `s` là `cancelled`" },
    ],
  },
  {
    domain: "Records, patterns & enums",
    difficulty: "medium", type: "multiple_choice",
    stem: "Chọn các biểu thức cho kết quả `true`.",
    options: [
      { content: "`(x: 1, y: 2) == (y: 2, x: 1)`", correct: true },
      { content: "`(1, 'a') == (1, 'a')`", correct: true },
      { content: "`(x: 1, y: 2) == (1, 2)`" },
      { content: "`(1, 2) == (2, 1)`" },
    ],
  },
  {
    domain: "Records, patterns & enums",
    difficulty: "medium", type: "multiple_choice",
    stem: "`sealed class Shape {}` có đúng hai lớp con `Circle` và `Square`, tất cả trong file `shape.dart`. Chọn các nhận định đúng.",
    options: [
      { content: "Viết `Shape()` ở bất cứ đâu đều bị báo lỗi biên dịch", correct: true },
      { content: "`switch` xét đủ `Circle` và `Square` thì không cần nhánh mặc định", correct: true },
      { content: "File khác không khai báo được `class Triangle extends Shape`", correct: true },
      { content: "Thêm lớp con thứ ba vào `shape.dart` thì `switch` chỉ xét `Circle` và `Square` vẫn biên dịch được" },
      { content: "File khác không tạo được đối tượng `Circle`" },
    ],
  },
  {
    domain: "Records, patterns & enums",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nString describe(List<int> xs) => switch (xs) {\n  [] => 'rỗng',\n  [final a] when a > 10 => 'một số lớn',\n  [final a, ...] when a > 10 => 'đầu lớn',\n  [_, final b] => 'hai số, cuối $b',\n  _ => 'khác',\n};\n\nvoid main() {\n  print([describe([5]), describe([5, 7]), describe([20, 7])].join(' | '));\n}\n```",
    options: [
      { content: "`khác | đầu lớn | đầu lớn`" },
      { content: "`khác | hai số, cuối 7 | hai số, cuối 7`" },
      { content: "`khác | hai số, cuối 7 | đầu lớn`", correct: true },
      { content: "`một số lớn | hai số, cuối 7 | đầu lớn`" },
    ],
  },
  {
    domain: "Records, patterns & enums",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nvoid check(Map<String, Object?> json) {\n  if (json case {'name': String name, 'age': int age}) {\n    print('$name $age');\n  } else {\n    print('sai dữ liệu');\n  }\n}\n\nvoid main() {\n  check({'name': 'An', 'age': 20, 'city': 'Huế'});\n  check({'name': 'An', 'age': '20'});\n}\n```",
    options: [
      { content: "`An 20` rồi `sai dữ liệu`", correct: true },
      { content: "`An 20` rồi `An 20`" },
      { content: "`An 20`, rồi ném `TypeError`" },
      { content: "`sai dữ liệu` rồi `sai dữ liệu`" },
    ],
  },
  // Async & streams
  {
    domain: "Async & streams",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra theo thứ tự nào?\n\n```dart\nvoid main() {\n  print('A');\n  Future(() => print('B'));\n  print('C');\n}\n```",
    options: [
      { content: "B, A, C" },
      { content: "A, C, B", correct: true },
      { content: "A, B, C" },
      { content: "A, C" },
    ],
  },
  {
    domain: "Async & streams",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```dart\nFuture<int> load() async => 5;\n\nvoid main() {\n  final value = load();\n  print(value is int);\n}\n```",
    options: [
      { content: "`true`" },
      { content: "Lỗi biên dịch, vì `load()` phải được gọi kèm `await`" },
      { content: "`5`" },
      { content: "`false`", correct: true },
    ],
  },
  {
    domain: "Async & streams",
    difficulty: "easy", type: "single_choice",
    stem: "Ba hàm `a()`, `b()`, `c()` trả về `Future` hoàn thành sau 1, 2 và 3 giây. `await Future.wait([a(), b(), c()])` mất khoảng bao lâu?",
    options: [
      { content: "3 giây", correct: true },
      { content: "6 giây" },
      { content: "1 giây" },
      { content: "5 giây" },
    ],
  },
  {
    domain: "Async & streams",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau cho kết quả gì?\n\n```dart\nFuture<void> save() async {\n  throw Exception('mất mạng');\n}\n\nFuture<void> main() async {\n  try {\n    save();\n    print('đã lưu');\n  } catch (e) {\n    print('đã bắt lỗi');\n  }\n}\n```",
    options: [
      { content: "In `đã lưu`, chương trình kết thúc bình thường" },
      { content: "In `đã bắt lỗi`" },
      { content: "In `đã lưu`, rồi chương trình dừng vì ngoại lệ không được bắt", correct: true },
      { content: "In `đã lưu`, rồi in `đã bắt lỗi`" },
    ],
  },
  {
    domain: "Async & streams",
    difficulty: "medium", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về `Stream`.",
    options: [
      { content: "Vòng lặp `await for` tự kết thúc khi stream đóng", correct: true },
      { content: "Stream chỉ phát được một giá trị rồi tự đóng" },
      { content: "Người nghe vào trễ của một broadcast stream nhận lại đủ các sự kiện đã phát" },
      { content: "Một hàm `async*` dùng `yield` để phát từng giá trị", correct: true },
      { content: "Gọi `listen()` lần thứ hai trên stream của `StreamController()` thì ném lỗi", correct: true },
    ],
  },
  {
    domain: "Async & streams",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra theo thứ tự nào?\n\n```dart\nimport 'dart:async';\n\nvoid main() {\n  Future(() => print('A'));\n  scheduleMicrotask(() => print('B'));\n  Future.delayed(Duration.zero, () => print('C'));\n  Future.value(1).then((_) => print('D'));\n  print('E');\n}\n```",
    options: [
      { content: "E, B, D, A, C", correct: true },
      { content: "E, A, B, C, D" },
      { content: "E, D, B, C, A" },
      { content: "A, B, C, D, E" },
    ],
  },
  {
    domain: "Async & streams",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra theo thứ tự nào?\n\n```dart\nFuture<void> upload(int n) async {\n  await Future.delayed(Duration(milliseconds: 100 * n));\n  print(n);\n}\n\nFuture<void> main() async {\n  [2, 1].forEach((n) async {\n    await upload(n);\n  });\n  print('xong');\n}\n```",
    options: [
      { content: "1, 2, xong" },
      { content: "xong, 2, 1" },
      { content: "xong, 1, 2", correct: true },
      { content: "2, 1, xong" },
    ],
  },
];
