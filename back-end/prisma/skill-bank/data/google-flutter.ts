import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 15 medium · 12 hard; 8 câu multiple_choice; 6–7 câu/domain. Flutter 3, Material; ngôn ngữ Dart nằm ở topic dart-programming-language.
// Kích thước, số lần build, trạng thái và lỗi đã kiểm bằng widget test thật.
// khi nhấn nút
export const GOOGLE_FLUTTER: SkillSeedQuestion[] = [
  // Widgets & composition
  {
    domain: "Widgets & composition",
    difficulty: "easy", type: "single_choice",
    stem: "Nhấn nút ba lần thì chữ trên màn hình hiện gì?\n\n```dart\nclass _CounterState extends State<Counter> {\n  int count = 0;\n\n  @override\n  Widget build(BuildContext context) => TextButton(\n        onPressed: () => count++,\n        child: Text('Đã nhấn $count'),\n      );\n}\n```",
    options: [
      { content: "`Đã nhấn 1`" },
      { content: "`Đã nhấn 3`" },
      { content: "Báo lỗi, vì `count` không phải `final`" },
      { content: "`Đã nhấn 0`", correct: true },
    ],
  },
  {
    domain: "Widgets & composition",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các widget nhận một danh sách `children`.",
    options: [
      { content: "`Container`" },
      { content: "`Padding`" },
      { content: "`Wrap`", correct: true },
      { content: "`Stack`", correct: true },
      { content: "`Column`", correct: true },
    ],
  },
  {
    domain: "Widgets & composition",
    difficulty: "medium", type: "single_choice",
    stem: "Nhấn nút thì điều gì xảy ra?\n\n```dart\nclass Home extends StatelessWidget {\n  const Home({super.key});\n\n  @override\n  Widget build(BuildContext context) => Scaffold(\n        drawer: const Drawer(),\n        body: TextButton(\n          onPressed: () => Scaffold.of(context).openDrawer(),\n          child: const Text('Mở menu'),\n        ),\n      );\n}\n```",
    options: [
      { content: "Báo lỗi, vì `context` này nằm phía trên `Scaffold`", correct: true },
      { content: "Không có gì xảy ra và không có lỗi" },
      { content: "Drawer mở ra bình thường" },
      { content: "Báo lỗi, vì `Drawer` chưa được truyền `child` nào" },
    ],
  },
  {
    domain: "Widgets & composition",
    difficulty: "medium", type: "single_choice",
    stem: "`Counter` là một `StatefulWidget` tự giữ số đếm, bắt đầu từ 0. Người dùng đã bấm `Counter` lên 5, rồi widget cha gọi `setState`. `Counter` hiện số mấy?\n\n```dart\n@override\nWidget build(BuildContext context) => Column(\n      children: [Text(title), Counter(key: UniqueKey())],\n    );\n```",
    options: [
      { content: "6" },
      { content: "Báo lỗi trùng khoá" },
      { content: "0", correct: true },
      { content: "5" },
    ],
  },
  {
    domain: "Widgets & composition",
    difficulty: "medium", type: "single_choice",
    stem: "Hai nút cùng kích thước nằm chồng khít lên nhau. Người dùng chạm vào đó thì điều gì xảy ra?\n\n```dart\nStack(\n  children: [\n    ElevatedButton(onPressed: () => print('A'), child: const Text('A')),\n    ElevatedButton(onPressed: () => print('B'), child: const Text('B')),\n  ],\n)\n```",
    options: [
      { content: "In `A`" },
      { content: "In `B`", correct: true },
      { content: "In `A` rồi in `B`" },
      { content: "Không in gì, vì hai nút tranh nhau cú chạm" },
    ],
  },
  {
    domain: "Widgets & composition",
    difficulty: "hard", type: "single_choice",
    stem: "`Tile` là `StatefulWidget`, giữ `count` trong `State`; `build` hiện `'${widget.name}: $count'`. Danh sách đang hiện `A: 5` và `B: 0`. Xoá `A` khỏi `names` rồi gọi `setState` thì màn hình hiện gì?\n\n```dart\nColumn(children: [for (final name in names) Tile(name: name)])\n```",
    options: [
      { content: "`B: 0`" },
      { content: "`A: 5`" },
      { content: "`A: 0`" },
      { content: "`B: 5`", correct: true },
    ],
  },
  {
    domain: "Widgets & composition",
    difficulty: "hard", type: "single_choice",
    stem: "`Counter` là một `StatefulWidget` tự giữ số đếm, đang ở số 3. `wide` đổi từ `false` sang `true` rồi màn hình build lại. `Counter` hiện số mấy?\n\n```dart\n@override\nWidget build(BuildContext context) => wide\n    ? const Padding(padding: EdgeInsets.all(16), child: Counter())\n    : const Counter();\n```",
    options: [
      { content: "4, vì `Counter` được build thêm một lần" },
      { content: "3, vì `Padding` không có trạng thái riêng" },
      { content: "0, vì kiểu widget ở vị trí đó đã đổi nên `State` cũ bị bỏ", correct: true },
      { content: "3, vì `Counter` vẫn là cùng một hằng `const` ở cả hai nhánh" },
    ],
  },
  // Layout & constraints
  {
    domain: "Layout & constraints",
    difficulty: "easy", type: "single_choice",
    stem: "`Row` rộng 300. Hai ô con rộng bao nhiêu?\n\n```dart\nRow(\n  children: [\n    Expanded(child: Container(color: Colors.red)),\n    Expanded(flex: 2, child: Container(color: Colors.blue)),\n  ],\n)\n```",
    options: [
      { content: "150 và 150" },
      { content: "200 và 100" },
      { content: "100 và 200", correct: true },
      { content: "0 và 300" },
    ],
  },
  {
    domain: "Layout & constraints",
    difficulty: "easy", type: "single_choice",
    stem: "Các phần tử trong một `Row` cao thấp khác nhau, cần căn chúng sát mép trên. Chỉnh thuộc tính nào?",
    options: [
      { content: "`mainAxisSize: MainAxisSize.min`" },
      { content: "`mainAxisAlignment: MainAxisAlignment.start`" },
      { content: "`textDirection: TextDirection.ltr`" },
      { content: "`crossAxisAlignment: CrossAxisAlignment.start`", correct: true },
    ],
  },
  {
    domain: "Layout & constraints",
    difficulty: "medium", type: "single_choice",
    stem: "Màn hình sau báo lỗi khi mở. Cách sửa nào đúng, nếu muốn danh sách chiếm phần còn lại của màn hình và tự cuộn?\n\n```dart\nColumn(\n  children: [\n    const Text('Đơn hàng'),\n    ListView(children: orders.map(OrderTile.new).toList()),\n  ],\n)\n```",
    options: [
      { content: "Bọc `ListView` trong `Center`" },
      { content: "Thêm `mainAxisSize: MainAxisSize.max` vào `Column`" },
      { content: "Bọc `Column` trong `SingleChildScrollView`" },
      { content: "Bọc `ListView` trong `Expanded`", correct: true },
    ],
  },
  {
    domain: "Layout & constraints",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau nằm trong một `Center`, trên màn hình lớn hơn 300 × 300. Vùng màu đỏ có cạnh bao nhiêu? Nếu bọc `SizedBox` bên trong bằng `Center` thì bao nhiêu?\n\n```dart\nSizedBox(\n  width: 300,\n  height: 300,\n  child: SizedBox(\n    width: 100,\n    height: 100,\n    child: ColoredBox(color: Colors.red),\n  ),\n)\n```",
    options: [
      { content: "300; bọc rồi thành 100", correct: true },
      { content: "100; bọc rồi vẫn 100" },
      { content: "100; bọc rồi thành 300" },
      { content: "300; bọc rồi vẫn 300" },
    ],
  },
  {
    domain: "Layout & constraints",
    difficulty: "medium", type: "multiple_choice",
    stem: "Trong `Row(children: [const Icon(Icons.info), Text(message)])`, `message` rất dài nên bị tràn mép phải. Chọn các cách sửa giúp chữ tự xuống dòng.",
    options: [
      { content: "Thêm `softWrap: true` vào `Text`" },
      { content: "Bọc `Text` trong `Flexible`", correct: true },
      { content: "Bọc `Text` trong `Expanded`", correct: true },
      { content: "Thêm `mainAxisSize: MainAxisSize.min` vào `Row`" },
      { content: "Bọc `Text` trong `Center`" },
    ],
  },
  {
    domain: "Layout & constraints",
    difficulty: "hard", type: "single_choice",
    stem: "Vùng chứa rộng 400, cao 400. Hai widget sau, đặt riêng lẻ vào đó, cho vùng màu đỏ lớn thế nào?\n\n```dart\nCenter(child: Container(color: Colors.red))                            // (1)\nCenter(child: Container(color: Colors.red, child: const Text('Hi')))   // (2)\n```",
    options: [
      { content: "(1) không thấy màu đỏ; (2) phủ kín 400 × 400" },
      { content: "Cả hai đều phủ kín 400 × 400" },
      { content: "(1) phủ kín 400 × 400; (2) vừa bằng chữ", correct: true },
      { content: "(1) không thấy màu đỏ; (2) vừa bằng chữ" },
    ],
  },
  {
    domain: "Layout & constraints",
    difficulty: "hard", type: "single_choice",
    stem: "`Row` rộng 300. Ô `b` rộng bao nhiêu?\n\n```dart\nRow(\n  children: [\n    Flexible(child: SizedBox(key: a, width: 50, height: 20)),\n    Expanded(child: SizedBox(key: b, height: 20)),\n  ],\n)\n```",
    options: [
      { content: "50" },
      { content: "150", correct: true },
      { content: "250" },
      { content: "300" },
    ],
  },
  // State & lifecycle
  {
    domain: "State & lifecycle",
    difficulty: "easy", type: "single_choice",
    stem: "Một `StatefulWidget` vừa hiện lên, sau đó được `setState` ba lần ở ba thời điểm cách xa nhau. `initState` và `build` của nó chạy bao nhiêu lần?",
    options: [
      { content: "`initState` 1 lần, `build` 1 lần" },
      { content: "`initState` 1 lần, `build` 4 lần", correct: true },
      { content: "`initState` 3 lần, `build` 3 lần" },
      { content: "`initState` 4 lần, `build` 4 lần" },
    ],
  },
  {
    domain: "State & lifecycle",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn những thứ được tạo trong `State` mà cần giải phóng hoặc huỷ trong `dispose()`.",
    options: [
      { content: "`AnimationController`", correct: true },
      { content: "`EdgeInsets`" },
      { content: "`TextEditingController`", correct: true },
      { content: "`TextStyle`" },
      { content: "`StreamSubscription`", correct: true },
    ],
  },
  {
    domain: "State & lifecycle",
    difficulty: "medium", type: "single_choice",
    stem: "Người dùng nhấn nút rồi thoát khỏi màn hình trước khi `save()` xong. Điều gì xảy ra khi `save()` hoàn thành?\n\n```dart\nFuture<void> onPressed() async {\n  await save();\n  setState(() => saved = true);\n}\n```",
    options: [
      { content: "Báo lỗi, vì `setState` được gọi sau `dispose`", correct: true },
      { content: "Màn hình cũ được mở lại với `saved` bằng `true`" },
      { content: "Không có gì xảy ra, vì Flutter tự bỏ qua `setState` của màn hình đã đóng" },
      { content: "Không có gì xảy ra, vì `save()` đã bị huỷ khi người dùng thoát" },
    ],
  },
  {
    domain: "State & lifecycle",
    difficulty: "medium", type: "single_choice",
    stem: "Widget cha đổi `name` từ `An` sang `Bình` rồi build lại. `Greeting` hiện gì?\n\n```dart\nclass Greeting extends StatefulWidget {\n  const Greeting({super.key, required this.name});\n  final String name;\n  @override\n  State<Greeting> createState() => _GreetingState();\n}\n\nclass _GreetingState extends State<Greeting> {\n  late String text;\n\n  @override\n  void initState() {\n    super.initState();\n    text = 'Chào ${widget.name}';\n  }\n\n  @override\n  Widget build(BuildContext context) => Text(text);\n}\n```",
    options: [
      { content: "`Chào An`", correct: true },
      { content: "`Chào An`, rồi đổi thành `Chào Bình` ở khung hình sau" },
      { content: "`Chào Bình`" },
      { content: "Báo lỗi, vì `name` là `final`" },
    ],
  },
  {
    domain: "State & lifecycle",
    difficulty: "medium", type: "multiple_choice",
    stem: "Chọn các phương thức của `State` được gọi khi widget xuất hiện lần đầu.",
    options: [
      { content: "`initState`", correct: true },
      { content: "`didUpdateWidget`" },
      { content: "`deactivate`" },
      { content: "`build`", correct: true },
      { content: "`didChangeDependencies`", correct: true },
    ],
  },
  {
    domain: "State & lifecycle",
    difficulty: "hard", type: "single_choice",
    stem: "Cần lấy màu chính của giao diện hiện tại để tạo dữ liệu ban đầu cho `State`. Cách nào đúng?",
    options: [
      { content: "Gọi `Theme.of(context)` trong `initState`, trước `super.initState()`" },
      { content: "Gọi `Theme.of(context)` trong constructor của `State`" },
      { content: "Gọi `Theme.of(context)` trong `initState`, sau `super.initState()`" },
      { content: "Gọi `Theme.of(context)` trong `didChangeDependencies`", correct: true },
    ],
  },
  {
    domain: "State & lifecycle",
    difficulty: "hard", type: "single_choice",
    stem: "Nhấn nút thì `print` và màn hình cho kết quả gì?\n\n```dart\nfinal items = ValueNotifier<List<String>>(['bút']);\n\nValueListenableBuilder(\n  valueListenable: items,\n  builder: (context, value, _) => Text('${value.length} món'),\n)\n\nitems.value.add('vở');\nprint(items.value.length);\n```",
    options: [
      { content: "In `2`, màn hình vẫn hiện `1 món`", correct: true },
      { content: "In `1`, màn hình vẫn hiện `1 món`" },
      { content: "Báo lỗi, vì danh sách trong `ValueNotifier` không sửa được" },
      { content: "In `2`, màn hình hiện `2 món`" },
    ],
  },
  // Lists, navigation & input
  {
    domain: "Lists, navigation & input",
    difficulty: "easy", type: "single_choice",
    stem: "Màn hình A chạy đoạn sau. Ở màn hình B, người dùng nhấn nút gọi `Navigator.pop(context, 'đỏ')`. `color` nhận giá trị gì?\n\n```dart\nfinal color = await Navigator.push<String>(\n  context,\n  MaterialPageRoute(builder: (_) => const ColorPage()),\n);\n```",
    options: [
      { content: "`null`" },
      { content: "`true`" },
      { content: "Một `Route` trỏ tới màn hình B" },
      { content: "`'đỏ'`", correct: true },
    ],
  },
  {
    domain: "Lists, navigation & input",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về `ListView.builder`.",
    options: [
      { content: "Mặc định giữ nguyên `State` của mọi dòng đã cuộn đi xa" },
      { content: "Chỉ build những dòng đang hiện và một số dòng sát đó", correct: true },
      { content: "Build sẵn mọi dòng ngay khi mở màn hình để cuộn mượt hơn" },
      { content: "Không truyền `itemCount` thì danh sách dài vô hạn", correct: true },
    ],
  },
  {
    domain: "Lists, navigation & input",
    difficulty: "easy", type: "single_choice",
    stem: "Form chỉ có một ô như sau. Khi nào `formKey.currentState!.validate()` trả về `true`?\n\n```dart\nTextFormField(\n  validator: (value) => value!.isEmpty ? 'Hãy nhập tên' : null,\n)\n```",
    options: [
      { content: "Khi ô có chữ, vì `null` nghĩa là không có lỗi", correct: true },
      { content: "Không bao giờ, vì `validator` phải trả về `true`" },
      { content: "Khi ô đang trống, vì `validator` trả về một chuỗi" },
      { content: "Luôn luôn, vì `validator` chỉ dùng để hiện chữ" },
    ],
  },
  {
    domain: "Lists, navigation & input",
    difficulty: "medium", type: "single_choice",
    stem: "Từ màn hình A, ứng dụng `push` màn hình B; từ B gọi `pushReplacement` sang màn hình C; ở C gọi `pop`. Người dùng thấy màn hình nào?",
    options: [
      { content: "C" },
      { content: "Màn hình trống" },
      { content: "B" },
      { content: "A", correct: true },
    ],
  },
  {
    domain: "Lists, navigation & input",
    difficulty: "medium", type: "multiple_choice",
    stem: "Màn hình đăng nhập là màn hình duy nhất trong ngăn xếp. Đăng nhập xong thì chuyển sang trang chủ, và nhấn Back không được quay lại màn hình đăng nhập. Chọn các lời gọi đáp ứng được.",
    options: [
      { content: "`Navigator.push(context, homeRoute)`" },
      { content: "`Navigator.pushReplacement(context, homeRoute)`", correct: true },
      { content: "`Navigator.pushAndRemoveUntil(context, homeRoute, (route) => true)`" },
      { content: "`Navigator.pushAndRemoveUntil(context, homeRoute, (route) => false)`", correct: true },
    ],
  },
  {
    domain: "Lists, navigation & input",
    difficulty: "hard", type: "single_choice",
    stem: "Người dùng chạm vào chữ `Mua`. Những gì được in ra?\n\n```dart\nGestureDetector(\n  onTap: () => print('thẻ'),\n  child: Container(\n    color: Colors.white,\n    padding: const EdgeInsets.all(40),\n    child: GestureDetector(\n      onTap: () => print('mua'),\n      child: const Text('Mua'),\n    ),\n  ),\n)\n```",
    options: [
      { content: "mua, thẻ" },
      { content: "mua", correct: true },
      { content: "thẻ, mua" },
      { content: "thẻ" },
    ],
  },
  {
    domain: "Lists, navigation & input",
    difficulty: "hard", type: "single_choice",
    stem: "Người dùng chạm vào góc của ô 200 × 200, cách xa chữ. Điều gì xảy ra?\n\n```dart\nGestureDetector(\n  onTap: () => print('chạm'),\n  child: const SizedBox(\n    width: 200,\n    height: 200,\n    child: Center(child: Text('Mở')),\n  ),\n)\n```",
    options: [
      { content: "Không in gì; thêm `behavior: HitTestBehavior.deferToChild` thì in `chạm`" },
      { content: "Không in gì; thêm `behavior: HitTestBehavior.opaque` thì in `chạm`", correct: true },
      { content: "In `chạm`, vì cả ô 200 × 200 đều thuộc `GestureDetector`" },
      { content: "Báo lỗi, vì `SizedBox` không nhận được cú chạm" },
    ],
  },
  // Async UI
  {
    domain: "Async UI",
    difficulty: "easy", type: "single_choice",
    stem: "`loadName()` mất 2 giây rồi trả về `'An'`. Sau khi mở, màn hình hiện gì?\n\n```dart\nFutureBuilder<String>(\n  future: nameFuture,   // được gán từ loadName() trong initState\n  builder: (context, snapshot) =>\n      snapshot.hasData ? Text(snapshot.data!) : const Text('Đang tải'),\n)\n```",
    options: [
      { content: "`An` ngay lập tức" },
      { content: "Màn hình trống trong 2 giây, rồi hiện `An`" },
      { content: "`Đang tải`, 2 giây sau đổi thành `An`", correct: true },
      { content: "`Đang tải`, và giữ nguyên cho tới khi gọi `setState`" },
    ],
  },
  {
    domain: "Async UI",
    difficulty: "easy", type: "single_choice",
    stem: "Giá cổ phiếu tới qua một `Stream<double>`, mỗi giây vài lần. Widget nào hiện giá mới nhất mà không phải tự viết code đăng ký và huỷ đăng ký?",
    options: [
      { content: "`FutureBuilder`" },
      { content: "`LayoutBuilder`" },
      { content: "`StreamBuilder`", correct: true },
      { content: "`ListView.builder`" },
    ],
  },
  {
    domain: "Async UI",
    difficulty: "medium", type: "single_choice",
    stem: "Màn hình vừa mở, sau đó widget cha làm màn hình này build lại hai lần, cách nhau vài giây. `fetchOrders()` được gọi tổng cộng bao nhiêu lần?\n\n```dart\n@override\nWidget build(BuildContext context) => FutureBuilder(\n      future: fetchOrders(),\n      builder: (context, snapshot) => Text('${snapshot.data ?? '…'}'),\n    );\n```",
    options: [
      { content: "2" },
      { content: "6" },
      { content: "1" },
      { content: "3", correct: true },
    ],
  },
  {
    domain: "Async UI",
    difficulty: "medium", type: "multiple_choice",
    stem: "`future` kết thúc bằng một ngoại lệ, và chưa từng có dữ liệu. `builder` có dòng `if (!snapshot.hasData) return const CircularProgressIndicator();` ở đầu. Chọn các nhận định đúng.",
    options: [
      { content: "Cần xét `snapshot.hasError` trước dòng này để hiện thông báo lỗi", correct: true },
      { content: "`snapshot.hasError` là `true`", correct: true },
      { content: "Vòng tròn tải quay mãi", correct: true },
      { content: "`snapshot.connectionState` vẫn là `ConnectionState.waiting`" },
      { content: "Ngoại lệ được ném ra trong `builder` và làm hỏng cả màn hình" },
    ],
  },
  {
    domain: "Async UI",
    difficulty: "hard", type: "single_choice",
    stem: "Đang hiện hồ sơ của `An`. Người dùng chọn người khác, `profileFuture` được gán bằng một `Future` mới, mất 2 giây và trả về `'Bình'`. Trong 2 giây đó màn hình hiện gì?\n\n```dart\nFutureBuilder<String>(\n  future: profileFuture,\n  builder: (context, snapshot) =>\n      snapshot.hasData ? Text(snapshot.data!) : const Text('Đang tải'),\n)\n```",
    options: [
      { content: "Màn hình trống" },
      { content: "`An`", correct: true },
      { content: "`Đang tải`" },
      { content: "`Bình`" },
    ],
  },
  {
    domain: "Async UI",
    difficulty: "hard", type: "single_choice",
    stem: "Người dùng gõ `a`, nửa giây sau gõ thành `ab`. Tìm `a` mất 3 giây, tìm `ab` mất 1 giây. Sau 5 giây, màn hình hiện kết quả nào?\n\n```dart\nFuture<void> onChanged(String text) async {\n  final found = await search(text);\n  if (!mounted) return;\n  setState(() => results = found);\n}\n```",
    options: [
      { content: "Kết quả của `ab`, vì đó là lần gõ sau cùng" },
      { content: "Kết quả của `ab`, vì `mounted` chặn kết quả cũ" },
      { content: "Kết quả của `a`, vì nó về sau và ghi đè lên", correct: true },
      { content: "Kết quả của cả hai lần tìm gộp lại" },
    ],
  },
  // Testing & performance
  {
    domain: "Testing & performance",
    difficulty: "easy", type: "single_choice",
    stem: "Nút trong test sau tăng số đếm bằng `setState`. Test đỏ ở dòng cuối dù ứng dụng chạy đúng. Cần thêm gì ngay sau `tap`?\n\n```dart\nawait tester.pumpWidget(const MyApp());\nawait tester.tap(find.byIcon(Icons.add));\nexpect(find.text('1'), findsOneWidget);\n```",
    options: [
      { content: "`setState(() {});`" },
      { content: "`await tester.tap(find.text('1'));`" },
      { content: "`await tester.pump();`", correct: true },
      { content: "`await tester.idle();`" },
    ],
  },
  {
    domain: "Testing & performance",
    difficulty: "easy", type: "single_choice",
    stem: "Ứng dụng đang chạy, số đếm ở 7. Lập trình viên đổi màu nền trong `build` rồi nhấn hot reload. Điều gì xảy ra?",
    options: [
      { content: "Màu mới hiện ra, số đếm về 0" },
      { content: "Màu mới hiện ra, số đếm vẫn là 7", correct: true },
      { content: "Màu cũ giữ nguyên cho tới khi khởi động lại ứng dụng" },
      { content: "Màu mới hiện ra, `initState` của mọi widget chạy lại" },
    ],
  },
  {
    domain: "Testing & performance",
    difficulty: "medium", type: "single_choice",
    stem: "Màn hình có một `CircularProgressIndicator` quay mãi. Test gọi `await tester.pumpAndSettle()` sau khi mở màn hình này. Điều gì xảy ra?",
    options: [
      { content: "Test đỏ do quá thời gian chờ, vì luôn còn khung hình mới", correct: true },
      { content: "Hàm trả về sau khi vòng tròn quay hết một vòng" },
      { content: "Hàm trả về ngay, vì không có thao tác nào đang chờ" },
      { content: "Vòng tròn bị gỡ khỏi cây widget để test chạy tiếp" },
    ],
  },
  {
    domain: "Testing & performance",
    difficulty: "medium", type: "single_choice",
    stem: "`Label.build` in ra tên của nó. Màn hình mở lên, rồi `setState` được gọi một lần. Mỗi nhãn được build bao nhiêu lần?\n\n```dart\n@override\nWidget build(BuildContext context) => Column(\n      children: [\n        const Label('A'),\n        Label('B$count'),\n      ],\n    );\n```",
    options: [
      { content: "Nhãn A 1 lần, nhãn B 2 lần", correct: true },
      { content: "Nhãn A 2 lần, nhãn B 2 lần" },
      { content: "Nhãn A 0 lần, nhãn B 2 lần" },
      { content: "Nhãn A 1 lần, nhãn B 1 lần" },
    ],
  },
  {
    domain: "Testing & performance",
    difficulty: "hard", type: "multiple_choice",
    stem: "Một hiệu ứng chạy liên tục làm cả màn hình build lại ở mỗi khung hình, dù chỉ biểu tượng tải đang xoay. Chọn các cách giảm lượng build.",
    options: [
      { content: "Dùng `AnimatedBuilder` quanh biểu tượng và truyền phần không đổi qua tham số `child`", correct: true },
      { content: "Thêm `const` cho các widget con không phụ thuộc vào hiệu ứng", correct: true },
      { content: "Bọc cả màn hình trong `Opacity(opacity: 1)`" },
      { content: "Chuyển `AnimationController` lên widget gốc của ứng dụng rồi `setState` ở đó" },
      { content: "Đưa phần đang xoay vào một widget riêng, tự giữ `AnimationController` và tự `setState`", correct: true },
    ],
  },
  {
    domain: "Testing & performance",
    difficulty: "hard", type: "single_choice",
    stem: "`parse` là hàm thuần tính toán, mất 3 giây. Trên điện thoại, khi đoạn sau chạy thì vòng tròn tải có quay không?\n\n```dart\nFuture<List<Order>> load(String json) async {\n  return parse(json);\n}\n```",
    options: [
      { content: "Có, vì hàm `async` chạy ở luồng khác" },
      { content: "Không; cần chạy `parse` ở isolate khác, ví dụ bằng `compute`", correct: true },
      { content: "Có, vì `Future` nhường cho giao diện sau mỗi khung hình" },
      { content: "Không; cần viết `return await parse(json)` để nhường cho giao diện" },
    ],
  },
];
