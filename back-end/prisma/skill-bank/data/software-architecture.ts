import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 14 medium · 13 hard; 10 câu multiple_choice; 8 câu/domain.
// Khái niệm kiến trúc phần mềm; câu có số (instability, availability, error budget, Little, Amdahl, fan-out, retry) đã tính bằng Python.
// Mỗi tình huống ghim đủ ràng buộc để chỉ một phương án đứng vững. Vị trí đúng và độ dài đáp án rải có chủ ý (validateBank strict kiểm).
export const SOFTWARE_ARCHITECTURE: SkillSeedQuestion[] = [
  // ───────────── Coupling & design principles ─────────────
  {
    domain: "Coupling & design principles",
    difficulty: "easy", type: "single_choice",
    stem: "Lớp `OrderService` (tầng domain) có dòng `private repo = new MySqlOrderRepository()`. Nhóm muốn chuyển sang PostgreSQL mà không phải sửa `OrderService`. Thiết kế nào đúng với nguyên tắc dependency inversion?",
    options: [
      { content: "Đặt interface `OrderRepository` trong package của adapter MySQL rồi để `OrderService` import interface từ package đó" },
      { content: "Đặt interface `OrderRepository` cạnh `OrderService` ở tầng domain; adapter implement và được truyền vào từ ngoài", correct: true },
      { content: "Thêm tham số cấu hình để `OrderService` chọn `new MySql...` hay `new Postgres...` bằng một câu lệnh `if` khi khởi tạo" },
      { content: "Bọc lệnh `new MySqlOrderRepository()` trong một `OrderRepositoryFactory` ở tầng domain để chỉ phải sửa factory" },
    ],
  },
  {
    domain: "Coupling & design principles",
    difficulty: "easy", type: "single_choice",
    stem: "Module `billing` import `customer` để lấy thông tin khách, đồng thời `customer` import `billing` để kiểm tra công nợ. Build vẫn qua. Nhận định nào đúng về vòng phụ thuộc này?",
    options: [
      { content: "Vòng gây hại khi hai module chạy ở hai tiến trình khác nhau; trong cùng một tiến trình, ranh giới module vẫn được giữ nguyên" },
      { content: "Gộp hai module vào một package duy nhất làm vòng biến mất mà vẫn giữ nguyên khả năng thay đổi độc lập của từng phần" },
      { content: "Thêm module trung gian mà cả hai cùng import, module này lại import cả hai, là đủ để đồ thị phụ thuộc hết vòng" },
      { content: "Hai module thực tế là một khối khi thay đổi và phát hành; gỡ vòng bằng module chung thứ ba hoặc đảo chiều qua interface", correct: true },
    ],
  },
  {
    domain: "Coupling & design principles",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các dấu hiệu cho thấy hai module đang bị coupling chặt với nhau.",
    options: [
      { content: "Hai module cùng dùng chung một thư viện ghi log và một thư viện đọc cấu hình" },
      { content: "Module A đọc và ghi trực tiếp vào các bảng cơ sở dữ liệu mà module B sở hữu", correct: true },
      { content: "Module A gọi B qua một interface công khai đã được công bố và giữ ổn định giữa các phiên bản" },
      { content: "Đổi định dạng dữ liệu nội bộ của B buộc A phải sửa code và phát hành lại cùng lúc", correct: true },
    ],
  },
  {
    domain: "Coupling & design principles",
    difficulty: "medium", type: "single_choice",
    stem: "Module `Inventory` công khai hàm `getStockRow(sku)` trả về entity ORM của bảng `stock`; ba module khác đã đọc trực tiếp trường `reserved_qty`. Inventory sắp tách `reserved_qty` sang bảng riêng. Thiết kế nào giảm nhiều nhất số nơi phải sửa cho những lần đổi cấu trúc nội bộ về sau?",
    options: [
      { content: "Công khai hàm theo nghiệp vụ như `isAvailable(sku, qty)`, `reserve(sku, qty)`; giữ entity ORM nội bộ module", correct: true },
      { content: "Đổi `getStockRow` thành trả về bản sao sâu (deep copy) của entity để các module khác không ghi đè được dữ liệu" },
      { content: "Viết tài liệu mô tả ý nghĩa từng cột của bảng `stock` để các module khác đọc đúng cách khi truy cập" },
      { content: "Cho ba module kia tự viết câu SQL đọc bảng `stock`, mỗi câu lấy đúng những cột mà module đó cần" },
    ],
  },
  {
    domain: "Coupling & design principles",
    difficulty: "medium", type: "single_choice",
    stem: "Hàm `PricingService.calculate()` có chuỗi `if/else` theo loại khuyến mãi. Mỗi quý lại thêm một loại khuyến mãi, lần nào cũng phải sửa chính hàm này và làm vỡ test của các loại cũ. Thay đổi nào đáp ứng nguyên tắc open/closed cho yêu cầu này?",
    options: [
      { content: "Tách mỗi nhánh `if` thành một hàm private trong cùng lớp rồi gọi lần lượt từ `calculate()`" },
      { content: "Tách mỗi loại khuyến mãi thành một lớp riêng; `calculate()` dùng `switch` theo loại để tạo đúng lớp cần tính" },
      { content: "Định nghĩa interface `PromotionRule`, mỗi khuyến mãi một lớp; `calculate()` duyệt các rule được tiêm", correct: true },
      { content: "Chuyển chuỗi `if/else` sang `switch` và thêm nhánh `default` ném lỗi khi gặp loại khuyến mãi chưa biết" },
    ],
  },
  {
    domain: "Coupling & design principles",
    difficulty: "medium", type: "single_choice",
    stem: "Đội thanh toán và đội vận chuyển, hai đội riêng, mỗi đội có một đoạn 15 dòng gần giống nhau để làm tròn tiền. Hai bên đã đổi quy tắc làm tròn độc lập 3 lần trong năm qua, mỗi lần theo một quy định khác nhau. Có người đề nghị rút thành một hàm dùng chung. Hướng xử lý nào hợp lý nhất?",
    options: [
      { content: "Rút ngay thành hàm dùng chung có tham số cờ cho từng đội; mã lặp lại là nợ kỹ thuật cần trả sớm nhất" },
      { content: "Rút thành thư viện dùng chung do đội thanh toán sở hữu, đội vận chuyển dùng theo để có một nguồn sự thật duy nhất" },
      { content: "Cho đội vận chuyển import hàm của đội thanh toán; khi một bên cần đổi thì hai đội tự thoả thuận với nhau" },
      { content: "Giữ hai bản riêng: đây là hai quy tắc nghiệp vụ tình cờ giống nhau, gộp lại sẽ buộc hai đội đổi cùng nhau", correct: true },
    ],
  },
  {
    domain: "Coupling & design principles",
    difficulty: "hard", type: "single_choice",
    stem: "Sơ đồ phụ thuộc (X → Y nghĩa là X import Y): Web→Orders, Web→Billing, Orders→Billing, Orders→Core, Billing→Core, Reports→Core, Core→Notify, Notify→Mailer, Notify→Sms, Notify→Templates.\n\nInstability của module: `I = Ce / (Ca + Ce)`, với `Ce` là số module nó phụ thuộc vào, `Ca` là số module phụ thuộc vào nó. Theo nguyên tắc stable dependencies (phụ thuộc theo chiều giảm dần instability), cạnh Core → Notify đang vi phạm. `Web` là nơi khởi tạo và nối các module. Thay đổi nào làm đồ thị không còn cạnh vi phạm nào?",
    options: [
      { content: "Thêm module `NotifyFacade` chuyển tiếp lời gọi, để `Core` import `NotifyFacade` còn `NotifyFacade` import `Notify`" },
      { content: "Cho `Billing` và `Reports` cùng import `Notify`, để tăng số module phụ thuộc vào `Notify`" },
      { content: "Đặt interface `Notifier` trong `Core`, để `Notify` import `Core` và implement; `Web` import `Notify` để nối", correct: true },
      { content: "Tách interface `Notifier` khỏi lớp cài đặt, đặt trong module `Notify`, để `Core` chỉ import interface này" },
    ],
  },
  {
    domain: "Coupling & design principles",
    difficulty: "hard", type: "multiple_choice",
    stem: "Trong một monolith, `Orders` import `Payment` để gọi `charge()`, còn `Payment` import `Orders` để gọi `markPaid()`. Nhóm phá vòng bằng cách để `Payment` phát sự kiện `PaymentCompleted` (lớp sự kiện nằm trong module `Payment`), `Orders` đăng ký nhận qua bus nội bộ. Bus là module hạ tầng riêng, không import `Orders` hay `Payment`. Chọn các nhận định đúng về đồ thị phụ thuộc mã nguồn sau thay đổi.",
    options: [
      { content: "Vòng chỉ chuyển từ lúc biên dịch sang lúc chạy: `Payment` vẫn phụ thuộc `Orders` ở mức mã nguồn thông qua bus" },
      { content: "`Orders` vẫn phụ thuộc `Payment` vì gọi `charge()` và dùng kiểu `PaymentCompleted`", correct: true },
      { content: "`Payment` không còn import `Orders`, đồ thị phụ thuộc không còn vòng", correct: true },
      { content: "Hai module không còn phụ thuộc mã nguồn vào nhau vì chúng giao tiếp qua bus nội bộ" },
    ],
  },

  // ───────────── Architectural styles ─────────────
  {
    domain: "Architectural styles",
    difficulty: "easy", type: "single_choice",
    stem: "Hệ thống gồm 6 service dùng chung một cơ sở dữ liệu. Mỗi lần đổi API của service A, nhóm phải sửa B đến F rồi triển khai cả 6 theo đúng thứ tự trong cùng một buổi tối. Mô tả nào chính xác nhất?",
    options: [
      { content: "Distributed monolith: chịu chi phí của hệ phân tán (mạng, lỗi từng phần) mà không có khả năng triển khai độc lập", correct: true },
      { content: "Microservices đúng nghĩa: mỗi service chạy ở một tiến trình riêng nên đã đạt được khả năng triển khai độc lập" },
      { content: "Modular monolith: các service dùng chung cơ sở dữ liệu nên chi phí vận hành thấp hơn mà ranh giới vẫn rõ ràng giữa các module" },
      { content: "Kiến trúc event-driven: thứ tự triển khai cố định là bình thường vì các service phải xử lý sự kiện theo thứ tự" },
    ],
  },
  {
    domain: "Architectural styles",
    difficulty: "easy", type: "single_choice",
    stem: "Công ty có bốn nhóm theo chức năng: front-end, back-end, cơ sở dữ liệu, QA. Ban lãnh đạo vẽ kiến trúc mới gồm các service theo nghiệp vụ (đặt hàng, thanh toán, giao hàng) và muốn mỗi service phát hành độc lập, nhưng giữ nguyên bốn nhóm. Theo Conway's law, kết quả nào dễ xảy ra nhất?",
    options: [
      { content: "Mỗi service vẫn phát hành độc lập, vì ranh giới do hợp đồng API quyết định chứ không do cách chia nhóm" },
      { content: "Bốn nhóm dần tự chia lại theo nghiệp vụ, vì cơ cấu tổ chức sẽ thay đổi theo kiến trúc phần mềm" },
      { content: "Hệ thống vẫn chia theo lớp kỹ thuật, mỗi thay đổi nghiệp vụ phải phối hợp qua cả bốn nhóm", correct: true },
      { content: "Số service tăng dần theo số lập trình viên, vì mỗi người có xu hướng tạo một service riêng" },
    ],
  },
  {
    domain: "Architectural styles",
    difficulty: "easy", type: "single_choice",
    stem: "Một monolith 10 năm tuổi không được phép ngừng hoạt động. Nhóm muốn thay dần bằng service mới trong 18 tháng và quay lại bản cũ được nếu một service mới lỗi. Cách làm nào đúng với strangler fig?",
    options: [
      { content: "Viết lại toàn bộ thành service mới, chạy song song hai bản rồi chuyển toàn bộ người dùng sang bản mới trong một đêm" },
      { content: "Đặt façade phía trước, chuyển từng chức năng sang service mới và định tuyến riêng nó; phần còn lại vẫn vào monolith", correct: true },
      { content: "Đóng băng monolith, chỉ sửa lỗi, xây service mới bên cạnh cho đến khi đủ tính năng rồi mới cho người dùng chuyển sang" },
      { content: "Tách monolith thành các thư viện dùng chung rồi để service mới gọi thẳng vào cơ sở dữ liệu của monolith" },
    ],
  },
  {
    domain: "Architectural styles",
    difficulty: "medium", type: "single_choice",
    stem: "Một sản phẩm SaaS mới có 6 lập trình viên, một nhóm duy nhất, phát hành mỗi tuần. Ranh giới nghiệp vụ giữa các phần (đơn hàng, thanh toán, báo cáo) vẫn đổi mỗi tháng. Chưa có nhóm nền tảng (platform) và chưa có công cụ tracing phân tán. Lựa chọn khởi đầu nào hợp lý nhất?",
    options: [
      { content: "Microservices theo từng bounded context ngay từ đầu để sau này mở rộng không phải thiết kế lại" },
      { content: "Mỗi endpoint là một hàm serverless triển khai riêng, mỗi phần nghiệp vụ có kho mã và cơ sở dữ liệu riêng" },
      { content: "Event-driven hoàn toàn: mỗi phần giao tiếp qua message broker và có cơ sở dữ liệu riêng của nó" },
      { content: "Monolith chia module rõ ràng, triển khai một khối; tách service khi ranh giới đã ổn định", correct: true },
    ],
  },
  {
    domain: "Architectural styles",
    difficulty: "medium", type: "multiple_choice",
    stem: "Nhóm chuyển bước sau khi đặt hàng từ việc `OrderService` gọi đồng bộ ba service (kho, email, tích điểm) sang phát sự kiện `OrderPlaced` để ba service đó tự đăng ký nhận (choreography). Chọn các nhận định đúng.",
    options: [
      { content: "Broker mặc định bảo đảm mỗi consumer xử lý đúng một lần và theo đúng thứ tự phát, nên consumer không cần xử lý trùng" },
      { content: "Thêm consumer thứ tư chỉ cần dữ liệu đã có trong sự kiện thì không phải sửa `OrderService`", correct: true },
      { content: "Luồng nghiệp vụ trải qua nhiều service nên cần correlation ID và tracing để biết một đơn đang ở bước nào", correct: true },
      { content: "`OrderService` biết ngay trong cùng request việc trừ kho thành công hay thất bại" },
    ],
  },
  {
    domain: "Architectural styles",
    difficulty: "medium", type: "single_choice",
    stem: "Nhóm cân nhắc chạy bằng function-as-a-service (serverless). Workload nào phù hợp nhất với mô hình này?",
    options: [
      { content: "Tạo thumbnail khi có ảnh tải lên: nhiều lúc không có việc, tăng đột biến theo đợt, chấp nhận trễ", correct: true },
      { content: "Dịch vụ giao dịch nội bộ tải cao đều 24/7, p99 phải dưới 20 ms và giữ ổn định các kết nối cơ sở dữ liệu" },
      { content: "Máy chủ WebSocket giữ hàng chục nghìn kết nối mở trong nhiều giờ để đẩy dữ liệu xuống client" },
      { content: "Tác vụ giữ trạng thái lớn trong bộ nhớ tiến trình và phải chạy liên tục nhiều giờ không gián đoạn" },
    ],
  },
  {
    domain: "Architectural styles",
    difficulty: "hard", type: "multiple_choice",
    stem: "Service Shipping nhận sự kiện `OrderPlaced { orderId }` rồi gọi đồng bộ API Customer để lấy địa chỉ giao, nên mỗi lần Customer ngừng là hàng đợi của Shipping ùn lại. Nhóm sửa: Order đã có địa chỉ lúc đặt hàng nên đưa luôn địa chỉ vào `OrderPlaced`, và Shipping bỏ lời gọi sang Customer. Chọn các nhận định đúng về thiết kế mới.",
    options: [
      { content: "Shipping vẫn xử lý được các đơn mới trong lúc Customer ngừng, vì địa chỉ giao đã nằm trong sự kiện", correct: true },
      { content: "Shipping hết phụ thuộc vào Order về cấu trúc dữ liệu, vì hai bên trao đổi qua broker thay vì gọi nhau trực tiếp" },
      { content: "Khách sửa địa chỉ ở Customer sau khi đặt hàng thì Shipping vẫn giữ địa chỉ cũ, trừ khi có thêm sự kiện cập nhật", correct: true },
      { content: "Khi Order ngừng, Shipping không xử lý tiếp được các sự kiện đang nằm trong hàng đợi, vì địa chỉ do Order cung cấp" },
      { content: "Yêu cầu xoá dữ liệu cá nhân phải tính cả địa chỉ nằm trong broker và ở các consumer đã lưu sự kiện", correct: true },
    ],
  },
  {
    domain: "Architectural styles",
    difficulty: "hard", type: "single_choice",
    stem: "Payment và Order là hai service do cùng một nhóm phát triển. Sau 6 tháng, 41/50 thay đổi ở Payment buộc phải sửa Order trong cùng đợt. Phần lớn là quy tắc nghiệp vụ mới (trả góp, hoàn tiền một phần) phải viết ở cả hai bên, còn API giữa hai service gần như không đổi và các contract test đều xanh. Nhóm muốn giảm số thay đổi phải sửa ở cả hai nơi. Hướng xử lý nào hợp lý nhất?",
    options: [
      { content: "Bổ sung contract test và quy định versioning chặt hơn cho API giữa hai service" },
      { content: "Chuyển lời gọi giữa hai service sang bất đồng bộ qua message broker" },
      { content: "Gộp hai service, hoặc vẽ lại ranh giới để mỗi quy tắc nghiệp vụ nằm trọn ở một nơi", correct: true },
      { content: "Đưa hai service vào cùng một repository và một pipeline, phát hành cùng một phiên bản" },
    ],
  },

  // ───────────── Data & consistency ─────────────
  {
    domain: "Data & consistency",
    difficulty: "easy", type: "single_choice",
    stem: "Service `Order` cần hiển thị tên khách trong danh sách đơn. Nhóm đề xuất cho `Order` JOIN trực tiếp bảng `customers` trong cơ sở dữ liệu của service `Customer`. Đề xuất này đi ngược nguyên tắc database per service ở điểm nào, và thay bằng gì?",
    options: [
      { content: "JOIN liên cơ sở dữ liệu chậm hơn truy vấn thường; thay bằng job đêm sao chép toàn bộ bảng `customers` sang cơ sở dữ liệu của `Order`" },
      { content: "`Order` không được giữ dữ liệu của service khác; thay bằng transaction phân tán (2PC) giữa hai cơ sở dữ liệu cho mỗi lần đọc" },
      { content: "Tài khoản của `Order` có thể ghi nhầm vào dữ liệu của `Customer`; thay bằng tài khoản chỉ đọc trên đúng bảng `customers`" },
      { content: "`Order` phụ thuộc schema nội bộ của `Customer`; thay bằng gọi API của `Customer` hoặc giữ bản sao (id, tên) cập nhật qua sự kiện", correct: true },
    ],
  },
  {
    domain: "Data & consistency",
    difficulty: "easy", type: "single_choice",
    stem: "```js\nawait db.orders.insert(order);              // (1) đã commit\nawait broker.publish('OrderPlaced', order); // (2)\n```\nTiến trình bị kill ngay sau dòng (1), trước dòng (2). Hệ quả và cách khắc phục đúng là gì?",
    options: [
      { content: "Đơn đã lưu, sự kiện mất; ghi sự kiện vào bảng outbox cùng transaction với đơn, tiến trình khác đọc bảng để phát", correct: true },
      { content: "Đơn bị rollback tự động khi tiến trình kết thúc nên dữ liệu không lệch; không cần sửa gì thêm" },
      { content: "Broker tự phát lại sự kiện khi tiến trình khởi động lại; chỉ cần bật chế độ retry của client broker" },
      { content: "Sự kiện bị phát hai lần khi khởi động lại; thêm khoá idempotency ở phía consumer để bỏ qua bản trùng khi nhận" },
    ],
  },
  {
    domain: "Data & consistency",
    difficulty: "medium", type: "single_choice",
    stem: "```sql\nUPDATE products SET price = 120, version = version + 1\nWHERE id = 7 AND version = 3;\n```\nHai request cùng đọc sản phẩm 7 ở `version = 3`, rồi gần như đồng thời gửi câu lệnh trên (giá trị khác nhau), mỗi câu là một transaction riêng và đều commit, trên PostgreSQL ở mức cô lập READ COMMITTED mặc định. Điều gì đúng?",
    options: [
      { content: "Cả hai cùng cập nhật được 1 dòng; giá trị của request đến sau ghi đè giá trị của request đến trước" },
      { content: "Request đến sau chờ khoá dòng rồi cập nhật được 1 dòng, vì câu lệnh của nó vẫn khớp điều kiện `version = 3`" },
      { content: "Một request cập nhật 1 dòng, request kia 0 dòng; ứng dụng phải đọc lại để thử lại hoặc báo xung đột", correct: true },
      { content: "Cơ sở dữ liệu báo deadlock cho một trong hai request và buộc request đó rollback" },
    ],
  },
  {
    domain: "Data & consistency",
    difficulty: "medium", type: "single_choice",
    stem: "Cache-aside cho khoá `price:7` (TTL 10 phút). Thứ tự ghi của ứng dụng: xoá khoá cache rồi mới cập nhật cơ sở dữ liệu. Diễn biến: (1) writer xoá `price:7`; (2) reader đọc cache, trượt; (3) reader đọc DB được 100; (4) writer cập nhật DB thành 120; (5) reader ghi 100 vào cache. Điều gì đúng sau bước (5)?",
    options: [
      { content: "Cache giữ 100 trong thời gian ngắn rồi tự đồng bộ về 120 ở lần đọc kế tiếp, vì mỗi lần đọc đều kiểm tra phiên bản dữ liệu" },
      { content: "Cache giữ 100 còn DB là 120 đến khi khoá hết hạn hoặc bị xoá lại; cập nhật DB trước rồi xoá cache thu hẹp cửa sổ lỗi", correct: true },
      { content: "Cache chứa 120 vì lệnh cập nhật ở bước (4) tự động làm mới mọi khoá cache liên quan đến bản ghi" },
      { content: "Cache giữ 100 tới khi hết hạn; ghi cache trước (đặt 120) rồi mới cập nhật DB sẽ loại bỏ hoàn toàn cửa sổ lỗi" },
    ],
  },
  {
    domain: "Data & consistency",
    difficulty: "medium", type: "multiple_choice",
    stem: "Saga đặt vé gồm ba bước, mỗi bước là một transaction cục bộ trong service riêng: (1) giữ chỗ, (2) trừ tiền, (3) phát hành vé. Sau khi (1) và (2) đã commit, bước (3) bị từ chối vĩnh viễn vì chuyến đã huỷ, thử lại cũng không thành công. Chọn các nhận định đúng.",
    options: [
      { content: "Cần hoàn tiền và nhả chỗ bằng hai transaction cục bộ mới, vì hai transaction cũ đã commit và không rollback được", correct: true },
      { content: "Rollback được bước (1) và (2) bằng lệnh `ROLLBACK` trong cơ sở dữ liệu của từng service, vì chúng cùng thuộc một saga" },
      { content: "Bước hoàn tiền phải idempotent, vì nó có thể bị thử lại khi lỗi mạng hoặc khi message bị giao lại", correct: true },
      { content: "Không cần hoàn tiền vì bước (3) mới là bước lỗi; nhả chỗ đã giữ là đủ để saga nhất quán" },
    ],
  },
  {
    domain: "Data & consistency",
    difficulty: "hard", type: "multiple_choice",
    stem: "Cụm key-value 5 node, dữ liệu sao chép trên cả 5. Một lỗi mạng cô lập 2 node khỏi 3 node còn lại; cả hai phía đều còn client truy cập. Chọn các nhận định đúng theo định lý CAP.",
    options: [
      { content: "Nếu cả hai phía vẫn nhận đọc và ghi trong lúc bị chia cắt thì hệ thống không bảo đảm được linearizability", correct: true },
      { content: "Hệ thống ưu tiên consistency có thể để phía 3 node tiếp tục phục vụ, còn phía 2 node từ chối hoặc hết thời gian chờ", correct: true },
      { content: "Hệ thống chọn consistency phải ngừng phục vụ mọi client ở cả hai phía cho đến khi mạng phục hồi" },
      { content: "Để khỏi phải chọn, hệ thống có thể bỏ partition tolerance bằng cách chạy 5 node qua mạng đủ tin cậy" },
    ],
  },
  {
    domain: "Data & consistency",
    difficulty: "hard", type: "multiple_choice",
    stem: "Hệ thống CQRS: lệnh ghi vào write model, read model được cập nhật bất đồng bộ qua sự kiện với độ trễ bình thường 50–500 ms, nhưng có lúc consumer bị ùn tới vài chục giây. Sau `POST /orders` trả 201, UI chuyển sang `GET /orders/{id}` và thỉnh thoảng nhận 404. Chọn các cách bảo đảm (không chỉ giảm xác suất) trang chi tiết hiển thị được đơn vừa tạo.",
    options: [
      { content: "Trả dữ liệu đơn vừa tạo ngay trong response của lệnh để UI hiển thị luôn, chưa cần gọi truy vấn", correct: true },
      { content: "Thêm consumer và partition cho tiến trình cập nhật read model để độ trễ bình thường xuống dưới 50 ms" },
      { content: "Cho UI tự gọi lại `GET /orders/{id}` tối đa 3 lần, cách nhau 200 ms, khi gặp 404" },
      { content: "Lệnh trả về version; truy vấn kèm version đó và chờ đến khi read model đạt version này mới trả kết quả", correct: true },
      { content: "Khi read model chưa có đơn, `GET /orders/{id}` đọc đơn đó từ write model", correct: true },
    ],
  },
  {
    domain: "Data & consistency",
    difficulty: "hard", type: "single_choice",
    stem: "Saga tạo đơn: (1) `Order` tạo đơn, (2) `Payment` thanh toán, (3) `Order` đánh dấu hoàn tất. Giữa bước (1) và (3), một saga khác đọc đơn này để tính hạn mức tín dụng còn lại của khách; nếu bước (2) thất bại, đơn bị huỷ và hạn mức đã tính sai. Vấn đề và biện pháp nào đúng?",
    options: [
      { content: "Do transaction cục bộ của `Order` chạy ở READ COMMITTED; nâng lên SERIALIZABLE trong cơ sở dữ liệu của `Order` sẽ ngăn được" },
      { content: "Đặt thời gian chờ ngắn hơn cho bước (2) để đơn lỗi bị huỷ nhanh, hạn mức sai chỉ tồn tại trong thời gian ngắn" },
      { content: "Dùng choreography thay orchestration để các saga tự biết trạng thái nhau qua sự kiện, nên không đọc dữ liệu chưa chốt" },
      { content: "Saga thiếu isolation nên saga khác thấy dữ liệu chưa chốt; dùng semantic lock: đơn ở `PENDING`, saga khác tránh hoặc chờ", correct: true },
    ],
  },

  // ───────────── Communication & integration ─────────────
  {
    domain: "Communication & integration",
    difficulty: "easy", type: "single_choice",
    stem: "`POST /orders` hiện gọi đồng bộ dịch vụ email để gửi thư xác nhận rồi mới trả 201. Khi dịch vụ email ngừng, người dùng không đặt được hàng. Yêu cầu: vẫn đặt được hàng, và khách nhận được thư sau khi dịch vụ email phục hồi. Thay đổi nào đáp ứng?",
    options: [
      { content: "Tăng timeout của lời gọi dịch vụ email từ 3 giây lên 30 giây để chờ dịch vụ phục hồi" },
      { content: "Lưu đơn, đặt yêu cầu gửi thư vào hàng đợi cho worker gửi sau; request trả 201 mà không chờ email", correct: true },
      { content: "Bắt lỗi từ dịch vụ email và bỏ qua; khi lỗi thì khách không nhận thư nhưng đơn vẫn được tạo" },
      { content: "Nhân đôi số instance của dịch vụ email để tỉ lệ lỗi của lời gọi đồng bộ giảm đi một nửa" },
    ],
  },
  {
    domain: "Communication & integration",
    difficulty: "easy", type: "multiple_choice",
    stem: "App mobile phiên bản cũ vẫn dùng API `v1` và không cập nhật được. Chọn các thay đổi tương thích ngược với client cũ (giả sử client bỏ qua trường JSON lạ).",
    options: [
      { content: "Thêm trường tuỳ chọn `discount` vào response của `GET /orders/{id}`", correct: true },
      { content: "Đổi tên trường `price` thành `amount` trong response" },
      { content: "Thêm endpoint mới `GET /orders/{id}/timeline`", correct: true },
      { content: "Đổi trường `note` trong request `POST /orders` từ tuỳ chọn sang bắt buộc" },
      { content: "Thêm query tuỳ chọn `sort` cho `GET /orders`, mặc định giữ thứ tự cũ", correct: true },
    ],
  },
  {
    domain: "Communication & integration",
    difficulty: "medium", type: "single_choice",
    stem: "Client gọi `POST /payments` và bị timeout, không biết server đã trừ tiền chưa; client tự động retry. Server chạy 3 instance sau load balancer; số dư ví và bảng key nằm cùng một cơ sở dữ liệu. Thiết kế nào ngăn trừ tiền hai lần đúng nhất?",
    options: [
      { content: "Client gửi lại đúng `Idempotency-Key` của thao tác khi retry; server lưu key (unique) trong cùng transaction với lệnh trừ tiền", correct: true },
      { content: "Client sinh `Idempotency-Key` mới cho mỗi lần gửi; server coi là trùng khi cùng người dùng và cùng số tiền trong vòng 1 phút" },
      { content: "Client gửi lại đúng key khi retry; mỗi instance giữ các key đã xử lý trong bộ nhớ của mình và trả lại kết quả cũ khi gặp key trùng" },
      { content: "Client gửi lại đúng key khi retry; server khoá theo key trong lúc trừ tiền, xong thì nhả khoá và không lưu lại key đã xử lý" },
    ],
  },
  {
    domain: "Communication & integration",
    difficulty: "medium", type: "single_choice",
    stem: "500 client cùng nhận lỗi từ server lúc t = 0 s. Mỗi client retry theo exponential backoff không jitter: chờ 1 s, 2 s, 4 s, 8 s giữa các lần thử. Giây nào server nhận quá 100 request thì mọi request trong giây đó đều lỗi ngay. Điều gì xảy ra và nên chỉnh thế nào?",
    options: [
      { content: "Tải giảm dần theo cấp số nhân: 500 request ở t = 1 s, rồi 250 và 125 ở các đợt sau, nên server hồi phục dần" },
      { content: "Mỗi đợt retry (t = 1, 3, 7, 15 s) đều dồn 500 request cùng lúc; thêm jitter ngẫu nhiên vào thời gian chờ để rải các lần thử", correct: true },
      { content: "Mỗi đợt dồn 500 request cùng lúc; đặt thời gian chờ cố định 1 s cho mọi lần retry để server có nhịp tải ổn định" },
      { content: "500 request trải đều từ t = 1 s đến t = 15 s nên server quá tải đều; giảm số lần retry là đủ để hết quá tải" },
    ],
  },
  {
    domain: "Communication & integration",
    difficulty: "medium", type: "multiple_choice",
    stem: "Service A dùng một thread pool chung 100 luồng để gọi B và C. Lời gọi tới B chưa đặt timeout. B bắt đầu trả lời sau 30 giây, pool cạn và A cũng không gọi được C. Chọn các nhận định đúng về bulkhead và circuit breaker áp dụng cho tình huống này.",
    options: [
      { content: "Circuit breaker chuyển từ mở sang đóng ngay khi hết thời gian chờ mà không cần cho thử request nào" },
      { content: "Nếu chỉ thêm bulkhead, mỗi lời gọi tới B vẫn giữ một luồng trong pool của B khoảng 30 giây", correct: true },
      { content: "Bulkhead cấp pool riêng cho từng service đích, nên B chậm không chiếm hết tài nguyên dành cho lời gọi tới C", correct: true },
      { content: "Circuit breaker đang mở trả lỗi ngay mà không gửi request tới B, giảm tải cho B và giải phóng luồng của A", correct: true },
    ],
  },
  {
    domain: "Communication & integration",
    difficulty: "hard", type: "single_choice",
    stem: "A gọi B với timeout 2 s, thử tối đa 3 lần liên tiếp không chờ giữa các lần. Với mỗi lời gọi nhận được, B gọi C với timeout 1 s, thử tối đa 3 lần, chờ 0,5 s giữa các lần. C treo, không trả lời. B không biết A đã bỏ cuộc nên vẫn chạy hết các lần thử của mình. Bỏ qua độ trễ mạng.\n\nGọi một lời gọi B → C là \"thừa\" nếu B gửi nó sau khi lần gọi tương ứng của A đã hết timeout. Một request vào A tạo ra bao nhiêu lời gọi tới C, trong đó bao nhiêu lời gọi thừa?",
    options: [
      { content: "9 lời gọi, 0 thừa" },
      { content: "6 lời gọi, 0 thừa" },
      { content: "3 lời gọi, 1 thừa" },
      { content: "9 lời gọi, 3 thừa", correct: true },
    ],
  },
  {
    domain: "Communication & integration",
    difficulty: "hard", type: "single_choice",
    stem: "Topic `order-events` dùng `orderId` làm khoá chọn partition. Mỗi partition do một consumer xử lý tuần tự và chỉ commit offset khi xử lý xong. Message `OrderPaid` của đơn 42 sai schema nên lần nào xử lý cũng lỗi, consumer retry vô hạn. Sau nó trong partition là message của nhiều đơn khác và `OrderShipped` của chính đơn 42. Yêu cầu: các đơn khác chạy tiếp, và message của từng đơn vẫn được xử lý đúng thứ tự. Cách nào đáp ứng?",
    options: [
      { content: "Chuyển message lỗi sang dead letter queue sau vài lần thử, commit offset rồi xử lý bình thường mọi message phía sau" },
      { content: "Chuyển message lỗi và các message sau đó của đơn 42 sang hàng đợi riêng, sửa xong thì xử lý lại theo thứ tự", correct: true },
      { content: "Giữ retry tại chỗ nhưng thêm exponential backoff và jitter để message lỗi không chiếm hết thời gian của consumer" },
      { content: "Tăng số partition và số consumer để message của các đơn khác được chuyển sang partition khác" },
    ],
  },
  {
    domain: "Communication & integration",
    difficulty: "hard", type: "single_choice",
    stem: "Relay đọc bảng outbox rồi publish; nếu relay crash sau khi publish nhưng trước khi đánh dấu đã gửi, sự kiện bị publish lại. Consumer `Ledger` ghi một dòng sổ cái cho mỗi sự kiện `PaymentReceived`. Thiết kế consumer nào bảo đảm mỗi sự kiện tạo đúng một dòng sổ cái, kể cả khi consumer crash ở điểm bất kỳ?",
    options: [
      { content: "`SELECT` kiểm tra `eventId` đã xử lý chưa, nếu chưa thì ghi dòng sổ cái, rồi ghi `eventId` vào bảng đã xử lý ở transaction khác" },
      { content: "Ack message với broker trước, sau đó mới ghi dòng sổ cái, để broker không giao lại message" },
      { content: "Ghi dòng sổ cái và `eventId` (unique) trong cùng một transaction, ack sau khi commit; gặp trùng khoá thì bỏ qua", correct: true },
      { content: "Cho relay đánh dấu đã gửi trước rồi mới publish, để mỗi sự kiện được publish tối đa một lần" },
    ],
  },

  // ───────────── Quality attributes & trade-offs ─────────────
  {
    domain: "Quality attributes & trade-offs",
    difficulty: "easy", type: "single_choice",
    stem: "Một request đi tuần tự qua ba service độc lập, mỗi service có availability 99,9%, và request cần cả ba thành công. Availability tổng xấp xỉ bao nhiêu?",
    options: [
      { content: "≈ 99,70%", correct: true },
      { content: "≈ 99,90%" },
      { content: "≈ 99,97%" },
      { content: "≈ 99,9999999%" },
    ],
  },
  {
    domain: "Quality attributes & trade-offs",
    difficulty: "easy", type: "multiple_choice",
    stem: "Ứng dụng web chạy 3 instance sau load balancer round-robin; người dùng thỉnh thoảng bị đăng xuất, và ảnh đại diện vừa tải lên đôi khi không hiện. Session lưu trong bộ nhớ của instance, ảnh lưu ổ đĩa local. Nhóm muốn thêm hoặc bớt instance tuỳ ý (autoscaling). Chọn các thay đổi cần làm.",
    options: [
      { content: "Chuyển session sang kho dùng chung (như Redis) hoặc dùng token tự chứa thông tin phiên", correct: true },
      { content: "Bật sticky session ở load balancer để mỗi người dùng luôn về cùng một instance" },
      { content: "Lưu ảnh tải lên vào object storage dùng chung thay vì ổ đĩa local của instance", correct: true },
      { content: "Tăng RAM của mỗi instance để session và ảnh không bị mất khi tải tăng" },
    ],
  },
  {
    domain: "Quality attributes & trade-offs",
    difficulty: "easy", type: "single_choice",
    stem: "SLO của một API là sẵn sàng 99,9% thời gian trong cửa sổ 30 ngày. Error budget tương ứng, tính bằng thời gian ngừng hoạt động cho phép, xấp xỉ bao nhiêu?",
    options: [
      { content: "≈ 4,3 phút" },
      { content: "≈ 43,2 phút", correct: true },
      { content: "≈ 7,2 giờ" },
      { content: "≈ 1,44 phút" },
    ],
  },
  {
    domain: "Quality attributes & trade-offs",
    difficulty: "medium", type: "single_choice",
    stem: "Gateway nhận một request rồi gọi song song 100 backend độc lập và chờ cả 100 trả về. Với mỗi backend, 1% lời gọi chậm hơn 200 ms (200 ms là p99 của backend). Xấp xỉ bao nhiêu phần trăm request của gateway chậm hơn 200 ms (bỏ qua độ trễ của chính gateway)?",
    options: [
      { content: "≈ 1%" },
      { content: "≈ 100%" },
      { content: "≈ 36,6%" },
      { content: "≈ 63,4%", correct: true },
    ],
  },
  {
    domain: "Quality attributes & trade-offs",
    difficulty: "medium", type: "single_choice",
    stem: "API nhận trung bình 200 request/giây, thời gian xử lý trung bình mỗi request 250 ms, ổn định lâu dài. Mỗi instance xử lý được tối đa 20 request đồng thời mà vẫn giữ độ trễ. Cần tối thiểu bao nhiêu instance để hàng đợi không dồn lại?",
    options: [
      { content: "10 instance" },
      { content: "2 instance" },
      { content: "3 instance", correct: true },
      { content: "50 instance" },
    ],
  },
  {
    domain: "Quality attributes & trade-offs",
    difficulty: "hard", type: "single_choice",
    stem: "Một job có 30% thời gian là phần tuần tự không song song hoá được, 70% còn lại song song hoá hoàn hảo; bỏ qua mọi chi phí điều phối. Chạy với 8 worker mất `T₈`. Tăng lên 16 worker thì thời gian chạy giảm xấp xỉ bao nhiêu so với `T₈`?",
    options: [
      { content: "≈ 50%" },
      { content: "≈ 11,3%", correct: true },
      { content: "≈ 12,7%" },
      { content: "≈ 4,4%" },
    ],
  },
  {
    domain: "Quality attributes & trade-offs",
    difficulty: "hard", type: "single_choice",
    stem: "Dashboard hiển thị p99 độ trễ của cả dịch vụ bằng cách lấy trung bình p99 do từng instance báo cáo. Instance X nhận 10 000 request/phút với p99 = 100 ms; instance Y nhận 100 request/phút với p99 = 2 000 ms. Dashboard hiện (100 + 2 000) / 2 = 1 050 ms. Nhận định nào đúng?",
    options: [
      { content: "Không suy ra được p99 chung từ các p99 riêng; phải gộp histogram của các instance rồi mới tính phân vị", correct: true },
      { content: "Phải lấy trung bình có trọng số theo số request của từng instance, khi đó p99 chung là khoảng 119 ms" },
      { content: "Phải thay trung bình bằng trung vị của các p99, vì trung vị không bị lệch bởi instance có ít request" },
      { content: "Phải lấy giá trị lớn nhất, 2 000 ms, vì p99 của tập gộp bằng p99 cao nhất trong các tập con" },
    ],
  },
  {
    domain: "Quality attributes & trade-offs",
    difficulty: "hard", type: "single_choice",
    stem: "API gateway xác thực JWT rồi gọi nội bộ tới service `Orders` kèm header `X-User-Id`; `Orders` tin header này để quyết định quyền xem đơn. Mọi pod trong cluster đều gọi được `Orders` trực tiếp. Một service khác bị lỗ hổng SSRF có thể gửi request với `X-User-Id` tự đặt. Thay đổi nào xử lý đúng gốc rễ?",
    options: [
      { content: "Gateway xoá `X-User-Id` do client gửi lên rồi tự đặt lại header này từ JWT đã xác thực" },
      { content: "Bật mTLS giữa mọi pod, pod nào có chứng chỉ của cluster thì gọi được; `Orders` vẫn đọc người dùng từ `X-User-Id`" },
      { content: "Trong `Orders`, kiểm tra `X-User-Id` có tồn tại trong cơ sở dữ liệu và tài khoản đó chưa bị khoá" },
      { content: "Gateway phát token nội bộ có chữ ký, hạn ngắn; `Orders` kiểm chữ ký rồi lấy người dùng từ token, bỏ `X-User-Id`", correct: true },
    ],
  },
];
