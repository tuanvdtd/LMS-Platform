import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 8 câu multiple_choice; 6–7 câu/domain. Kotlin 2.x chạy trên JVM, coroutine dùng kotlinx.coroutines.
// Đáp án có code đã biên dịch và chạy bằng Kotlin 2.4 với kotlinx.coroutines 1.11.
export const KOTLIN: SkillSeedQuestion[] = [
  // Null safety & types
  {
    domain: "Null safety & types",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun main() {\n    val a: String? = null\n    val b: String? = \"\"\n    println(\"${a?.length ?: -1} ${b?.length ?: -1}\")\n}\n```",
    options: [
      { content: "-1 -1" },
      { content: "null 0" },
      { content: "-1 0", correct: true },
      { content: "Ném `NullPointerException`" },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun main() {\n    val x: Any = \"42\"\n    val a = x as? Int\n    val b = (x as String).toIntOrNull()\n    println(\"$a $b\")\n}\n```",
    options: [
      { content: "Ném `ClassCastException`" },
      { content: "null null" },
      { content: "42 42" },
      { content: "null 42", correct: true },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "medium", type: "single_choice",
    stem: "Nhận định nào đúng về đoạn code sau?\n\n```kotlin\nclass User(var nick: String?)\n\nfun show(u: User) {\n    if (u.nick != null) {\n        println(u.nick.length)\n    }\n}\n```",
    options: [
      { content: "Lỗi biên dịch, vì `nick` có thể bị gán lại giữa lúc kiểm tra và lúc đọc", correct: true },
      { content: "Biên dịch được, vì trình biên dịch tự chèn thêm một lần kiểm tra null khi đọc `length`" },
      { content: "Biên dịch được, vì điều kiện `if` đã loại trường hợp `nick` là null" },
      { content: "Lỗi biên dịch, vì thuộc tính kiểu `String?` bắt buộc phải đọc qua toán tử `?.`" },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nclass Repo {\n    lateinit var url: String\n    fun ready() = ::url.isInitialized\n}\n\nfun main() {\n    val r = Repo()\n    print(\"${r.ready()} \")\n    try {\n        print(r.url.length)\n    } catch (e: NullPointerException) {\n        print(\"NPE\")\n    } catch (e: RuntimeException) {\n        print(\"khac\")\n    }\n}\n```",
    options: [
      { content: "Lỗi biên dịch vì `url` chưa được gán trước khi đọc" },
      { content: "false NPE" },
      { content: "false khac", correct: true },
      { content: "false 0" },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "medium", type: "multiple_choice",
    stem: "Cho `val s: String? = readlnOrNull()`. Chọn các biểu thức gán được cho biến khai báo `val n: Int` (chỉ xét lúc biên dịch).",
    options: [
      { content: "`s.orEmpty().length`", correct: true },
      { content: "`s?.length ?: 0`", correct: true },
      { content: "`s?.toInt()`" },
      { content: "`s?.length`" },
      { content: "`s!!.length`", correct: true },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun main() {\n    val a: Int? = 3\n    val b: Int? = null\n    println(\"${a ?: 0 + 10} ${b ?: 0 + 10}\")\n}\n```",
    options: [
      { content: "13 10" },
      { content: "3 0" },
      { content: "13 0" },
      { content: "3 10", correct: true },
    ],
  },
  {
    domain: "Null safety & types",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì (mỗi dòng viết cách nhau bởi dấu `/`)?\n\n```kotlin\nfun save(s: String): String? {\n    println(\"luu $s\")\n    return null\n}\n\nfun main() {\n    val name: String? = \"An\"\n    val r = name?.let { save(it) } ?: \"khong co ten\"\n    println(r)\n}\n```",
    options: [
      { content: "luu An / An" },
      { content: "luu An / khong co ten", correct: true },
      { content: "khong co ten" },
      { content: "luu An / null" },
    ],
  },
  // Functions & lambdas
  {
    domain: "Functions & lambdas",
    difficulty: "easy", type: "multiple_choice",
    stem: "Cho hàm sau. Chọn các lời gọi biên dịch được.\n\n```kotlin\nfun order(item: String, qty: Int = 1, gift: Boolean = false) {}\n```",
    options: [
      { content: "`order(\"Sách\", gift = true)`", correct: true },
      { content: "`order(qty = 2, item = \"Sách\")`", correct: true },
      { content: "`order(\"Sách\", true)`" },
      { content: "`order(qty = 2, gift = true)`" },
    ],
  },
  {
    domain: "Functions & lambdas",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun String.shout() = uppercase() + \"!\"\n\nfun main() {\n    val s = \"hi\"\n    s.shout()\n    println(s)\n}\n```",
    options: [
      { content: "hiHI!" },
      { content: "HI!" },
      { content: "hi", correct: true },
      { content: "Lỗi biên dịch, vì `String` là lớp final nên không thêm hàm được" },
    ],
  },
  {
    domain: "Functions & lambdas",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun scan(xs: List<Int>): String {\n    xs.forEach {\n        if (it == 2) return \"gap 2\"\n        print(\"$it \")\n    }\n    return \"het\"\n}\n\nfun main() = println(scan(listOf(1, 2, 3)))\n```",
    options: [
      { content: "1 het" },
      { content: "1 3 het" },
      { content: "1 gap 2", correct: true },
      { content: "Lỗi biên dịch, vì kiểu trả về của lambda là `Unit` chứ không phải `String`" },
    ],
  },
  {
    domain: "Functions & lambdas",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun main() {\n    val a = mutableListOf(1, 2).apply { add(3) }\n    val b = mutableListOf(1, 2).run { add(3) }\n    val c = mutableListOf(1, 2).also { it.add(3); it.size }\n    println(\"$a $b $c\")\n}\n```",
    options: [
      { content: "[1, 2, 3] true [1, 2, 3]", correct: true },
      { content: "true true 3" },
      { content: "[1, 2, 3] [1, 2, 3] [1, 2, 3]" },
      { content: "[1, 2, 3] true 3" },
    ],
  },
  {
    domain: "Functions & lambdas",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nopen class Shape { open fun kind() = \"shape\" }\nclass Circle : Shape() { override fun kind() = \"circle\" }\n\nfun Shape.label() = \"SHAPE\"\nfun Circle.label() = \"CIRCLE\"\n\nfun show(s: Shape) = println(\"${s.kind()} ${s.label()}\")\n\nfun main() = show(Circle())\n```",
    options: [
      { content: "circle CIRCLE" },
      { content: "shape SHAPE" },
      { content: "Lỗi biên dịch, vì hai hàm `label` trùng tên trong cùng một file" },
      { content: "circle SHAPE", correct: true },
    ],
  },
  {
    domain: "Functions & lambdas",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun main() {\n    val fs = mutableListOf<() -> Int>()\n    var n = 0\n    for (i in 1..3) {\n        n += i\n        fs.add { n * 10 + i }\n    }\n    println(fs.map { it() })\n}\n```",
    options: [
      { content: "[63, 63, 63]" },
      { content: "[11, 32, 63]" },
      { content: "[61, 62, 63]", correct: true },
      { content: "Lỗi biên dịch, vì lambda không được dùng biến `n` đã bị gán lại" },
    ],
  },
  {
    domain: "Functions & lambdas",
    difficulty: "hard", type: "multiple_choice",
    stem: "Chọn các khai báo **không** biên dịch được (xét riêng từng khai báo).",
    options: [
      { content: "`inline fun b(block: () -> Unit) { Thread { block() }.start() }`", correct: true },
      { content: "`inline fun a(block: () -> Unit) { block() }`" },
      { content: "`inline fun c(crossinline block: () -> Unit) { Thread { block() }.start() }`" },
      { content: "`inline fun e(block: () -> Unit) { val saved = block; saved() }`", correct: true },
      { content: "`inline fun d(noinline block: () -> Unit) { Thread(block).start() }`" },
    ],
  },
  // Classes & objects
  {
    domain: "Classes & objects",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\ndata class Point(val x: Int, val y: Int)\n\nfun main() {\n    val a = Point(1, 2)\n    val b = a.copy(y = 2)\n    println(\"${a == b} ${a === b}\")\n}\n```",
    options: [
      { content: "false true" },
      { content: "true false", correct: true },
      { content: "false false" },
      { content: "true true" },
    ],
  },
  {
    domain: "Classes & objects",
    difficulty: "easy", type: "multiple_choice",
    stem: "Cho lớp sau và `val u = User(\"An\", 20, \"Huế\")`. Chọn các dòng **không** biên dịch được khi viết trong `main`.\n\n```kotlin\nclass User(name: String, val age: Int, var city: String)\n```",
    options: [
      { content: "`println(u.age + 1)`" },
      { content: "`println(u.name)`", correct: true },
      { content: "`u.city = \"Đà Nẵng\"`" },
      { content: "`u.age = 21`", correct: true },
    ],
  },
  {
    domain: "Classes & objects",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nclass Counter {\n    companion object { var total = 0 }\n    var own = 0\n    fun hit() { total++; own++ }\n}\n\nfun main() {\n    val a = Counter()\n    val b = Counter()\n    a.hit(); a.hit(); b.hit()\n    println(\"${Counter.total} ${b.own}\")\n}\n```",
    options: [
      { content: "3 1", correct: true },
      { content: "2 1" },
      { content: "3 3" },
      { content: "1 1" },
    ],
  },
  {
    domain: "Classes & objects",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\ndata class Item(val id: Int) {\n    var note = \"\"\n}\n\nfun main() {\n    val a = Item(1).apply { note = \"gấp\" }\n    val b = Item(1)\n    println(\"${a == b} ${a.copy().note == \"gấp\"}\")\n}\n```",
    options: [
      { content: "false false" },
      { content: "true false", correct: true },
      { content: "true true" },
      { content: "false true" },
    ],
  },
  {
    domain: "Classes & objects",
    difficulty: "medium", type: "multiple_choice",
    stem: "Cho đoạn code sau. Chọn các nhận định đúng.\n\n```kotlin\nsealed interface Result\ndata class Ok(val value: Int) : Result\ndata class Err(val msg: String) : Result\ndata object Loading : Result\n\nfun show(r: Result): String = when (r) {\n    is Ok -> \"ok \" + r.value\n    is Err -> r.msg\n    Loading -> \"...\"\n}\n```",
    options: [
      { content: "Một module khác dùng thư viện này có thể tự khai báo thêm lớp cài đặt `Result`" },
      { content: "Trình biên dịch cảnh báo `when` thiếu nhánh `else` vì kết quả của nó được trả về" },
      { content: "Khai báo thêm `data object Empty : Result` thì `show` báo lỗi biên dịch cho tới khi được sửa", correct: true },
      { content: "Nhánh `is Ok` đọc được `r.value` vì `r` đã được tự ép sang kiểu `Ok`", correct: true },
    ],
  },
  {
    domain: "Classes & objects",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nopen class Base {\n    init { print(\"[${label()}] \") }\n    open fun label(): String? = \"base\"\n}\n\nclass Derived : Base() {\n    private val text = \"derived\".lowercase()\n    override fun label(): String? = text\n}\n\nfun main() = println(Derived().label())\n```",
    options: [
      { content: "[base] base" },
      { content: "[derived] derived" },
      { content: "[base] derived" },
      { content: "[null] derived", correct: true },
    ],
  },
  {
    domain: "Classes & objects",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nclass Box(var w: Int) {\n    val a = w * 2\n    val b get() = w * 2\n    val c by lazy { w * 2 }\n}\n\nfun main() {\n    val x = Box(1)\n    x.w = 5\n    print(\"${x.a} ${x.b} ${x.c} / \")\n    x.w = 10\n    print(\"${x.a} ${x.b} ${x.c}\")\n}\n```",
    options: [
      { content: "2 10 10 / 2 20 10", correct: true },
      { content: "2 10 2 / 2 20 2" },
      { content: "2 10 10 / 2 20 20" },
      { content: "10 10 10 / 20 20 20" },
    ],
  },
  // Collections & sequences
  {
    domain: "Collections & sequences",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun main() {\n    val stock = mapOf(\"but\" to 3)\n    println(\"${stock[\"vo\"]} ${stock.getOrDefault(\"vo\", 0)}\")\n}\n```",
    options: [
      { content: "null 0", correct: true },
      { content: "null null" },
      { content: "0 0" },
      { content: "Ném `NoSuchElementException`" },
    ],
  },
  {
    domain: "Collections & sequences",
    difficulty: "easy", type: "multiple_choice",
    stem: "Cho hai khai báo sau. Chọn các dòng **không** biên dịch được (xét riêng từng dòng).\n\n```kotlin\nval xs = listOf(1, 2)\nval ys = mutableListOf(1, 2)\n```",
    options: [
      { content: "`println(xs + 3)`" },
      { content: "`ys += 3`" },
      { content: "`ys[0] = 9`" },
      { content: "`xs.add(3)`", correct: true },
      { content: "`ys = mutableListOf(5)`", correct: true },
    ],
  },
  {
    domain: "Collections & sequences",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun main() {\n    val xs = listOf(1, 2, 3, 4, 5)\n    println(\"${xs.windowed(3).map { it.sum() }} ${xs.chunked(3).map { it.sum() }}\")\n}\n```",
    options: [
      { content: "[6, 9, 12, 9, 5] [6, 9]" },
      { content: "[6, 9] [6, 9, 12]" },
      { content: "[6, 9, 12] [6]" },
      { content: "[6, 9, 12] [6, 9]", correct: true },
    ],
  },
  {
    domain: "Collections & sequences",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun main() {\n    val names = listOf(\"an\", \"ba\", \"bi\", \"ao\")\n    println(names.associateBy { it.first() })\n}\n```",
    options: [
      { content: "{a=an, b=ba}" },
      { content: "Ném `IllegalArgumentException` vì có khoá trùng" },
      { content: "{a=[an, ao], b=[ba, bi]}" },
      { content: "{a=ao, b=bi}", correct: true },
    ],
  },
  {
    domain: "Collections & sequences",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun main() {\n    (1..4).asSequence()\n        .map { print(\"m$it \"); it * it }\n        .filter { print(\"f$it \"); it % 2 == 0 }\n        .first()\n}\n```",
    options: [
      { content: "m1 m2 m3 m4 f1 f4 f9 f16" },
      { content: "m1 m2 f1 f4" },
      { content: "m1 f1 m2 f4 m3 f9 m4 f16" },
      { content: "m1 f1 m2 f4", correct: true },
    ],
  },
  {
    domain: "Collections & sequences",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\ndata class Cart(val items: MutableList<String>)\n\nfun main() {\n    val a = Cart(mutableListOf(\"bút\"))\n    val b = a.copy()\n    val c = a.copy(items = a.items.toMutableList())\n    b.items += \"vở\"\n    println(\"${a.items} ${c.items} ${a == b}\")\n}\n```",
    options: [
      { content: "[bút] [bút] false" },
      { content: "[bút, vở] [bút] true", correct: true },
      { content: "[bút, vở] [bút, vở] true" },
      { content: "Lỗi biên dịch, vì `items` là `val` nên không dùng được `+=`" },
    ],
  },
  {
    domain: "Collections & sequences",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nfun main() {\n    var calls = 0\n    val lazyOnes = listOf(1, 2, 3).asSequence().map { calls++; it * 2 }\n    val eager = listOf(1, 2, 3).map { calls++; it * 2 }\n    print(\"$calls \")\n    lazyOnes.toList()\n    lazyOnes.sum()\n    eager.sum()\n    print(calls)\n}\n```",
    options: [
      { content: "6 12" },
      { content: "6 6" },
      { content: "3 9", correct: true },
      { content: "3 6" },
    ],
  },
  // Generics & delegation
  {
    domain: "Generics & delegation",
    difficulty: "easy", type: "single_choice",
    stem: "Cho hàm sau. Lời gọi nào **không** biên dịch được?\n\n```kotlin\nfun <T : Comparable<T>> bigger(a: T, b: T): T = if (a > b) a else b\n```",
    options: [
      { content: "`bigger('a', 'b')`" },
      { content: "`bigger(listOf(1), listOf(2))`", correct: true },
      { content: "`bigger(\"an\", \"ba\")`" },
      { content: "`bigger(2.5, 1.5)`" },
    ],
  },
  {
    domain: "Generics & delegation",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nval config by lazy { print(\"load \"); 7 }\n\nfun main() {\n    print(\"start \")\n    print(\"$config \")\n    print(\"$config\")\n}\n```",
    options: [
      { content: "start load 7 load 7" },
      { content: "load start 7 7" },
      { content: "start load 7 7", correct: true },
      { content: "start 7 load 7" },
    ],
  },
  {
    domain: "Generics & delegation",
    difficulty: "medium", type: "single_choice",
    stem: "`fun <T> isA(x: Any): Boolean = x is T` báo lỗi biên dịch. Cách khai báo nào biên dịch được và `isA<String>(\"a\")` trả về true, `isA<Int>(\"a\")` trả về false?",
    options: [
      { content: "`fun <reified T> isA(x: Any): Boolean = x is T`" },
      { content: "`inline fun <reified T> isA(x: Any): Boolean = x is T`", correct: true },
      { content: "`fun <T : Any> isA(x: Any): Boolean = x is T`" },
      { content: "`inline fun <T> isA(x: Any): Boolean = x is T`" },
    ],
  },
  {
    domain: "Generics & delegation",
    difficulty: "medium", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nimport kotlin.properties.Delegates\n\nclass Auction {\n    var price: Int by Delegates.vetoable(10) { _, old, new -> new > old }\n}\n\nfun main() {\n    val a = Auction()\n    for (p in listOf(15, 12, 20)) {\n        a.price = p\n        print(\"${a.price} \")\n    }\n}\n```",
    options: [
      { content: "15 15 20", correct: true },
      { content: "15 12 20" },
      { content: "10 15 20" },
      { content: "15 rồi ném ngoại lệ ở lần gán 12" },
    ],
  },
  {
    domain: "Generics & delegation",
    difficulty: "hard", type: "multiple_choice",
    stem: "Cho `open class Animal` và `class Dog : Animal()`. Chọn các khai báo biên dịch được.",
    options: [
      { content: "`val e: (Animal) -> Unit = { x: Dog -> println(x) }`" },
      { content: "`val a: List<Animal> = listOf<Dog>()`", correct: true },
      { content: "`val d: (Dog) -> Unit = { x: Animal -> println(x) }`", correct: true },
      { content: "`val b: MutableList<Animal> = mutableListOf<Dog>()`" },
      { content: "`val c: MutableList<out Animal> = mutableListOf<Dog>()`", correct: true },
    ],
  },
  {
    domain: "Generics & delegation",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\ninterface Printer {\n    fun text(): String\n    fun show()\n}\n\nclass Real : Printer {\n    override fun text() = \"real\"\n    override fun show() = print(text() + \" \")\n}\n\nclass Wrap(p: Printer) : Printer by p {\n    override fun text() = \"wrap\"\n}\n\nfun main() {\n    val w = Wrap(Real())\n    w.show()\n    print(w.text())\n}\n```",
    options: [
      { content: "real wrap", correct: true },
      { content: "real real" },
      { content: "Lỗi biên dịch, vì `Wrap` chưa cài đặt hàm `show`" },
      { content: "wrap wrap" },
    ],
  },
  // Coroutines & Flow
  {
    domain: "Coroutines & Flow",
    difficulty: "easy", type: "single_choice",
    stem: "Cho `suspend fun load(): String`. Hàm nào biên dịch được?",
    options: [
      { content: "`fun a(): String = load()`" },
      { content: "`suspend fun c(): String = load()`", correct: true },
      { content: "`fun d(): String = synchronized(Any()) { load() }`" },
      { content: "`fun b() = Thread { load() }.start()`" },
    ],
  },
  {
    domain: "Coroutines & Flow",
    difficulty: "easy", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nimport kotlinx.coroutines.*\n\nfun main() {\n    runBlocking {\n        launch {\n            delay(100)\n            print(\"A \")\n        }\n        print(\"B \")\n    }\n    print(\"C\")\n}\n```",
    options: [
      { content: "B C" },
      { content: "B A C", correct: true },
      { content: "A B C" },
      { content: "B C A" },
    ],
  },
  {
    domain: "Coroutines & Flow",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn sau chạy trong `runBlocking`. Dòng `println` in ra sau khoảng bao lâu kể từ lúc bắt đầu?\n\n```kotlin\nval a = async { delay(300); 1 }.await()\nval b = async { delay(500); 2 }\nval c = async { delay(400); 3 }\nprintln(a + b.await() + c.await())\n```",
    options: [
      { content: "500 ms" },
      { content: "1200 ms" },
      { content: "800 ms", correct: true },
      { content: "700 ms" },
    ],
  },
  {
    domain: "Coroutines & Flow",
    difficulty: "medium", type: "multiple_choice",
    stem: "Coroutine sau không dừng dù đã gọi `job.cancel()`, vì `work()` là hàm tính toán thường, không có điểm treo. Chọn các thay đổi làm nó dừng được.\n\n```kotlin\nval job = scope.launch(Dispatchers.Default) {\n    while (true) {\n        work()\n    }\n}\n```",
    options: [
      { content: "Đổi `while (true)` thành `while (isActive)`", correct: true },
      { content: "Đổi `job.cancel()` thành `job.cancelAndJoin()`" },
      { content: "Gọi `ensureActive()` ở đầu mỗi vòng lặp", correct: true },
      { content: "Bọc vòng lặp trong `try { … } finally { … }`" },
      { content: "Gọi `yield()` sau mỗi lần `work()`", correct: true },
    ],
  },
  {
    domain: "Coroutines & Flow",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nimport kotlinx.coroutines.*\n\nfun main() = runBlocking {\n    val r = try {\n        coroutineScope {\n            launch { delay(300); print(\"A \") }\n            launch { delay(50); throw IllegalStateException() }\n            print(\"B \")\n        }\n        \"xong\"\n    } catch (e: IllegalStateException) {\n        \"loi\"\n    }\n    print(r)\n}\n```",
    options: [
      { content: "B A loi" },
      { content: "B A xong" },
      { content: "B loi", correct: true },
      { content: "B xong" },
    ],
  },
  {
    domain: "Coroutines & Flow",
    difficulty: "hard", type: "single_choice",
    stem: "Chương trình sau in ra gì?\n\n```kotlin\nimport kotlinx.coroutines.flow.*\nimport kotlinx.coroutines.runBlocking\n\nfun main() = runBlocking {\n    val f = flow {\n        print(\"start \")\n        for (i in 1..3) emit(i)\n    }.map { print(\"m$it \"); it * 10 }\n    print(\"ready \")\n    print(\"${f.first()} \")\n    print(f.take(2).toList())\n}\n```",
    options: [
      { content: "ready start m1 m2 m3 10 start m1 m2 m3 [10, 20]" },
      { content: "ready start m1 10 start m1 m2 [10, 20]", correct: true },
      { content: "start m1 m2 m3 ready 10 [10, 20]" },
      { content: "ready start m1 10 m2 m3 [20, 30]" },
    ],
  },
];
