import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 15 medium · 12 hard; 8 câu multiple_choice; 6–7 câu/domain. Playwright Test cho TypeScript, Chromium.
// Đáp án về hành vi locator, chờ, assertion, fixture và thứ tự chạy đã chạy thật bằng Playwright 1.66.
export const PLAYWRIGHT: SkillSeedQuestion[] = [
  // Locators & strictness
  {
    domain: "Locators & strictness",
    difficulty: "easy", type: "single_choice",
    stem: "Trang có ba nút cùng tên \"Xoá\", đều đang hiển thị. Điều gì xảy ra khi chạy dòng sau?\n\n```ts\nawait page.getByRole('button', { name: 'Xoá' }).click();\n```",
    options: [
      { content: "Nhấp lần lượt cả ba nút theo thứ tự trong DOM" },
      { content: "Nhấp vào nút nằm gần vùng nhìn thấy nhất" },
      { content: "Nhấp vào nút đứng đầu tiên trong DOM" },
      { content: "Ném lỗi vì locator khớp nhiều hơn một phần tử", correct: true },
    ],
  },
  {
    domain: "Locators & strictness",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các locator tìm được ô nhập trong đoạn HTML sau (cấu hình Playwright mặc định).\n\n```html\n<label for=\"mail\">Email</label>\n<input id=\"mail\" type=\"text\" placeholder=\"ten@congty.vn\">\n```",
    options: [
      { content: "`page.getByText('ten@congty.vn')`" },
      { content: "`page.getByRole('textbox', { name: 'Email' })`", correct: true },
      { content: "`page.getByPlaceholder('ten@congty.vn')`", correct: true },
      { content: "`page.getByTestId('mail')`" },
      { content: "`page.getByLabel('Email')`", correct: true },
    ],
  },
  {
    domain: "Locators & strictness",
    difficulty: "medium", type: "single_choice",
    stem: "Cần nhấp nút \"Xoá\" ở đúng dòng \"Bút bi\". Cách nào làm được?\n\n```html\n<table>\n  <tr><td>Bút bi</td><td><button>Xoá</button></td></tr>\n  <tr><td>Vở ô ly</td><td><button>Xoá</button></td></tr>\n</table>\n```",
    options: [
      { content: "`page.getByRole('row').getByRole('button', { name: 'Xoá' }).last().click()`" },
      { content: "`page.getByRole('button', { name: 'Xoá' }).filter({ hasText: 'Bút bi' }).click()`" },
      { content: "`page.getByRole('row').filter({ hasText: 'Bút bi' }).getByRole('button').click()`", correct: true },
      { content: "`page.getByText('Bút bi').getByRole('button', { name: 'Xoá' }).click()`" },
    ],
  },
  {
    domain: "Locators & strictness",
    difficulty: "medium", type: "single_choice",
    stem: "Với HTML sau, hai dòng `console.log` in ra lần lượt những số nào?\n\n```html\n<button>Lưu</button>\n<button>Lưu nháp</button>\n<button>LƯU VÀ ĐÓNG</button>\n<a href=\"#\">Lưu</a>\n```\n\n```ts\nconsole.log(await page.getByRole('button', { name: 'Lưu' }).count());\nconsole.log(await page.getByRole('button', { name: 'Lưu', exact: true }).count());\n```",
    options: [
      { content: "4 và 2" },
      { content: "3 và 1", correct: true },
      { content: "2 và 1" },
      { content: "1 và 1" },
    ],
  },
  {
    domain: "Locators & strictness",
    difficulty: "medium", type: "single_choice",
    stem: "Danh sách đang có 2 mục. Nhấp \"Thêm\" thì trang thêm ngay một mục nữa. Dòng cuối in ra gì?\n\n```ts\nconst items = page.getByRole('listitem');\nconst texts = await items.allTextContents();\nconst before = await items.count();\nawait page.getByRole('button', { name: 'Thêm' }).click();\nconsole.log(before, await items.count(), texts.length);\n```",
    options: [
      { content: "2 3 3" },
      { content: "3 3 2" },
      { content: "2 2 2" },
      { content: "2 3 2", correct: true },
    ],
  },
  {
    domain: "Locators & strictness",
    difficulty: "hard", type: "single_choice",
    stem: "Với HTML sau, hai dòng `console.log` in ra lần lượt những số nào?\n\n```html\n<section>\n  <div class=\"card\"><h3>A1</h3></div>\n  <div class=\"card\"><h3>A2</h3></div>\n  <div class=\"card\"><p>Trống</p></div>\n</section>\n```\n\n```ts\nconst cards = page.locator('.card');\nconsole.log(await cards.filter({ has: page.locator('h3') }).count());\nconsole.log(await cards.filter({ has: page.locator('section h3') }).count());\n```",
    options: [
      { content: "2 và 2" },
      { content: "3 và 0" },
      { content: "2 và 3" },
      { content: "2 và 0", correct: true },
    ],
  },
  {
    domain: "Locators & strictness",
    difficulty: "hard", type: "multiple_choice",
    stem: "`rows` là locator khớp đúng ba phần tử đang hiển thị, có chữ lần lượt là `a`, `b`, `c`. Chọn các dòng chạy xong mà không báo lỗi.",
    options: [
      { content: "`await rows.count();`", correct: true },
      { content: "`await expect(rows).toBeVisible();`" },
      { content: "`await rows.textContent();`" },
      { content: "`await rows.allTextContents();`", correct: true },
      { content: "`await expect(rows).toHaveText(['a', 'b', 'c']);`", correct: true },
    ],
  },
  // Actions & auto-waiting
  {
    domain: "Actions & auto-waiting",
    difficulty: "easy", type: "single_choice",
    stem: "Ô nhập đang có sẵn chữ `abc`. Sau đoạn sau, giá trị của ô là gì?\n\n```ts\nconst box = page.getByRole('textbox');\nawait box.fill('xyz');\nawait box.press('End');\nawait box.pressSequentially('1');\n```",
    options: [
      { content: "abcxyz1" },
      { content: "xyz1", correct: true },
      { content: "1" },
      { content: "abc1" },
    ],
  },
  {
    domain: "Actions & auto-waiting",
    difficulty: "easy", type: "single_choice",
    stem: "Nút \"Đặt hàng\" hiển thị ngay nhưng ở trạng thái `disabled` trong 2 giây đầu. Test chạy `await page.getByRole('button', { name: 'Đặt hàng' }).click()` ngay khi trang vừa mở, timeout mặc định. Điều gì xảy ra?",
    options: [
      { content: "Cú nhấp được giữ lại tới khi nút hết `disabled` rồi mới gửi", correct: true },
      { content: "Cú nhấp được gửi ngay, nút không phản ứng và test chạy tiếp" },
      { content: "Test đỏ ngay vì nút đang ở trạng thái `disabled`" },
      { content: "Trang được tải lại vài lần tới khi nút hết `disabled`" },
    ],
  },
  {
    domain: "Actions & auto-waiting",
    difficulty: "medium", type: "multiple_choice",
    stem: "Chọn những điều `locator.click()` tự chờ trước khi nhấp, khi không truyền tuỳ chọn nào.",
    options: [
      { content: "Mọi ảnh trên trang đã tải xong" },
      { content: "Phần tử không ở trạng thái `disabled`", correct: true },
      { content: "Điểm sắp nhấp không bị phần tử khác che", correct: true },
      { content: "Mọi request mạng của trang đã kết thúc" },
      { content: "Phần tử đứng yên, không còn đang chạy hiệu ứng di chuyển", correct: true },
    ],
  },
  {
    domain: "Actions & auto-waiting",
    difficulty: "medium", type: "single_choice",
    stem: "Nút \"Lưu\" đang bị một lớp phủ \"Đang tải\" che kín. Lớp phủ tự biến mất sau 3 giây. Test chạy `await saveButton.click({ force: true })` ngay lúc lớp phủ còn hiện. Điều gì xảy ra?",
    options: [
      { content: "Cú nhấp xuyên qua lớp phủ, handler của nút chạy ngay" },
      { content: "Cú nhấp đợi lớp phủ biến mất rồi mới gửi, handler của nút chạy sau khoảng 3 giây" },
      { content: "Lệnh ném lỗi ngay vì nút đang bị phần tử khác che" },
      { content: "Cú nhấp được gửi ngay nhưng rơi vào lớp phủ, handler của nút không chạy", correct: true },
    ],
  },
  {
    domain: "Actions & auto-waiting",
    difficulty: "medium", type: "single_choice",
    stem: "Nhấp liên kết \"In hoá đơn\" mở một tab mới. Đoạn nào lấy được trang mới một cách ổn định?",
    options: [
      { content: "`const tab = await page.waitForEvent('popup'); await link.click();`" },
      { content: "`const p = page.waitForEvent('popup'); await link.click(); const tab = await p;`", correct: true },
      { content: "`await link.click(); const tab = context.pages()[1];`" },
      { content: "`await link.click(); const tab = await page.waitForEvent('popup');`" },
    ],
  },
  {
    domain: "Actions & auto-waiting",
    difficulty: "hard", type: "single_choice",
    stem: "Nhấp \"Gửi\" thì khoảng 500 ms sau mới hiện hộp thoại xác nhận; bấm \"Đồng ý\" trong đó thì trang hiện \"Đã gửi\". Test sau cho kết quả gì?\n\n```ts\nawait page.getByRole('button', { name: 'Gửi' }).click();\nif (await page.getByRole('dialog').isVisible()) {\n  await page.getByRole('button', { name: 'Đồng ý' }).click();\n}\nawait expect(page.getByText('Đã gửi')).toBeVisible();\n```",
    options: [
      { content: "Đỏ ở `isVisible()`, vì hộp thoại chưa có trong DOM" },
      { content: "Xanh, vì `isVisible()` chờ được hộp thoại hiện ra" },
      { content: "Đỏ ở lệnh nhấp \"Đồng ý\", vì hộp thoại chưa kịp hiện" },
      { content: "Đỏ ở dòng cuối, vì khối `if` đã bị bỏ qua", correct: true },
    ],
  },
  {
    domain: "Actions & auto-waiting",
    difficulty: "hard", type: "single_choice",
    stem: "Nút \"Xoá\" chạy `status.textContent = confirm('Xoá?') ? 'đã xoá' : 'giữ lại'`. Điều gì xảy ra khi chạy test sau?\n\n```ts\npage.on('dialog', (dialog) => console.log(dialog.message()));\nawait page.getByRole('button', { name: 'Xoá' }).click();\nconsole.log(await page.locator('#status').textContent());\n```",
    options: [
      { content: "In `Xoá?` rồi treo ở `click()` cho tới khi hết thời gian", correct: true },
      { content: "In `Xoá?` rồi in `giữ lại`" },
      { content: "Treo ở `click()`, không in được dòng nào" },
      { content: "In `Xoá?` rồi in `đã xoá`" },
    ],
  },
  // Assertions
  {
    domain: "Assertions",
    difficulty: "easy", type: "multiple_choice",
    stem: "Số trong giỏ hàng cập nhật trễ khoảng 1 giây sau khi thêm hàng. Chọn các assertion tự thử lại cho tới khi đạt hoặc hết thời gian chờ.",
    options: [
      { content: "`await expect(badge).toHaveText('3');`", correct: true },
      { content: "`expect(await badge.innerText()).toBe('3');`" },
      { content: "`await expect(items).toHaveCount(3);`", correct: true },
      { content: "`expect(await items.count()).toBe(3);`" },
    ],
  },
  {
    domain: "Assertions",
    difficulty: "easy", type: "single_choice",
    stem: "Phần tử `total` hiển thị `Tổng: 120.000đ`. Assertion nào đạt?",
    options: [
      { content: "`await expect(total).toContainText('120.000');`", correct: true },
      { content: "`await expect(total).toHaveText('Tổng');`" },
      { content: "`await expect(total).toContainText('tổng: 120');`" },
      { content: "`await expect(total).toHaveText('120.000đ');`" },
    ],
  },
  {
    domain: "Assertions",
    difficulty: "medium", type: "single_choice",
    stem: "Tiêu đề trang là \"Giỏ hàng\" và trang có 2 sản phẩm. Test sau cho kết quả gì?\n\n```ts\nawait expect.soft(page.getByRole('heading')).toHaveText('Thanh toán');\nconsole.log('A');\nawait expect(page.getByRole('listitem')).toHaveCount(5);\nconsole.log('B');\n```",
    options: [
      { content: "In `A` và `B`; test đỏ và báo cáo có hai lỗi" },
      { content: "In `A`; test đỏ và báo cáo có một lỗi" },
      { content: "Không in gì; test đỏ và báo cáo có một lỗi" },
      { content: "In `A`; test đỏ và báo cáo có hai lỗi", correct: true },
    ],
  },
  {
    domain: "Assertions",
    difficulty: "medium", type: "multiple_choice",
    stem: "Danh sách `rows` gồm ba phần tử có chữ lần lượt là `Táo`, `Cam`, `Ổi`. Chọn các assertion đạt.",
    options: [
      { content: "`await expect(rows).toContainText(['Táo', 'Ổi']);`", correct: true },
      { content: "`await expect(rows).toContainText(['Ổi', 'Táo']);`" },
      { content: "`await expect(rows).toHaveText(['Táo', 'Ổi']);`" },
      { content: "`await expect(rows).toHaveText([/^T/, 'Cam', 'Ổi']);`", correct: true },
    ],
  },
  {
    domain: "Assertions",
    difficulty: "medium", type: "single_choice",
    stem: "Hàm `getStatus(7)` gọi API và trả về `Promise<string>`; công việc số 7 chuyển sang `'done'` sau khoảng 3 giây. Dòng nào chờ được đến lúc đó?",
    options: [
      { content: "`await expect(getStatus(7)).resolves.toBe('done');`" },
      { content: "`await expect.poll(() => getStatus(7)).toBe('done');`", correct: true },
      { content: "`expect(await getStatus(7)).toBe('done');`" },
      { content: "`expect.soft(await getStatus(7)).toBe('done');`" },
    ],
  },
  {
    domain: "Assertions",
    difficulty: "hard", type: "single_choice",
    stem: "Cấu hình có `timeout: 30_000` và `expect: { timeout: 5_000 }`. Test gồm 8 bước giống nhau: nhấp \"Tiếp\" rồi `await expect(heading).toHaveText(...)`. Ở mỗi bước, tiêu đề đổi đúng sau 4,5 giây; các lệnh khác gần như tức thì. Test cho kết quả gì?",
    options: [
      { content: "Xanh sau khoảng 36 giây, vì từng assertion đều đạt trước hạn 5 giây" },
      { content: "Đỏ ở bước thứ 2, vì hạn 5 giây được dùng chung cho mọi assertion" },
      { content: "Đỏ ở bước thứ 7, vì cả test vượt quá 30 giây", correct: true },
      { content: "Đỏ ở bước thứ 8, vì đó là bước cuối vượt quá 30 giây" },
    ],
  },
  {
    domain: "Assertions",
    difficulty: "hard", type: "single_choice",
    stem: "Nhãn `state` hiện \"Đang tải\" trong 1 giây đầu, rồi \"Đang xử lý\" trong 10 giây, rồi \"Xong\". Cấu hình mặc định, đoạn sau chạy ngay khi trang mở. Kết quả là gì?\n\n```ts\nawait expect(state).not.toHaveText('Đang tải');\nconsole.log(await state.textContent());\n```",
    options: [
      { content: "Assertion đỏ sau 5 giây" },
      { content: "In \"Đang xử lý\"", correct: true },
      { content: "In \"Xong\"" },
      { content: "In \"Đang tải\"" },
    ],
  },
  // Fixtures, hooks & isolation
  {
    domain: "Fixtures, hooks & isolation",
    difficulty: "easy", type: "single_choice",
    stem: "Hai test nằm cùng file, dùng fixture `page` và chạy lần lượt trong một worker. Test thứ hai in ra gì?\n\n```ts\ntest('một', async ({ page }) => {\n  await page.goto('/');\n  await page.evaluate(() => localStorage.setItem('theme', 'dark'));\n});\n\ntest('hai', async ({ page }) => {\n  await page.goto('/');\n  console.log(await page.evaluate(() => localStorage.getItem('theme')));\n});\n```",
    options: [
      { content: "null", correct: true },
      { content: "undefined" },
      { content: "dark" },
      { content: "Lỗi, vì `page` đã bị đóng sau test thứ nhất" },
    ],
  },
  {
    domain: "Fixtures, hooks & isolation",
    difficulty: "easy", type: "single_choice",
    stem: "File test có 3 test đều xanh, chạy bằng một worker. `beforeAll` và `beforeEach` trong file đó chạy tổng cộng bao nhiêu lần?",
    options: [
      { content: "`beforeAll` 1 lần, `beforeEach` 3 lần", correct: true },
      { content: "`beforeAll` 3 lần, `beforeEach` 3 lần" },
      { content: "`beforeAll` 3 lần, `beforeEach` 1 lần" },
      { content: "`beforeAll` 1 lần, `beforeEach` 1 lần" },
    ],
  },
  {
    domain: "Fixtures, hooks & isolation",
    difficulty: "easy", type: "single_choice",
    stem: "Chạy test sau, các dòng được in theo thứ tự nào?\n\n```ts\nconst test = base.extend<{ user: string }>({\n  user: async ({}, use) => {\n    console.log('tạo');\n    await use('an');\n    console.log('xoá');\n  },\n});\n\ntest('a', async ({ user }) => {\n  console.log('chạy ' + user);\n});\n```",
    options: [
      { content: "tạo, chạy an, xoá", correct: true },
      { content: "tạo, chạy an" },
      { content: "tạo, xoá, chạy an" },
      { content: "chạy an, tạo, xoá" },
    ],
  },
  {
    domain: "Fixtures, hooks & isolation",
    difficulty: "medium", type: "single_choice",
    stem: "File có hai test, đều xanh và chạy trong cùng một worker. Phần khởi tạo của `db`, `user`, `cart` chạy lần lượt bao nhiêu lần?\n\n```ts\nconst test = base.extend<{ user: string; cart: string }, { db: string }>({\n  db: [async ({}, use) => { await use('db'); }, { scope: 'worker' }],\n  user: async ({ db }, use) => { await use('user'); },\n  cart: async ({}, use) => { await use('cart'); },\n});\n\ntest('một', async ({ user }) => {});\ntest('hai', async ({ user, db }) => {});\n```",
    options: [
      { content: "1, 1, 0" },
      { content: "2, 2, 2" },
      { content: "1, 2, 0", correct: true },
      { content: "1, 2, 2" },
    ],
  },
  {
    domain: "Fixtures, hooks & isolation",
    difficulty: "medium", type: "multiple_choice",
    stem: "Hai test trong cùng file chạy lần lượt trong một worker, test đầu xanh. Chọn những thứ test đầu để lại mà test sau nhìn thấy được.",
    options: [
      { content: "Cookie mà trang đặt qua fixture `page`" },
      { content: "Phiên đăng nhập mà test đầu thực hiện trên một `page` dùng chung, được mở sẵn ở `beforeAll`", correct: true },
      { content: "`sessionStorage` của trang mở bằng fixture `page`" },
      { content: "Bản ghi được tạo trong cơ sở dữ liệu của server", correct: true },
      { content: "Giá trị mà test đầu gán cho biến `let` khai báo ở đầu file", correct: true },
    ],
  },
  {
    domain: "Fixtures, hooks & isolation",
    difficulty: "hard", type: "single_choice",
    stem: "File có ba test và một `beforeAll`, chạy với `workers: 1`, `retries: 1`. Test thứ hai luôn đỏ, hai test kia luôn xanh. `beforeAll` chạy tổng cộng bao nhiêu lần?",
    options: [
      { content: "2" },
      { content: "1" },
      { content: "3", correct: true },
      { content: "4" },
    ],
  },
  {
    domain: "Fixtures, hooks & isolation",
    difficulty: "hard", type: "single_choice",
    stem: "Chạy test sau, các dòng được in theo thứ tự nào?\n\n```ts\nconst test = base.extend<{ db: string; user: string }>({\n  db: async ({}, use) => { console.log('+db'); await use('db'); console.log('-db'); },\n  user: async ({ db }, use) => { console.log('+user'); await use('an'); console.log('-user'); },\n});\n\ntest.beforeEach(() => console.log('trước'));\ntest.afterEach(() => console.log('sau'));\ntest('a', async ({ user, db }) => console.log('test'));\n```",
    options: [
      { content: "trước, +user, +db, test, sau, -db, -user" },
      { content: "trước, +db, +user, test, -user, -db, sau" },
      { content: "trước, +db, +user, test, sau, -user, -db", correct: true },
      { content: "+db, +user, trước, test, sau, -user, -db" },
    ],
  },
  // Network & authentication
  {
    domain: "Network & authentication",
    difficulty: "easy", type: "single_choice",
    stem: "Test đặt route sau trước khi mở trang; trang tự gọi `GET /api/user` khi tải. Điều gì xảy ra với lời gọi đó?\n\n```ts\nawait page.route('**/api/user', (route) => route.fulfill({ json: { name: 'An' } }));\n```",
    options: [
      { content: "Trang nhận `{ name: 'An' }`, server không nhận được request nào", correct: true },
      { content: "Server nhận request kèm `{ name: 'An' }` trong phần thân" },
      { content: "Trang nhận `{ name: 'An' }` nếu server không phản hồi kịp" },
      { content: "Server nhận request, Playwright thay nội dung phản hồi trước khi tới trang" },
    ],
  },
  {
    domain: "Network & authentication",
    difficulty: "easy", type: "single_choice",
    stem: "Muốn chặn mọi ảnh, còn các request khác vẫn đi tới server như thường. Điền gì vào chỗ trống?\n\n```ts\nawait page.route('**/*', (route) =>\n  route.request().resourceType() === 'image' ? route.abort() : ____,\n);\n```",
    options: [
      { content: "`Promise.resolve()`" },
      { content: "`route.fulfill()`" },
      { content: "`route.request()`" },
      { content: "`route.continue()`", correct: true },
    ],
  },
  {
    domain: "Network & authentication",
    difficulty: "medium", type: "single_choice",
    stem: "Muốn giữ dữ liệu thật của `GET /api/products` nhưng đổi giá của sản phẩm đầu tiên thành 0 trước khi trang nhận được. Cách nào làm được?",
    options: [
      { content: "Gọi `page.waitForResponse()`, sửa JSON nhận được, rồi gọi `route.continue()`" },
      { content: "Gọi `route.continue({ postData })` với giá đã sửa trong `postData`" },
      { content: "Gọi `route.fetch()`, sửa JSON nhận được, rồi `route.fulfill({ response, json })`", correct: true },
      { content: "Nghe `page.on('response')`, đọc JSON, sửa giá rồi gán lại vào `response`" },
    ],
  },
  {
    domain: "Network & authentication",
    difficulty: "medium", type: "multiple_choice",
    stem: "Test đăng nhập xong gọi `await page.context().storageState({ path: 'user.json' })`, không truyền tuỳ chọn khác. Chọn những thứ được lưu vào file.",
    options: [
      { content: "Cookie phiên đăng nhập có cờ `HttpOnly`", correct: true },
      { content: "Dữ liệu trong `localStorage` của trang", correct: true },
      { content: "Biến JavaScript toàn cục của trang" },
      { content: "Dữ liệu trong `sessionStorage` của trang" },
    ],
  },
  {
    domain: "Network & authentication",
    difficulty: "hard", type: "single_choice",
    stem: "Trang gọi lần lượt `/api/user`, `/api/user`, `/api/orders`. Ba phản hồi trang nhận được có nội dung gì, theo thứ tự?\n\n```ts\nawait page.route('**/api/**', (r) => r.fulfill({ body: 'A' }));\nawait page.route('**/api/user', (r) => r.fulfill({ body: 'B' }));\nawait page.route('**/api/user', (r) => r.fulfill({ body: 'C' }), { times: 1 });\n```",
    options: [
      { content: "A, A, A" },
      { content: "C, C, A" },
      { content: "C, B, A", correct: true },
      { content: "B, B, A" },
    ],
  },
  {
    domain: "Network & authentication",
    difficulty: "hard", type: "multiple_choice",
    stem: "Cho cấu hình sau, `auth.setup.ts` đăng nhập bằng một tài khoản rồi lưu `user.json`. Chọn các nhận định đúng.\n\n```ts\nprojects: [\n  { name: 'setup', testMatch: /auth\\.setup\\.ts/ },\n  {\n    name: 'chromium',\n    use: { storageState: 'user.json' },\n    dependencies: ['setup'],\n  },\n],\n```",
    options: [
      { content: "Nếu `auth.setup.ts` đỏ thì các test của `chromium` không được chạy", correct: true },
      { content: "Một test bấm \"Đăng xuất\" và server huỷ phiên đó thì các test khác vẫn đăng nhập, vì mỗi test có context riêng" },
      { content: "Mỗi worker của `chromium` chạy lại `auth.setup.ts` một lần trước test đầu tiên của nó" },
      { content: "Một file test gọi `test.use({ storageState: { cookies: [], origins: [] } })` thì chạy như khách chưa đăng nhập", correct: true },
    ],
  },
  // Configuration, parallelism & debugging
  {
    domain: "Configuration, parallelism & debugging",
    difficulty: "easy", type: "single_choice",
    stem: "Một test chỉ đỏ trên CI. Cần xem lại DOM ở từng bước, request mạng và console của đúng lượt chạy đó. Nên bật gì?",
    options: [
      { content: "`trace: 'retain-on-failure'`", correct: true },
      { content: "`video: 'retain-on-failure'`" },
      { content: "`headless: false`" },
      { content: "`screenshot: 'only-on-failure'`" },
    ],
  },
  {
    domain: "Configuration, parallelism & debugging",
    difficulty: "easy", type: "single_choice",
    stem: "Dự án có 2 file test, mỗi file 5 test, và `projects` gồm Chromium, Firefox, WebKit, không lọc gì thêm. `npx playwright test` chạy bao nhiêu lượt test?",
    options: [
      { content: "15" },
      { content: "30", correct: true },
      { content: "6" },
      { content: "10" },
    ],
  },
  {
    domain: "Configuration, parallelism & debugging",
    difficulty: "medium", type: "single_choice",
    stem: "File A có 4 test, file B có 1 test; mỗi test mất 10 giây, độc lập nhau. Chạy với 4 worker trên máy đủ CPU. Thời gian chạy khoảng bao nhiêu khi `fullyParallel: false`, và khi `fullyParallel: true`?",
    options: [
      { content: "20 giây và 10 giây" },
      { content: "20 giây và 20 giây" },
      { content: "40 giây và 20 giây", correct: true },
      { content: "50 giây và 20 giây" },
    ],
  },
  {
    domain: "Configuration, parallelism & debugging",
    difficulty: "medium", type: "single_choice",
    stem: "Một test đang đỏ do lỗi đã biết của ứng dụng nên được thêm `test.fail()` ở đầu thân test. Vài tuần sau lỗi được sửa nhưng dòng đó vẫn còn. Lượt chạy sau đó cho kết quả gì với test này?",
    options: [
      { content: "Xanh, vì mọi assertion trong test đều đạt" },
      { content: "Được xếp loại flaky, vì kết quả khác với lượt chạy trước" },
      { content: "Bị bỏ qua, vì thân test không được thực thi" },
      { content: "Đỏ, vì test được khai báo là sẽ đỏ mà lại qua", correct: true },
    ],
  },
  {
    domain: "Configuration, parallelism & debugging",
    difficulty: "hard", type: "single_choice",
    stem: "Cấu hình có `baseURL: 'http://localhost:3000/app/'`. Hai lệnh `page.goto('/login')` và `page.goto('login')` mở lần lượt địa chỉ nào?",
    options: [
      { content: "`http://localhost:3000/app/login` và `http://localhost:3000/app/login`" },
      { content: "`http://localhost:3000/login` và `http://localhost:3000/app/login`", correct: true },
      { content: "`http://localhost:3000/app/login` và `http://localhost:3000/login`" },
      { content: "`http://localhost:3000/login` và `http://localhost:3000/login`" },
    ],
  },
  {
    domain: "Configuration, parallelism & debugging",
    difficulty: "hard", type: "single_choice",
    stem: "Nhóm sau chạy với `retries: 1`. Test `t2` đỏ ở lần chạy đầu và xanh ở lần chạy lại. Thân các test được thực thi theo thứ tự nào?\n\n```ts\ntest.describe.configure({ mode: 'serial' });\ntest('t1', async () => { /* … */ });\ntest('t2', async () => { /* … */ });\ntest('t3', async () => { /* … */ });\n```",
    options: [
      { content: "t1, t2, t2, t3" },
      { content: "t1, t2, t3, t2" },
      { content: "t1, t2, t3, t1, t2, t3" },
      { content: "t1, t2, t1, t2, t3", correct: true },
    ],
  },
];
