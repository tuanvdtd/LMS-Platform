import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 15 medium · 12 hard; 8 câu multiple_choice; 6–7 câu/domain. Java 21, Spring Framework 7, chạy bằng Spring Boot 4 với cấu hình mặc định.
// Đáp án về hành vi đã chạy thật bằng Spring Framework 7.0.11, Spring Boot 4.1.3, H2.
// OrderService
// PointService
// OrderService
// AuditService
// MailService
export const SPRING_FRAMEWORK: SkillSeedQuestion[] = [
  // IoC container & beans
  {
    domain: "IoC container & beans",
    difficulty: "easy", type: "single_choice",
    stem: "`OrderRepository` là một bean. Ứng dụng khởi động với lớp sau thì điều gì xảy ra?\n\n```java\n@Service\npublic class OrderService {\n    private final OrderRepository repo;\n\n    public OrderService(OrderRepository repo) {\n        this.repo = repo;\n    }\n}\n```",
    options: [
      { content: "Không khởi động được, vì constructor thiếu `@Autowired`" },
      { content: "`OrderService` được tạo nhưng `repo` là `null`" },
      { content: "`OrderService` được tạo và nhận bean `OrderRepository`", correct: true },
      { content: "Không khởi động được, vì bean phải có constructor không tham số" },
    ],
  },
  {
    domain: "IoC container & beans",
    difficulty: "easy", type: "single_choice",
    stem: "`TaxRepository` là một bean. Đoạn code dùng `PriceService` như sau chạy trong một controller thì cho kết quả gì?\n\n```java\n@Service\npublic class PriceService {\n    @Autowired\n    private TaxRepository tax;\n\n    public long total(long price) {\n        return price + tax.find(price);\n    }\n}\n```\n\n```java\nPriceService service = new PriceService();\nservice.total(100_000);\n```",
    options: [
      { content: "Trả về giá đã cộng thuế" },
      { content: "Trả về `100_000`" },
      { content: "Ném `NoSuchBeanDefinitionException`" },
      { content: "Ném `NullPointerException`", correct: true },
    ],
  },
  {
    domain: "IoC container & beans",
    difficulty: "medium", type: "multiple_choice",
    stem: "`MomoGateway` và `VnpayGateway` đều gắn `@Component` và cùng cài đặt `PaymentGateway`. Lớp sau làm ứng dụng không khởi động được. Chọn các cách sửa giúp ứng dụng chạy và `PaymentService` dùng MoMo.\n\n```java\n@Service\npublic class PaymentService {\n    public PaymentService(PaymentGateway gateway) { /* … */ }\n}\n```",
    options: [
      { content: "Thêm `@Order(1)` vào lớp `MomoGateway`" },
      { content: "Thêm `@Primary` vào lớp `MomoGateway`", correct: true },
      { content: "Sửa tham số thành `@Qualifier(\"momoGateway\") PaymentGateway gateway`", correct: true },
      { content: "Đổi kiểu của tham số thành `MomoGateway`", correct: true },
      { content: "Thêm `@Lazy` vào lớp `VnpayGateway`" },
    ],
  },
  {
    domain: "IoC container & beans",
    difficulty: "medium", type: "single_choice",
    stem: "Gọi `next()` hai lần trên cùng một bean `TicketService` in ra gì?\n\n```java\n@Component\n@Scope(\"prototype\")\npublic class Counter {\n    private int value = 0;\n    public int increment() { return ++value; }\n}\n\n@Service\npublic class TicketService {\n    private final Counter counter;\n    public TicketService(Counter counter) { this.counter = counter; }\n    public void next() { System.out.println(counter.increment()); }\n}\n```",
    options: [
      { content: "1 rồi 2", correct: true },
      { content: "Không in gì, vì singleton không nhận được bean prototype" },
      { content: "0 rồi 1" },
      { content: "1 rồi 1" },
    ],
  },
  {
    domain: "IoC container & beans",
    difficulty: "medium", type: "single_choice",
    stem: "Ứng dụng có ba bean cùng cài đặt `DiscountRule`. Một bean khác nhận chúng qua constructor như dưới đây. `rules` chứa gì?\n\n```java\n@Component @Order(3) class VipRule implements DiscountRule { }\n@Component @Order(1) class CouponRule implements DiscountRule { }\n@Component @Order(2) class SeasonRule implements DiscountRule { }\n\n@Service\nclass PriceService {\n    PriceService(List<DiscountRule> rules) { /* … */ }\n}\n```",
    options: [
      { content: "`CouponRule`, `SeasonRule`, `VipRule` theo đúng thứ tự này", correct: true },
      { content: "Danh sách rỗng, vì không có bean nào kiểu `List`" },
      { content: "Không khởi động được, vì có ba bean cùng kiểu" },
      { content: "Chỉ `CouponRule`, vì nó có thứ tự nhỏ nhất" },
    ],
  },
  {
    domain: "IoC container & beans",
    difficulty: "hard", type: "single_choice",
    stem: "`OrderService` và `InvoiceService` nhận nhau qua constructor nên ứng dụng Spring Boot không khởi động được. Giữ nguyên cấu hình mặc định, thay đổi nào giúp ứng dụng khởi động?",
    options: [
      { content: "Thêm `@DependsOn(\"invoiceService\")` vào `OrderService`" },
      { content: "Chuyển cả hai sang inject qua field bằng `@Autowired`" },
      { content: "Thêm `@Primary` vào cả hai lớp" },
      { content: "Thêm `@Lazy` vào tham số `InvoiceService` trong constructor của `OrderService`", correct: true },
    ],
  },
  {
    domain: "IoC container & beans",
    difficulty: "hard", type: "single_choice",
    stem: "`Report` là bean prototype, `Cache` là bean singleton; cả hai có một phương thức gắn `@PreDestroy` in ra tên lớp. Đoạn sau in ra gì?\n\n```java\ncontext.getBean(Cache.class);\ncontext.getBean(Report.class);\ncontext.getBean(Report.class);\ncontext.close();\n```",
    options: [
      { content: "`Cache` một lần, `Report` một lần" },
      { content: "`Cache` một lần", correct: true },
      { content: "`Cache` một lần, `Report` hai lần" },
      { content: "Không in gì" },
    ],
  },
  // Configuration & profiles
  {
    domain: "Configuration & profiles",
    difficulty: "easy", type: "single_choice",
    stem: "Lớp `vn.shop.web.ShopApplication` gắn `@SpringBootApplication`. Lớp `vn.shop.billing.BillingService` gắn `@Service` và được một controller trong `vn.shop.web` nhận qua constructor. Ứng dụng khởi động thì điều gì xảy ra?",
    options: [
      { content: "Chạy bình thường, vì hai package có chung tiền tố `vn.shop`" },
      { content: "Chạy bình thường, nhưng controller nhận `null`" },
      { content: "Chạy bình thường, vì `@Service` được tìm trong toàn bộ classpath" },
      { content: "Dừng với lỗi thiếu bean `BillingService`", correct: true },
    ],
  },
  {
    domain: "Configuration & profiles",
    difficulty: "easy", type: "single_choice",
    stem: "Ứng dụng chạy với `spring.profiles.active=prod`. Bean nào được tạo?\n\n```java\n@Component @Profile(\"dev\")  class FakeMailer implements Mailer { }\n@Component @Profile(\"!dev\") class SmtpMailer implements Mailer { }\n```",
    options: [
      { content: "Chỉ `SmtpMailer`", correct: true },
      { content: "Chỉ `FakeMailer`" },
      { content: "Cả hai" },
      { content: "Không bean nào, vì không lớp nào ghi `prod`" },
    ],
  },
  {
    domain: "Configuration & profiles",
    difficulty: "medium", type: "single_choice",
    stem: "Ứng dụng chạy với profile `prod`. Trường `timeout` sau nhận giá trị nào?\n\n```java\n@Value(\"${app.timeout:5}\")\nprivate int timeout;\n```\n\n```properties\n# application.properties\napp.timeout=10\n```\n\n```properties\n# application-prod.properties\napp.timeout=20\n```\n\n```bash\nexport APP_TIMEOUT=60\njava -jar app.jar --spring.profiles.active=prod\n```",
    options: [
      { content: "5" },
      { content: "10" },
      { content: "20" },
      { content: "60", correct: true },
    ],
  },
  {
    domain: "Configuration & profiles",
    difficulty: "medium", type: "multiple_choice",
    stem: "Ứng dụng chạy với `spring.profiles.active=prod,eu`. Chọn các khai báo làm cho bean được tạo.",
    options: [
      { content: "`@Profile({\"dev\", \"eu\"})`", correct: true },
      { content: "`@Profile(\"prod & !eu\")`" },
      { content: "`@Profile(\"prod\")`", correct: true },
      { content: "`@Profile(\"default\")`" },
      { content: "`@Profile(\"!dev\")`", correct: true },
    ],
  },
  {
    domain: "Configuration & profiles",
    difficulty: "medium", type: "single_choice",
    stem: "`application.properties` không có dòng nào bắt đầu bằng `mail.`. Record sau đã được đăng ký và Hibernate Validator có trong classpath. Điều gì xảy ra?\n\n```java\n@Validated\n@ConfigurationProperties(\"mail\")\npublic record MailProperties(@NotBlank String host, @DefaultValue(\"25\") int port) { }\n```",
    options: [
      { content: "Ứng dụng dừng ngay lúc khởi động và báo `mail.host` không hợp lệ", correct: true },
      { content: "Ứng dụng chạy nhưng bỏ qua, không tạo bean `MailProperties`" },
      { content: "Ứng dụng chạy, `host` là chuỗi rỗng và `port` là 25" },
      { content: "Ứng dụng chạy, `host` là `null`, lỗi chỉ xuất hiện khi gửi thư" },
    ],
  },
  {
    domain: "Configuration & profiles",
    difficulty: "hard", type: "single_choice",
    stem: "Chữ `tạo pool` được in bao nhiêu lần khi ứng dụng khởi động? Nếu đổi thành `@Configuration(proxyBeanMethods = false)` thì bao nhiêu lần?\n\n```java\n@Configuration\npublic class DbConfig {\n    @Bean\n    Pool pool() {\n        System.out.println(\"tạo pool\");\n        return new Pool();\n    }\n\n    @Bean\n    OrderDao orderDao() { return new OrderDao(pool()); }\n\n    @Bean\n    UserDao userDao() { return new UserDao(pool()); }\n}\n```",
    options: [
      { content: "1 lần; đổi rồi vẫn 1 lần" },
      { content: "1 lần; đổi rồi thành 3 lần", correct: true },
      { content: "1 lần; đổi rồi thành 2 lần" },
      { content: "3 lần; đổi rồi thành 1 lần" },
    ],
  },
  {
    domain: "Configuration & profiles",
    difficulty: "hard", type: "single_choice",
    stem: "Chạy với profile `prod`, `hosts` trong lớp gắn `@ConfigurationProperties(\"app\")` nhận giá trị nào?\n\n```yaml\n# application.yml\napp:\n  hosts:\n    - a.vn\n    - b.vn\n    - c.vn\n```\n\n```yaml\n# application-prod.yml\napp:\n  hosts:\n    - x.vn\n```",
    options: [
      { content: "`[a.vn, b.vn, c.vn]`" },
      { content: "`[a.vn, b.vn, c.vn, x.vn]`" },
      { content: "`[x.vn]`", correct: true },
      { content: "`[x.vn, b.vn, c.vn]`" },
    ],
  },
  // Spring MVC & REST
  {
    domain: "Spring MVC & REST",
    difficulty: "easy", type: "single_choice",
    stem: "Phương thức sau cần nhận được request `GET /products/7?currency=VND`. Điền gì vào hai chỗ trống, theo thứ tự?\n\n```java\n@GetMapping(\"/products/{id}\")\npublic Product find(____ long id, ____ String currency) { /* … */ }\n```",
    options: [
      { content: "`@PathVariable` và `@RequestBody`" },
      { content: "`@RequestBody` và `@RequestParam`" },
      { content: "`@PathVariable` và `@RequestParam`", correct: true },
      { content: "`@RequestParam` và `@PathVariable`" },
    ],
  },
  {
    domain: "Spring MVC & REST",
    difficulty: "easy", type: "single_choice",
    stem: "Một `@RestController` có hai phương thức sau. `GET /products/top` trả về gì?\n\n```java\n@GetMapping(\"/products/{id}\")\npublic String byId(@PathVariable String id) { return \"sản phẩm \" + id; }\n\n@GetMapping(\"/products/top\")\npublic String top() { return \"bán chạy\"; }\n```",
    options: [
      { content: "`sản phẩm top`" },
      { content: "Ứng dụng không khởi động được, vì trùng đường dẫn" },
      { content: "`bán chạy`", correct: true },
      { content: "Lỗi 500, vì hai phương thức cùng khớp" },
    ],
  },
  {
    domain: "Spring MVC & REST",
    difficulty: "medium", type: "single_choice",
    stem: "Client gửi `POST /orders` với body `{\"quantity\": -5}`. Điều gì xảy ra?\n\n```java\npublic record CreateOrder(@Min(1) int quantity) { }\n\n@PostMapping(\"/orders\")\npublic String create(@RequestBody CreateOrder body) {\n    return \"số lượng \" + body.quantity();\n}\n```",
    options: [
      { content: "Trả về 500, vì không có chỗ nào xử lý lỗi kiểm tra" },
      { content: "Trả về `số lượng -5`, vì tham số chưa gắn `@Valid`", correct: true },
      { content: "Trả về 400, vì `quantity` vi phạm `@Min(1)`" },
      { content: "Trả về `số lượng 1`, vì giá trị được nâng lên mức tối thiểu" },
    ],
  },
  {
    domain: "Spring MVC & REST",
    difficulty: "medium", type: "multiple_choice",
    stem: "Controller sau chạy với cấu hình mặc định, không có lớp xử lý lỗi riêng. Chọn các request nhận về mã 400.\n\n```java\npublic record CreateOrder(@NotBlank String sku, @Min(1) int quantity) { }\n\n@PostMapping(\"/orders\")\npublic String create(@Valid @RequestBody CreateOrder body) { return \"ok\"; }\n```",
    options: [
      { content: "`POST /orders`, JSON `{\"sku\": \"A1\", \"quantity\": 2, \"note\": \"gấp\"}`" },
      { content: "`POST /orders`, body `sku=A1` với `Content-Type: text/plain`" },
      { content: "`POST /orders`, JSON `{\"sku\": \"\", \"quantity\": 2}`", correct: true },
      { content: "`POST /orders`, JSON `{\"sku\": \"A1\", \"quantity\": \"hai\"}`", correct: true },
      { content: "`POST /orders`, `Content-Type: application/json` và body rỗng", correct: true },
    ],
  },
  {
    domain: "Spring MVC & REST",
    difficulty: "easy", type: "single_choice",
    stem: "`OutOfStockException` kế thừa `BusinessException`, lớp này kế thừa `RuntimeException`. Controller ném `OutOfStockException` thì client nhận mã nào?\n\n```java\n@RestControllerAdvice\npublic class ApiErrors {\n    @ExceptionHandler(RuntimeException.class)\n    ResponseEntity<String> any(RuntimeException e) { return ResponseEntity.status(503).body(\"lỗi\"); }\n\n    @ExceptionHandler(BusinessException.class)\n    ResponseEntity<String> business(BusinessException e) { return ResponseEntity.status(409).body(\"xung đột\"); }\n}\n```",
    options: [
      { content: "503" },
      { content: "409", correct: true },
      { content: "400" },
      { content: "500" },
    ],
  },
  {
    domain: "Spring MVC & REST",
    difficulty: "hard", type: "single_choice",
    stem: "Ứng dụng có một `@RestControllerAdvice` xử lý `RuntimeException` và trả về mã 422. Một servlet `Filter` tự viết ném `IllegalStateException` trước khi gọi `chain.doFilter(...)`. Client nhận được gì?",
    options: [
      { content: "Mã 200 với body rỗng, vì filter chưa ghi gì vào response" },
      { content: "Mã 500, vì ngoại lệ nằm ngoài phạm vi của advice", correct: true },
      { content: "Mã 422, vì `IllegalStateException` là một `RuntimeException`" },
      { content: "Mã 404, vì request chưa tới được controller nào" },
    ],
  },
  {
    domain: "Spring MVC & REST",
    difficulty: "hard", type: "single_choice",
    stem: "Không có lớp xử lý lỗi riêng. `GET /products` (không có tham số `page`) tới phương thức sau cho kết quả gì?\n\n```java\n@GetMapping(\"/products\")\npublic String list(@RequestParam(required = false) int page) {\n    return \"trang \" + page;\n}\n```",
    options: [
      { content: "Mã 500, vì không đổi được `null` sang `int`", correct: true },
      { content: "Trả về `trang 0`" },
      { content: "Trả về `trang null`" },
      { content: "Mã 400, vì thiếu tham số `page`" },
    ],
  },
  // Data access & transactions
  {
    domain: "Data access & transactions",
    difficulty: "easy", type: "single_choice",
    stem: "`save()` ghi một dòng vào cơ sở dữ liệu. Sau khi gọi `place()` từ một controller, bảng `orders` có thêm bao nhiêu dòng?\n\n```java\n@Transactional\npublic void place() {\n    orderRepository.save(new Order(\"A\"));\n    if (true) throw new IllegalStateException(\"hết hàng\");\n    orderRepository.save(new Order(\"B\"));\n}\n```",
    options: [
      { content: "0", correct: true },
      { content: "2" },
      { content: "1" },
      { content: "1, nhưng ở trạng thái chờ commit" },
    ],
  },
  {
    domain: "Data access & transactions",
    difficulty: "easy", type: "single_choice",
    stem: "Dự án dùng Spring Data JPA và có interface sau. Cần làm gì thêm để gọi được `findByStatusAndTotalGreaterThan(\"PAID\", 100)`?\n\n```java\npublic interface OrderRepository extends JpaRepository<Order, Long> {\n    List<Order> findByStatusAndTotalGreaterThan(String status, long total);\n}\n```",
    options: [
      { content: "Thêm `@Query` chứa câu JPQL tương ứng" },
      { content: "Viết một lớp gắn `@Repository` cài đặt phương thức này" },
      { content: "Không cần gì thêm, truy vấn được sinh từ tên phương thức", correct: true },
      { content: "Viết câu SQL tương ứng trong `application.properties`" },
    ],
  },
  {
    domain: "Data access & transactions",
    difficulty: "medium", type: "multiple_choice",
    stem: "Các phương thức sau nằm trong một bean và được gọi từ bean khác; mỗi phương thức đã ghi một dòng trước khi tới đoạn mô tả. Chọn các trường hợp dòng đó bị rollback.",
    options: [
      { content: "`@Transactional`, phương thức ném `IOException` ra ngoài" },
      { content: "`@Transactional`, phương thức ném `IllegalArgumentException` ra ngoài", correct: true },
      { content: "`@Transactional`, phương thức ném `OutOfMemoryError` ra ngoài", correct: true },
      { content: "`@Transactional(rollbackFor = IOException.class)`, phương thức ném `IOException` ra ngoài", correct: true },
      { content: "`@Transactional`, phương thức tự ném `IllegalStateException` rồi tự `catch` và ghi log" },
    ],
  },
  {
    domain: "Data access & transactions",
    difficulty: "medium", type: "single_choice",
    stem: "Đơn số 7 đang có trạng thái `NEW`. Sau khi một bean khác gọi `pay(7L)`, trạng thái của đơn trong cơ sở dữ liệu là gì?\n\n```java\n@Transactional\npublic void pay(Long id) {\n    Order order = orderRepository.findById(id).orElseThrow();\n    order.setStatus(\"PAID\");\n}\n```",
    options: [
      { content: "`PAID`, vì `setStatus` gửi ngay câu `UPDATE` xuống cơ sở dữ liệu" },
      { content: "`NEW`, vì `findById` trả về một bản sao của entity" },
      { content: "`PAID`, vì thay đổi trên entity được ghi khi transaction commit", correct: true },
      { content: "`NEW`, vì chưa gọi `orderRepository.save(order)`" },
    ],
  },
  {
    domain: "Data access & transactions",
    difficulty: "medium", type: "single_choice",
    stem: "`Order.items` là quan hệ `@OneToMany` với fetch mặc định. Bảng có 20 đơn, mỗi đơn có vài món; không cấu hình batch hay fetch join. Đoạn sau chạy trong một transaction gửi bao nhiêu câu `SELECT`?\n\n```java\nfor (Order order : orderRepository.findAll()) {\n    total += order.getItems().size();\n}\n```",
    options: [
      { content: "1" },
      { content: "21", correct: true },
      { content: "20" },
      { content: "2" },
    ],
  },
  {
    domain: "Data access & transactions",
    difficulty: "hard", type: "single_choice",
    stem: "`OrderService.place()` và `PointService.add()` nằm ở hai bean, đều gắn `@Transactional` mặc định. Một controller gọi `place()`. Kết quả là gì?\n\n```java\n@Transactional\npublic void place() {\n    orderRepository.save(new Order(\"A\"));\n    try {\n        pointService.add();\n    } catch (RuntimeException e) {\n        log.warn(\"bỏ qua lỗi tích điểm\");\n    }\n}\n\n@Transactional\npublic void add() { throw new IllegalStateException(\"lỗi điểm\"); }\n```",
    options: [
      { content: "Đơn không được lưu, `place()` kết thúc bình thường" },
      { content: "Đơn được lưu, `place()` kết thúc bình thường" },
      { content: "Đơn được lưu, nhưng `place()` ném `IllegalStateException`" },
      { content: "Đơn không được lưu, `place()` ném `UnexpectedRollbackException`", correct: true },
    ],
  },
  {
    domain: "Data access & transactions",
    difficulty: "hard", type: "single_choice",
    stem: "Ba repository ghi vào ba bảng khác nhau. `AuditService` và `MailService` là hai bean riêng. Sau khi controller gọi `place()`, những bảng nào có thêm dòng?\n\n```java\n@Transactional\npublic void place() {\n    orderRepository.save(new Order(\"A\"));\n    auditService.write();\n    mailService.enqueue();\n    throw new IllegalStateException();\n}\n\n@Transactional(propagation = Propagation.REQUIRES_NEW)\npublic void write() { auditRepository.save(new Audit()); }\n\n@Transactional\npublic void enqueue() { mailRepository.save(new Mail()); }\n```",
    options: [
      { content: "Cả ba bảng" },
      { content: "Chỉ bảng của `AuditService`", correct: true },
      { content: "Bảng của `AuditService` và bảng của `MailService`" },
      { content: "Không bảng nào" },
    ],
  },
  // AOP & proxies
  {
    domain: "AOP & proxies",
    difficulty: "easy", type: "single_choice",
    stem: "Advice sau áp dụng cho `PriceService.find()`, phương thức này trả về `Price`. Controller gọi `priceService.find(7)` thì điều gì xảy ra?\n\n```java\n@Around(\"execution(* vn.shop.PriceService.find(..))\")\npublic Object log(ProceedingJoinPoint point) {\n    System.out.println(\"gọi \" + point.getSignature().getName());\n    return null;\n}\n```",
    options: [
      { content: "Ném ngoại lệ, vì advice không gọi `proceed()`" },
      { content: "In `gọi find`, rồi `find()` chạy và controller nhận được giá" },
      { content: "In `gọi find`, `find()` không chạy, controller nhận `null`", correct: true },
      { content: "`find()` chạy trước, rồi in `gọi find`, controller nhận `null`" },
    ],
  },
  {
    domain: "AOP & proxies",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn những nhu cầu hợp với AOP.",
    options: [
      { content: "Ghi lại thời gian chạy của mọi phương thức trong tầng service", correct: true },
      { content: "Kiểm tra quyền ở mọi phương thức gắn annotation `@AdminOnly`", correct: true },
      { content: "Tính phí giao hàng theo cân nặng của đơn" },
      { content: "Mở và đóng transaction quanh các phương thức có đánh dấu", correct: true },
      { content: "Chuyển một `Order` thành `OrderResponse`" },
    ],
  },
  {
    domain: "AOP & proxies",
    difficulty: "medium", type: "multiple_choice",
    stem: "`@EnableAsync` đã bật, `Mailer` là một bean. Chọn các lời gọi làm cho thân `send()` chạy ở luồng khác.\n\n```java\n@Component\npublic class Mailer {\n    @Autowired @Lazy\n    private Mailer self;\n\n    @Async\n    public void send(String to) { /* … */ }\n\n    public void sendDirect(String to) { send(to); }\n    public void sendViaSelf(String to) { self.send(to); }\n}\n```",
    options: [
      { content: "Một bean khác nhận `Mailer` qua constructor rồi gọi `mailer.sendViaSelf(\"an\")`", correct: true },
      { content: "Một bean khác nhận `Mailer` qua constructor rồi gọi `mailer.sendDirect(\"an\")`" },
      { content: "Một bean khác nhận `Mailer` qua constructor rồi gọi `mailer.send(\"an\")`", correct: true },
      { content: "Một bean khác gọi `new Mailer().send(\"an\")`" },
    ],
  },
  {
    domain: "AOP & proxies",
    difficulty: "medium", type: "multiple_choice",
    stem: "Một aspect có đủ các advice sau cùng áp dụng cho `pay()`. Lần này `pay()` ném `IllegalStateException`. Chọn những phần được chạy.",
    options: [
      { content: "`@Before`", correct: true },
      { content: "`@AfterThrowing`", correct: true },
      { content: "Các dòng nằm sau `point.proceed()` trong `@Around` không có `try`" },
      { content: "`@AfterReturning`" },
      { content: "`@After`", correct: true },
    ],
  },
  {
    domain: "AOP & proxies",
    difficulty: "hard", type: "single_choice",
    stem: "Controller nhận `ReportService` qua constructor rồi gọi `count()`. Bảng đang có 12 dòng. Điều gì xảy ra?\n\n```java\n@Service\npublic class ReportService {\n    private final ReportRepository repo;\n\n    public ReportService(ReportRepository repo) { this.repo = repo; }\n\n    @Transactional\n    public void rebuild() { /* … */ }\n\n    public final long count() { return repo.count(); }\n}\n```",
    options: [
      { content: "Ném `NullPointerException`, vì `repo` trên proxy là `null`", correct: true },
      { content: "Trả về 12" },
      { content: "Ném ngoại lệ vì `count()` chạy ngoài transaction" },
      { content: "Ứng dụng không khởi động được, vì lớp có phương thức `final`" },
    ],
  },
  {
    domain: "AOP & proxies",
    difficulty: "hard", type: "single_choice",
    stem: "`RetryAspect` gọi lại `proceed()` tối đa 3 lần khi có ngoại lệ, và gắn `@Order(1)`; transaction giữ thứ tự mặc định. `pay()` gắn `@Transactional`, ghi một dòng rồi ném `IllegalStateException` ở lần chạy đầu; lần thứ hai ghi một dòng và chạy trọn vẹn. Sau một lời gọi `pay()` từ bean khác, kết quả là gì?",
    options: [
      { content: "Hai transaction, hai dòng được ghi" },
      { content: "Một transaction, hai dòng được ghi" },
      { content: "Hai transaction, một dòng được ghi", correct: true },
      { content: "Một transaction, không dòng nào được ghi" },
    ],
  },
  // Testing
  {
    domain: "Testing",
    difficulty: "easy", type: "single_choice",
    stem: "`DiscountCalculator` chỉ tính toán trên tham số, constructor nhận một interface `RateSource`. Cách nào cho bộ test chạy nhanh nhất mà vẫn kiểm được phép tính?",
    options: [
      { content: "`@SpringBootTest` rồi `@Autowired DiscountCalculator`" },
      { content: "`@DataJpaTest` rồi nạp sẵn tỉ lệ giảm vào H2" },
      { content: "`@WebMvcTest` rồi gọi API tính giá qua `MockMvc`" },
      { content: "`new DiscountCalculator(code -> 10)` ngay trong test", correct: true },
    ],
  },
  {
    domain: "Testing",
    difficulty: "easy", type: "single_choice",
    stem: "Bảng `orders` trống trước khi chạy. Hai test chạy lần lượt `a` rồi `b`. `b` in ra gì?\n\n```java\n@SpringBootTest\n@Transactional\nclass OrderTest {\n    @Autowired OrderRepository repo;\n\n    @Test void a() { repo.save(new Order(\"A\")); }\n    @Test void b() { System.out.println(repo.count()); }\n}\n```",
    options: [
      { content: "0", correct: true },
      { content: "2" },
      { content: "Lỗi, vì không có transaction nào đang mở" },
      { content: "1" },
    ],
  },
  {
    domain: "Testing",
    difficulty: "medium", type: "multiple_choice",
    stem: "Test gắn `@WebMvcTest(OrderController.class)`, không khai báo gì thêm; `OrderController` không phụ thuộc bean nào khác. Chọn những thứ có trong application context của test.",
    options: [
      { content: "`OrderRepository`, một `JpaRepository`" },
      { content: "`ApiErrors`, gắn `@RestControllerAdvice`", correct: true },
      { content: "`OrderService`, gắn `@Service`" },
      { content: "`MockMvc`", correct: true },
      { content: "`OrderController`", correct: true },
    ],
  },
  {
    domain: "Testing",
    difficulty: "medium", type: "single_choice",
    stem: "Test sau cho kết quả gì? `OrderService.find(long id)` trả về `Optional<Order>`.\n\n```java\n@WebMvcTest(OrderController.class)\nclass OrderControllerTest {\n    @Autowired MockMvc mvc;\n    @MockitoBean OrderService service;\n\n    @Test void missing() throws Exception {\n        mvc.perform(get(\"/orders/7\")).andExpect(status().isNotFound());\n    }\n}\n```\n\n```java\n@GetMapping(\"/orders/{id}\")\npublic Order find(@PathVariable long id) {\n    return service.find(id)\n        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));\n}\n```",
    options: [
      { content: "Đỏ, vì Mockito không cho gọi phương thức chưa được stub" },
      { content: "Xanh, vì `find` chưa được stub trả về `Optional` rỗng", correct: true },
      { content: "Đỏ với `NullPointerException`, vì `find` chưa được stub nên trả về `null`" },
      { content: "Đỏ với mã 200, vì Mockito tự tạo một `Order` giả" },
    ],
  },
  {
    domain: "Testing",
    difficulty: "hard", type: "single_choice",
    stem: "Ba lớp test chạy trong cùng một lượt và cùng một JVM, cấu hình còn lại giống hệt nhau. Spring khởi động application context bao nhiêu lần?\n\n```java\n@SpringBootTest class OrderTest { /* 5 test */ }\n@SpringBootTest class UserTest { /* 5 test */ }\n@SpringBootTest class PayTest {\n    @MockitoBean PaymentGateway gateway;\n    /* 5 test */\n}\n```",
    options: [
      { content: "15" },
      { content: "3" },
      { content: "1" },
      { content: "2", correct: true },
    ],
  },
  {
    domain: "Testing",
    difficulty: "hard", type: "single_choice",
    stem: "Bảng `orders` trống. `POST /orders` lưu một đơn rồi trả về 200. Test `create` xanh. Sau khi test kết thúc, bảng có bao nhiêu dòng?\n\n```java\n@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)\n@Transactional\nclass OrderApiTest {\n    @LocalServerPort int port;\n\n    @Test void create() {\n        RestClient.create(\"http://localhost:\" + port)\n            .post().uri(\"/orders\").retrieve().toBodilessEntity();\n    }\n}\n```",
    options: [
      { content: "1, vì `RANDOM_PORT` làm `@Transactional` bị bỏ qua và test tự commit" },
      { content: "0, vì server dùng chung transaction với test" },
      { content: "0, vì `@Transactional` trên lớp test luôn rollback" },
      { content: "1, vì server xử lý request trong một transaction khác", correct: true },
    ],
  },
];
