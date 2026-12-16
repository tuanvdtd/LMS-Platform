import type { SkillSeedQuestion } from '../types.ts';

// 14 easy · 14 medium · 12 hard; 9 câu multiple_choice; 8 câu/domain.
// Ví dụ code dùng Playwright Test 1.5x và Vitest 4. Câu có logic chạy được (hoist vi.mock, fake timers, đếm tổ hợp, xác suất)
// đã chạy thật; hành vi Playwright đối chiếu playwright.dev/docs. Vị trí đúng và độ dài đáp án rải có chủ ý (validateBank strict kiểm).
export const AUTOMATION_TESTING: SkillSeedQuestion[] = [
  // ───────────── Test strategy & levels ─────────────
  {
    domain: "Test strategy & levels",
    difficulty: "easy", type: "single_choice",
    stem: "Giá khuyến mãi được tính bởi một hàm thuần `calculateDiscount(cart, coupon)` với khoảng 40 tổ hợp luật (hạng thành viên, số lượng, mã giảm giá, ngày áp dụng). Cách nào rẻ nhất mà vẫn phát hiện được lỗi tính sai ở từng tổ hợp?",
    options: [
      { content: "Unit test gọi thẳng hàm với từng tổ hợp luật và so kết quả với giá trị mong đợi", correct: true },
      { content: "E2E mở trình duyệt, thêm hàng vào giỏ và đặt đơn thật cho từng tổ hợp luật" },
      { content: "Contract test giữa front-end và back-end, mỗi tổ hợp luật là một tương tác" },
      { content: "Smoke test chạy một đơn hàng mẫu qua màn hình thanh toán trên staging sau mỗi lần deploy" },
    ],
  },
  {
    domain: "Test strategy & levels",
    difficulty: "easy", type: "single_choice",
    stem: "Một module đạt 100% line coverage khi chạy bộ test. Điều nào suy ra được chắc chắn từ con số đó?",
    options: [
      { content: "Mọi nhánh điều kiện của module đã được thử ở cả hai hướng đúng và sai khi bộ test chạy" },
      { content: "Mọi kết quả trả về của module đã được assertion kiểm tra là đúng" },
      { content: "Mọi giá trị biên của các tham số đầu vào đều đã được đưa vào test" },
      { content: "Mỗi dòng lệnh trong module đã được thực thi ít nhất một lần lúc test chạy", correct: true },
    ],
  },
  {
    domain: "Test strategy & levels",
    difficulty: "easy", type: "multiple_choice",
    stem: "Team có ít thời gian viết test tự động. Chọn các việc nên ưu tiên tự động hoá trước.",
    options: [
      { content: "Đánh giá cảm giác tổng thể khi dùng một màn hình mới, do người dùng thật thực hiện" },
      { content: "Luồng đăng nhập – thêm vào giỏ – thanh toán, vốn phải kiểm lại sau mỗi lần merge", correct: true },
      { content: "Một lần di chuyển dữ liệu chỉ chạy đúng một lần trong đợt nâng cấp tuần tới" },
      { content: "Hàng chục ca kiểm cùng một logic với bộ dữ liệu khác nhau, chạy lặp lại mỗi ngày", correct: true },
      { content: "Khám phá tự do để tìm lỗi chưa ai nghĩ tới ở một tính năng vừa dựng xong" },
    ],
  },
  {
    domain: "Test strategy & levels",
    difficulty: "medium", type: "single_choice",
    stem: "Một team có 30 unit test, 80 integration test và 450 E2E test. Bộ E2E chạy 3 giờ, khoảng 15% lần chạy đỏ giả, và phần lớn E2E chỉ kiểm logic nghiệp vụ của từng form riêng lẻ. Hướng xử lý nào hợp lý nhất?",
    options: [
      { content: "Đẩy phần lớn kiểm tra logic nghiệp vụ xuống unit và integration, giữ E2E cho một số hành trình then chốt", correct: true },
      { content: "Giữ nguyên số E2E, thêm máy chạy song song để rút ngắn 3 giờ và bật retry để giảm lần đỏ giả" },
      { content: "Xoá toàn bộ E2E và chỉ dựa vào unit test, vì unit test nhanh hơn và ổn định hơn hẳn" },
      { content: "Viết thêm E2E cho các nhánh nghiệp vụ còn lại để không còn trường hợp nào bị bỏ sót" },
    ],
  },
  {
    domain: "Test strategy & levels",
    difficulty: "medium", type: "single_choice",
    stem: "Một module có line coverage 95% nhưng mutation score chỉ 55% (mutation score là tỉ lệ biến thể code bị sửa sai có chủ ý mà bộ test phát hiện được). Phần lớn biến thể còn sống nằm ở những dòng đã được test chạy qua. Việc nào cải thiện khả năng bắt lỗi của bộ test nhiều nhất?",
    options: [
      { content: "Viết thêm test chạy qua 5% số dòng còn lại để line coverage của module đạt 100%" },
      { content: "Chạy lại bộ test nhiều lần trên mỗi biến thể để tăng khả năng có một lần đỏ" },
      { content: "Xem từng biến thể còn sống, thêm assertion hoặc ca biên cho kết quả khác bản gốc", correct: true },
      { content: "Cấu hình công cụ sinh ít loại biến thể hơn cho tới khi điểm vượt ngưỡng của team" },
    ],
  },
  {
    domain: "Test strategy & levels",
    difficulty: "medium", type: "single_choice",
    stem: "Order service gọi HTTP tới Pricing service, hai team deploy độc lập. Sáng nay Pricing đổi trường `price` từ số sang chuỗi. Mọi test của hai bên đều xanh (Order dùng mock tự viết cho Pricing) nhưng production lỗi. Cần chặn được loại lỗi này trước khi Pricing deploy mà không phải dựng cả hệ thống. Nên thêm loại test nào?",
    options: [
      { content: "Unit test cho các hàm đọc và làm tròn `price` ở Order, chạy trong CI của team Order" },
      { content: "Consumer-driven contract test, kỳ vọng do Order công bố được kiểm lại trên Pricing thật", correct: true },
      { content: "E2E cho các luồng mua hàng, chạy trên staging có đủ mọi service trước mỗi lần release" },
      { content: "Integration test của Order với mock Pricing có thêm các phản hồi lỗi như 500 và timeout" },
    ],
  },
  {
    domain: "Test strategy & levels",
    difficulty: "hard", type: "single_choice",
    stem: "Công cụ mutation testing tạo các mutant từ hàm sau (`xs` là mảng số nguyên thông thường, `limit` là số nguyên). Mutant nào là equivalent mutant, nghĩa là giá trị trả về giống bản gốc với mọi đầu vào?\n\n```ts\nfunction countAbove(xs: number[], limit: number): number {\n  let n = 0;\n  for (let i = 0; i < xs.length; i++) {\n    if (xs[i] > limit) n++;\n  }\n  return n;\n}\n```",
    options: [
      { content: "Đổi `xs[i] > limit` thành `xs[i] >= limit`" },
      { content: "Đổi `let i = 0` thành `let i = 1`" },
      { content: "Đổi `i < xs.length` thành `i < xs.length - 1`" },
      { content: "Đổi `i < xs.length` thành `i <= xs.length`", correct: true },
    ],
  },
  {
    domain: "Test strategy & levels",
    difficulty: "hard", type: "multiple_choice",
    stem: "Bộ test của hàm sau chỉ có hai ca: `shippingFee(600, false)` mong đợi 0 và `shippingFee(100, false)` mong đợi 30. Branch coverage ở đây tính theo hai kết quả đúng/sai của cả điều kiện trong `if`. Chọn các nhận định đúng.\n\n```ts\nfunction shippingFee(total: number, vip: boolean): number {\n  let fee = 30;\n  if (total >= 500 || vip) {\n    fee = 0;\n  }\n  return fee;\n}\n```",
    options: [
      { content: "Hai ca này mới đạt 50% branch coverage, vì chưa có ca nào truyền `vip` là `true`" },
      { content: "Xoá `|| vip` khỏi điều kiện thì cả hai ca vẫn xanh", correct: true },
      { content: "Đổi `||` thành `&&` thì cả hai ca vẫn xanh" },
      { content: "Bỏ ca thứ hai thì statement coverage vẫn là 100%", correct: true },
      { content: "Đổi `total >= 500` thành `total > 500` thì có ít nhất một ca đỏ" },
    ],
  },

  // ───────────── Test design techniques ─────────────
  {
    domain: "Test design techniques",
    difficulty: "easy", type: "single_choice",
    stem: "Ô nhập tuổi chỉ nhận số nguyên hợp lệ từ 18 đến 60. Chia theo equivalence partitioning (chỉ xét giá trị số nguyên) và chọn một đại diện cho mỗi lớp. Cần ít nhất bao nhiêu test?",
    options: [
      { content: "2" },
      { content: "3", correct: true },
      { content: "4" },
      { content: "6" },
    ],
  },
  {
    domain: "Test design techniques",
    difficulty: "easy", type: "single_choice",
    stem: "Trường `quantity` nhận số nguyên hợp lệ từ 1 đến 99. Theo boundary value analysis kiểu 2-value (mỗi biên lấy giá trị biên và giá trị lân cận nằm ở lớp kề), tập giá trị cần test là gì?",
    options: [
      { content: "1, 2, 98, 99" },
      { content: "0, 1, 2, 98, 99, 100" },
      { content: "1, 50, 99" },
      { content: "0, 1, 99, 100", correct: true },
    ],
  },
  {
    domain: "Test design techniques",
    difficulty: "easy", type: "single_choice",
    stem: "Quy tắc duyệt vay dựa trên 3 điều kiện, mỗi điều kiện chỉ nhận đúng hoặc sai và độc lập với nhau. Bảng quyết định đầy đủ (chưa rút gọn) có bao nhiêu cột luật?",
    options: [
      { content: "3" },
      { content: "6" },
      { content: "8", correct: true },
      { content: "9" },
    ],
  },
  {
    domain: "Test design techniques",
    difficulty: "medium", type: "single_choice",
    stem: "Máy trạng thái của đơn hàng có các chuyển hợp lệ: Created→Paid, Created→Cancelled, Paid→Shipped, Paid→Cancelled, Shipped→Delivered. Cancelled và Delivered là trạng thái cuối. Mỗi test case là một chuỗi chuyển liên tiếp bắt đầu từ Created và kết thúc ở trạng thái cuối. Để mỗi chuyển hợp lệ được thực hiện ít nhất một lần, cần tối thiểu bao nhiêu test case?",
    options: [
      { content: "2" },
      { content: "3", correct: true },
      { content: "4" },
      { content: "5" },
    ],
  },
  {
    domain: "Test design techniques",
    difficulty: "medium", type: "single_choice",
    stem: "Cấu hình kiểm tương thích có ba tham số: trình duyệt (3 giá trị), hệ điều hành (3 giá trị), ngôn ngữ (2 giá trị); tổ hợp đầy đủ là 18. Một bộ pairwise phải phủ mọi cặp giá trị của hai tham số bất kỳ ít nhất một lần. Bộ như vậy cần tối thiểu bao nhiêu test?",
    options: [
      { content: "3" },
      { content: "6" },
      { content: "9", correct: true },
      { content: "18" },
    ],
  },
  {
    domain: "Test design techniques",
    difficulty: "hard", type: "single_choice",
    stem: "Đơn được miễn phí giao hàng khi `tong >= 500` (`tong` là số nguyên). Bộ A theo boundary value analysis 2-value thử 499 và 500. Bộ B theo kiểu 3-value quanh biên 500 thử 499, 500 và 501. Cài đặt sai nào lọt qua bộ A nhưng bị bộ B phát hiện?",
    options: [
      { content: "`return tong > 500;`" },
      { content: "`return tong >= 499;`" },
      { content: "`return tong === 500;`", correct: true },
      { content: "`return tong !== 499;`" },
    ],
  },
  {
    domain: "Test design techniques",
    difficulty: "hard", type: "single_choice",
    stem: "`sortAsc` nhận mảng số nguyên và trả về mảng mới đã sắp xếp tăng dần. Test chạy hàm trên nhiều mảng ngẫu nhiên, có mảng chứa giá trị lặp, và đã assert mỗi phần tử của kết quả không lớn hơn phần tử đứng sau. Cần thêm assertion nào để mọi kết quả sai trên các mảng đó đều bị phát hiện?",
    options: [
      { content: "Kết quả có cùng độ dài và cùng tập các giá trị phân biệt với mảng đầu vào" },
      { content: "Mỗi giá trị xuất hiện trong kết quả đúng số lần như trong mảng đầu vào", correct: true },
      { content: "Kết quả có cùng độ dài và cùng tổng các phần tử với mảng đầu vào" },
      { content: "Phần tử đầu và cuối của kết quả là min và max của mảng đầu vào" },
    ],
  },
  {
    domain: "Test design techniques",
    difficulty: "hard", type: "multiple_choice",
    stem: "Đặc tả: đơn được giảm giá khi khách là thành viên, đồng thời có coupon hoặc tổng đơn từ 500 trở lên. Code viết thiếu ngoặc như dưới đây. Chọn các ca test làm lộ lỗi này.\n\n```ts\nconst discounted = isMember && hasCoupon || total >= 500;\n```",
    options: [
      { content: "Thành viên, không có coupon, tổng đơn 600" },
      { content: "Không phải thành viên, có coupon, tổng đơn 600", correct: true },
      { content: "Không phải thành viên, có coupon, tổng đơn 300" },
      { content: "Thành viên, không có coupon, tổng đơn 300" },
      { content: "Không phải thành viên, không có coupon, tổng đơn 600", correct: true },
    ],
  },

  // ───────────── Isolation & test doubles ─────────────
  {
    domain: "Isolation & test doubles",
    difficulty: "easy", type: "single_choice",
    stem: "Hàm `sendWelcomeEmail(user)` gọi `mailer.send(to, subject)`. Test cần xác nhận hàm đã gọi `mailer.send` đúng một lần với địa chỉ của user, và không được phụ thuộc vào máy chủ mail nào. Đối tượng thay thế nào phù hợp nhất cho `mailer`?",
    options: [
      { content: "Stub chỉ trả về giá trị đã định sẵn cho mọi lời gọi, không ghi nhận gì thêm" },
      { content: "Dummy chỉ được truyền vào cho đủ tham số của hàm và không bao giờ bị gọi" },
      { content: "Mailer thật cấu hình trỏ tới một máy chủ SMTP riêng chạy cục bộ trên máy dev" },
      { content: "Spy hoặc mock ghi lại các lời gọi để test kiểm tra sau khi hàm chạy xong", correct: true },
    ],
  },
  {
    domain: "Isolation & test doubles",
    difficulty: "easy", type: "single_choice",
    stem: "Test của `OrderService` cần lưu một đơn rồi đọc lại đúng đơn đó qua `repo.save()` và `repo.findById()`, nhưng không muốn dựng database. Phương án thay thế nào phù hợp nhất cho `repo`?",
    options: [
      { content: "Stub cho `findById` luôn trả về một đơn viết sẵn trong test, không liên quan đến `save`" },
      { content: "Fake repository cài đặt đủ `save` và `findById`, giữ dữ liệu trong một `Map` ở bộ nhớ", correct: true },
      { content: "Spy bao quanh `save` để đếm số lần gọi, còn `findById` trả về `undefined`" },
      { content: "Dummy repository được truyền vào cho đủ tham số nhưng không bao giờ bị gọi" },
    ],
  },
  {
    domain: "Isolation & test doubles",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các dấu hiệu cho thấy bộ test phụ thuộc vào thứ tự chạy hoặc dữ liệu dùng chung.",
    options: [
      { content: "Test chỉ xanh khi chạy sau một test khác, còn chạy riêng lẻ thì đỏ", correct: true },
      { content: "Mỗi test tự dựng fixture của mình trong `beforeEach` và dọn trong `afterEach`" },
      { content: "Test sửa một biến ở cấp module mà các test khác cũng đọc, và không khôi phục lại", correct: true },
      { content: "Mỗi test tạo user với email chứa mã ngẫu nhiên riêng của lần chạy đó" },
      { content: "Test đọc một bản ghi mà test trước đó đã tạo ra trong cùng database", correct: true },
    ],
  },
  {
    domain: "Isolation & test doubles",
    difficulty: "medium", type: "single_choice",
    stem: "Hàm `debounce(fn, 300)` trả về hàm bọc: mỗi lần gọi huỷ hẹn giờ cũ và đặt hẹn giờ mới 300 ms, hết hạn thì mới gọi `fn` (trailing). Test dùng fake timers của Vitest. Hai dòng `console.log` in ra gì?\n\n```ts\nvi.useFakeTimers();\nconst spy = vi.fn();\nconst run = debounce(spy, 300);\nrun();\nvi.advanceTimersByTime(200);\nrun();\nvi.advanceTimersByTime(200);\nconsole.log(spy.mock.calls.length);\nvi.advanceTimersByTime(100);\nconsole.log(spy.mock.calls.length);\n```",
    options: [
      { content: "0 rồi 1", correct: true },
      { content: "1 rồi 1" },
      { content: "0 rồi 2" },
      { content: "1 rồi 2" },
    ],
  },
  {
    domain: "Isolation & test doubles",
    difficulty: "medium", type: "single_choice",
    stem: "`placeOrder` ban đầu gọi `repo.insert(order)` rồi `repo.markPaid(order.id)`. Hai test dùng `vi.fn()` cho repo, mỗi test có một assertion `toHaveBeenCalledWith` cho một trong hai lời gọi đó. Sau khi refactor gộp thành một lời gọi `repo.insertPaid(order)`, đơn vẫn được lưu ở trạng thái đã thanh toán đúng như trước, nhưng cả hai test đỏ. Đâu là xử lý bền nhất cho nguyên nhân gốc?",
    options: [
      { content: "Đưa lại lời gọi `repo.markPaid` vào code production để các test cũ xanh trở lại" },
      { content: "Dùng fake repository trong bộ nhớ và assert trạng thái của đơn sau `placeOrder`, thay vì assert từng lời gọi", correct: true },
      { content: "Sửa hai assertion cho khớp lời gọi `insertPaid`, rồi giữ nguyên cách kiểm tra bằng `toHaveBeenCalledWith`" },
      { content: "Đánh dấu cả hai test là `skip` cho tới khi team chốt xong thiết kế cuối cùng của repository" },
    ],
  },
  {
    domain: "Isolation & test doubles",
    difficulty: "medium", type: "multiple_choice",
    stem: "Playwright Test chạy nhiều worker song song. Test ở nhiều file spec cùng dùng tài khoản `qa@example.com`: mỗi test đổi mật khẩu, kiểm tra, rồi đổi lại mật khẩu cũ. Thỉnh thoảng có test đăng nhập thất bại. Chọn các cách sửa mà vẫn giữ việc chạy song song giữa các file.",
    options: [
      { content: "Đặt `fullyParallel: false` trong cấu hình để các test trong cùng file không chạy song song" },
      { content: "Mỗi worker dùng một tài khoản riêng, tạo qua API trong fixture mức worker", correct: true },
      { content: "Mỗi test tạo một tài khoản có email duy nhất rồi chỉ dùng tài khoản đó", correct: true },
      { content: "Đặt `test.describe.configure({ mode: 'serial' })` trong từng file để các test không đè nhau" },
    ],
  },
  {
    domain: "Isolation & test doubles",
    difficulty: "hard", type: "single_choice",
    stem: "Vitest 4, `./api` export hàm `getUser`. Chạy file test sau thì chuyện gì xảy ra?\n\n```ts\nimport { expect, it, vi } from 'vitest';\nimport { getUser } from './api';\n\nconst getUserMock = vi.fn(() => 'mock');\nvi.mock('./api', () => ({ getUser: getUserMock }));\n\nit('dùng bản mock', () => {\n  expect(getUser()).toBe('mock');\n});\n```",
    options: [
      { content: "File test lỗi khi nạp: `vi.mock` được đưa lên trước, factory chạy trước khi `getUserMock` được khởi tạo", correct: true },
      { content: "Test xanh: `getUser` chính là `getUserMock` nên trả về chuỗi `'mock'`" },
      { content: "Test đỏ ở assertion, vì `vi.mock` chỉ ảnh hưởng các import đứng sau nó trong file nên `getUser` là bản thật" },
      { content: "Test xanh nhưng Vitest in cảnh báo vì factory của `vi.mock` tham chiếu một biến bên ngoài" },
    ],
  },
  {
    domain: "Isolation & test doubles",
    difficulty: "hard", type: "single_choice",
    stem: "Vitest với fake timers. Hai dòng `console.log` in ra gì?\n\n```ts\nvi.useFakeTimers();\nlet done = false;\nnew Promise<void>((resolve) => setTimeout(resolve, 1000)).then(() => {\n  done = true;\n});\n\nvi.advanceTimersByTime(1000);\nconsole.log(done);\nawait vi.advanceTimersByTimeAsync(0);\nconsole.log(done);\n```",
    options: [
      { content: "false rồi false" },
      { content: "true rồi true" },
      { content: "Ném lỗi vì fake timers không điều khiển được code dùng Promise" },
      { content: "false rồi true", correct: true },
    ],
  },

  // ───────────── UI & API automation ─────────────
  {
    domain: "UI & API automation",
    difficulty: "easy", type: "multiple_choice",
    stem: "Giao diện sắp đổi tên class CSS và thứ tự các phần tử. Chọn các locator của Playwright Test ít bị vỡ nhất khi đó.",
    options: [
      { content: "`page.locator('form > div:nth-child(3) > button')`" },
      { content: "`page.getByRole('button', { name: 'Lưu' })`", correct: true },
      { content: "`page.getByLabel('Email')` cho ô nhập có nhãn Email", correct: true },
      { content: "`page.locator(\"//div[@id='root']/div[2]/form/button[1]\")`" },
    ],
  },
  {
    domain: "UI & API automation",
    difficulty: "easy", type: "single_choice",
    stem: "Test Playwright sau có lỗi gì đáng kể nhất?\n\n```ts\ntest('chuyển sang trang thanh toán', async ({ page }) => {\n  await page.goto('/cart');\n  page.getByRole('button', { name: 'Thanh toán' }).click();\n  await expect(page).toHaveURL(/checkout/);\n});\n```",
    options: [
      { content: "`getByRole` chỉ thấy phần tử có ghi sẵn thuộc tính `role`, nên bỏ qua thẻ `<button>` thông thường" },
      { content: "`toHaveURL` chỉ đọc URL đúng một lần, nên phải gọi `page.waitForURL()` ngay trước dòng đó" },
      { content: "`goto` không chờ trang tải, nên phải thêm `page.waitForTimeout()` trước khi nhấp vào nút" },
      { content: "`click()` trả về Promise mà không được `await`, nên test chạy tiếp khi thao tác nhấp chưa xong", correct: true },
    ],
  },
  {
    domain: "UI & API automation",
    difficulty: "medium", type: "multiple_choice",
    stem: "Chọn các nhận định đúng về cơ chế chờ của Playwright Test.",
    options: [
      { content: "`click()` chờ phần tử visible, stable, enabled và không bị che trước khi nhấp", correct: true },
      { content: "`expect(await locator.textContent()).toBe('Xong')` thử lại đến khi nội dung khớp hoặc hết timeout" },
      { content: "`locator.count()` chờ đến khi có ít nhất một phần tử khớp rồi mới trả số lượng" },
      { content: "`locator.isVisible()` trả về trạng thái tại thời điểm gọi, không chờ phần tử xuất hiện", correct: true },
      { content: "`await expect(locator).toHaveText('Xong')` thử lại đến khi khớp hoặc hết timeout", correct: true },
    ],
  },
  {
    domain: "UI & API automation",
    difficulty: "medium", type: "single_choice",
    stem: "Bộ 200 test Playwright đều cần đăng nhập, mỗi test hiện tự gõ form đăng nhập mất khoảng 4 giây. Các test chỉ đọc dữ liệu, không đổi trạng thái của tài khoản. Cách nào giảm thời gian mà không làm test phụ thuộc nhau?",
    options: [
      { content: "Đăng nhập một lần ở project setup, lưu `storageState` ra file, rồi mọi test nạp lại file đó", correct: true },
      { content: "Gộp 200 test thành một test dài, đăng nhập một lần ở đầu rồi chạy tuần tự các bước còn lại" },
      { content: "Mở một `page` đã đăng nhập ở cấp module của mỗi file và cho các test trong file dùng chung" },
      { content: "Chuyển bước gõ form vào `beforeEach` trong một fixture chung để các file không phải lặp lại code" },
    ],
  },
  {
    domain: "UI & API automation",
    difficulty: "easy", type: "single_choice",
    stem: "Đặc tả: khách chỉ được xem đơn của chính mình. Middleware `requireToken` trả 401 khi token thiếu, hết hạn hoặc sai chữ ký. Với code dưới đây, test nào sẽ đỏ và làm lộ lỗi?\n\n```ts\napp.get('/orders/:id', requireToken, async (req, res) => {\n  const order = await db.orders.findById(req.params.id);\n  if (!order) return res.sendStatus(404);\n  res.json(order);\n});\n```",
    options: [
      { content: "Khách B dùng token còn hạn của mình để xem đơn của A, mong đợi bị từ chối", correct: true },
      { content: "Khách A dùng token đã hết hạn để xem đơn của chính mình, mong đợi 401" },
      { content: "Khách A dùng token còn hạn để xem một mã đơn không tồn tại, mong đợi 404" },
      { content: "Khách A dùng token bị sửa phần chữ ký để xem đơn của mình, mong đợi 401" },
    ],
  },
  {
    domain: "UI & API automation",
    difficulty: "medium", type: "single_choice",
    stem: "Trang `/products` gọi `GET /api/products` (không có query string) ngay khi tải. Test Playwright dưới đây thỉnh thoảng đỏ vì có lúc trang hiện dữ liệu thật. Nguyên nhân là gì?\n\n```ts\ntest('danh sách rỗng', async ({ page }) => {\n  await page.goto('/products');\n  await page.route('**/api/products', (route) => route.fulfill({ json: [] }));\n  await expect(page.getByText('Chưa có sản phẩm')).toBeVisible();\n});\n```",
    options: [
      { content: "Lúc route được đăng ký, request của trang có thể đã được gửi tới server thật", correct: true },
      { content: "`route.fulfill` bỏ qua mảng rỗng và chuyển tiếp request tới server thật" },
      { content: "`page.route` chỉ chặn request gửi bằng `page.request`, không chặn `fetch` của trang" },
      { content: "Mẫu `**/api/products` không khớp URL đầy đủ nên có lúc request không bị chặn" },
    ],
  },
  {
    domain: "UI & API automation",
    difficulty: "hard", type: "single_choice",
    stem: "API xoá trả về 500 và khoảng 1 giây sau khi nhấp, trang hiện dòng \"Xoá thất bại\" cho tới khi người dùng đóng nó. Test Playwright dưới đây vẫn xanh. Vì sao?\n\n```ts\nawait page.getByRole('button', { name: 'Xoá' }).click();\nawait expect(page.getByText('Xoá thất bại')).not.toBeVisible();\n```",
    options: [
      { content: "`not.toBeVisible()` chờ hết 5 giây rồi mới kiểm một lần, khi đó dòng báo lỗi đã ẩn" },
      { content: "`not.toBeVisible()` chỉ theo dõi phần tử có trong DOM lúc gọi, bỏ qua phần tử thêm sau" },
      { content: "`not.toBeVisible()` đạt ngay ở lần kiểm đầu, khi dòng báo lỗi còn chưa hiện ra", correct: true },
      { content: "`getByText` ném lỗi vì không tìm thấy phần tử, và `not` đổi lỗi đó thành kết quả đạt" },
    ],
  },
  {
    domain: "UI & API automation",
    difficulty: "hard", type: "single_choice",
    stem: "`POST /payments` xử lý header `Idempotency-Key` theo ba bước: (1) tìm key trong bảng `keys`, có thì trả kết quả đã lưu; (2) chưa có thì tạo khoản thanh toán; (3) ghi key cùng kết quả vào bảng. Bảng không có unique constraint và không có khoá nào khác. Test hiện tại gửi một request, chờ xong, gửi lại cùng key và body, rồi thấy chỉ có một khoản thanh toán. Production vẫn đôi khi tạo hai khoản cho một key. Test nào có khả năng làm lộ lỗi này nhất?",
    options: [
      { content: "Lặp lại test hiện tại 100 lần, mỗi lần dùng một key mới và đếm số khoản của key đó" },
      { content: "Gửi hai request cùng key và body gần như cùng lúc, rồi đếm số khoản của key đó", correct: true },
      { content: "Gửi hai request tuần tự cùng key nhưng khác `amount`, rồi đếm số khoản của key đó" },
      { content: "Gửi hai request cùng lúc với hai key khác nhau, rồi đếm số khoản của từng key" },
    ],
  },

  // ───────────── Reliability & CI ─────────────
  {
    domain: "Reliability & CI",
    difficulty: "easy", type: "single_choice",
    stem: "Test E2E có `await sleep(3000)` để chờ danh sách tải xong rồi mới assert. Trên CI chậm thỉnh thoảng đỏ, còn trên máy nhanh thì mỗi lần thừa vài giây. Cách sửa tốt nhất là gì?",
    options: [
      { content: "Tăng thời gian `sleep` lên 10 giây để đủ cho cả những lần CI chậm nhất" },
      { content: "Thêm `retries` để lần chạy lại sau `sleep` có nhiều khả năng đủ thời gian hơn" },
      { content: "Thay `sleep` bằng việc thăm dò đến khi danh sách xuất hiện hoặc hết timeout", correct: true },
      { content: "Giảm `sleep` xuống 500 ms và chạy test trên máy mạnh hơn để vừa nhanh vừa ổn định" },
    ],
  },
  {
    domain: "Reliability & CI",
    difficulty: "easy", type: "single_choice",
    stem: "Team bật `retries: 3` cho toàn bộ bộ E2E; tỉ lệ lần chạy CI đỏ giảm từ 20% xuống 2%. Kết luận nào hợp lý nhất?",
    options: [
      { content: "Độ ổn định đã tăng gấp 10 lần nên không cần điều tra thêm gì nữa" },
      { content: "Retry giúp bắt lỗi thật tốt hơn vì mỗi test được chạy tới bốn lần" },
      { content: "Lỗi chập chờn có thể vẫn còn nguyên và chỉ bị che; cần theo dõi các test chỉ xanh sau khi chạy lại", correct: true },
      { content: "Tỉ lệ đỏ giảm chứng tỏ các lỗi trước đây đều do môi trường CI chứ không do test" },
    ],
  },
  {
    domain: "Reliability & CI",
    difficulty: "medium", type: "single_choice",
    stem: "Bộ có 200 test độc lập. Mỗi test, khi code đúng, vẫn đỏ giả với xác suất 0,3% mỗi lần chạy. Xác suất có ít nhất một test đỏ giả trong một lần chạy cả bộ gần nhất với giá trị nào?",
    options: [
      { content: "0,3%" },
      { content: "45%", correct: true },
      { content: "55%" },
      { content: "60%" },
    ],
  },
  {
    domain: "Reliability & CI",
    difficulty: "medium", type: "multiple_choice",
    stem: "Một E2E đỏ giả khoảng 1 trong 10 lần chạy và đang chặn merge PR của cả team. Chọn các việc nên làm.",
    options: [
      { content: "Chuyển test sang nhóm không chặn merge, kèm người phụ trách và hạn sửa", correct: true },
      { content: "Tắt hẳn test bằng `test.skip` cho tới khi có người dùng báo lỗi ở luồng đó" },
      { content: "Đặt `retries: 10` riêng cho test này và giữ nó trong nhóm chặn merge như cũ" },
      { content: "Chạy lặp lại riêng test đó nhiều lần kèm trace để tìm nguyên nhân gốc", correct: true },
    ],
  },
  {
    domain: "Reliability & CI",
    difficulty: "medium", type: "single_choice",
    stem: "Bộ Playwright Test chạy 40 phút trên một máy CI 4 core, CPU gần như đầy tải suốt lượt chạy. Các test độc lập, thời lượng tương đương nhau. Cách nào có khả năng đưa thời gian xuống khoảng 10 phút mà không đổi nội dung test?",
    options: [
      { content: "Tăng `--workers` từ 4 lên 16 trên chính máy đó để có gấp bốn lần số test chạy cùng lúc" },
      { content: "Gộp các file spec nhỏ thành vài file lớn để bớt số lần worker phải khởi động" },
      { content: "Giảm timeout của mỗi test còn một phần tư để các test chậm kết thúc sớm hơn" },
      { content: "Chia bộ test thành 4 shard (`--shard=i/4`), mỗi shard chạy trên một máy CI riêng", correct: true },
    ],
  },
  {
    domain: "Reliability & CI",
    difficulty: "hard", type: "single_choice",
    stem: "`formatDateVN(d)` phải trả về ngày `dd/MM/yyyy` theo giờ Việt Nam (UTC+7). Team muốn test cho cùng kết quả ở mọi giờ chạy CI, đồng thời phải đỏ nếu ai đó sửa nhầm hàm thành lấy ngày theo UTC. Trong test, `EXPECTED` là ngày đúng theo giờ Việt Nam, được viết sẵn. Nên đặt `NOW` là thời điểm nào?\n\n```ts\nvi.setSystemTime(new Date(NOW));\nexpect(formatDateVN(new Date())).toBe(EXPECTED);\n```",
    options: [
      { content: "`'2026-03-10T00:00:00Z'`" },
      { content: "`'2026-03-10T10:00:00Z'`" },
      { content: "`'2026-03-10T16:59:59Z'`" },
      { content: "`'2026-03-10T17:00:00Z'`", correct: true },
    ],
  },
  {
    domain: "Reliability & CI",
    difficulty: "hard", type: "single_choice",
    stem: "Playwright Test được cấu hình `retries: 2` và `use: { trace: 'on-first-retry' }`. Một test đỏ ở lần chạy đầu, đỏ ở lần chạy lại thứ nhất và xanh ở lần chạy lại thứ hai. Có trace của lần nào, và báo cáo xếp test này vào loại gì?",
    options: [
      { content: "Lần chạy đầu; loại failed" },
      { content: "Cả hai lần chạy lại; loại passed" },
      { content: "Cả ba lần chạy; loại failed" },
      { content: "Lần chạy lại thứ nhất; loại flaky", correct: true },
    ],
  },
  {
    domain: "Reliability & CI",
    difficulty: "hard", type: "multiple_choice",
    stem: "Bộ có 300 test độc lập, mỗi test đỏ giả với xác suất 1% mỗi lần chạy. CI đặt `retries: 1`: một test chỉ bị tính là đỏ khi cả lần đầu lẫn lần chạy lại đều đỏ, các lần chạy độc lập nhau. Chọn các nhận định đúng.",
    options: [
      { content: "Xác suất một lượt CI bị đỏ giả là khoảng 3%", correct: true },
      { content: "Trung bình mỗi lượt CI chỉ có khoảng 0,03 test phải chạy lại" },
      { content: "Nếu bỏ retry, khoảng 95% số lượt CI sẽ bị đỏ giả", correct: true },
      { content: "Một lỗi thật khiến test đỏ ở mọi lần chạy có 1% khả năng bị retry che mất" },
      { content: "Lỗi thật chỉ làm test đỏ ở 10% số lần chạy sẽ khiến test bị tính đỏ ở khoảng 1% số lượt CI", correct: true },
    ],
  },
];
