import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 15 medium · 12 hard; 8 câu multiple_choice; 6–7 câu/domain. FastAPI với Pydantic v2; đoạn code lược bớt import.
// Mã trạng thái, nội dung trả về, thứ tự chạy và thời gian đã kiểm bằng TestClient và server thật.
export const FASTAPI: SkillSeedQuestion[] = [
  // Path operations & parameters
  {
    domain: "Path operations & parameters",
    difficulty: "easy", type: "single_choice",
    stem: "Gọi `GET /items/abc` tới endpoint sau, client nhận được gì?\n\n```python\n@app.get('/items/{item_id}')\ndef read_item(item_id: int):\n    return {'id': item_id}\n```",
    options: [
      { content: "200 và `{\"id\": \"abc\"}`" },
      { content: "500, vì không đổi được `abc` sang `int`" },
      { content: "404, vì không có đường dẫn nào khớp" },
      { content: "422, kèm thông tin `item_id` không phải số nguyên", correct: true },
    ],
  },
  {
    domain: "Path operations & parameters",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các request được endpoint sau trả về 200.\n\n```python\n@app.get('/items/{item_id}')\ndef read_item(item_id: int, q: str, skip: int = 0):\n    return {'id': item_id, 'q': q, 'skip': skip}\n```",
    options: [
      { content: "`GET /items/5`" },
      { content: "`GET /items/5?q=but&skip=hai`" },
      { content: "`GET /items/5?skip=2&q=but`", correct: true },
      { content: "`GET /items/5?q=but`", correct: true },
      { content: "`GET /items?item_id=5&q=but`" },
    ],
  },
  {
    domain: "Path operations & parameters",
    difficulty: "medium", type: "single_choice",
    stem: "Gọi `GET /users/me` thì client nhận được gì?\n\n```python\n@app.get('/users/{user_id}')\ndef read_user(user_id: int):\n    return {'id': user_id}\n\n@app.get('/users/me')\ndef read_me():\n    return {'id': 'tôi'}\n```",
    options: [
      { content: "200 và `{\"id\": \"tôi\"}`" },
      { content: "422, vì `me` không phải số nguyên", correct: true },
      { content: "Ứng dụng không khởi động được, vì hai đường dẫn trùng nhau" },
      { content: "200 và `{\"id\": \"me\"}`" },
    ],
  },
  {
    domain: "Path operations & parameters",
    difficulty: "medium", type: "multiple_choice",
    stem: "Endpoint có tham số query `active: bool`. Chọn các request được trả về 200.",
    options: [
      { content: "`?active=2`" },
      { content: "`?active=yes`", correct: true },
      { content: "`?active=co`" },
      { content: "`?active=off`", correct: true },
      { content: "`?active=0`", correct: true },
    ],
  },
  {
    domain: "Path operations & parameters",
    difficulty: "medium", type: "single_choice",
    stem: "Gọi `GET /search?tags=a,b&tags=c` thì endpoint sau trả về gì?\n\n```python\n@app.get('/search')\ndef search(tags: Annotated[list[str], Query()]):\n    return tags\n```",
    options: [
      { content: "422, vì `tags` xuất hiện hai lần" },
      { content: "`[\"a\", \"b\", \"c\"]`" },
      { content: "`[\"a,b\", \"c\"]`", correct: true },
      { content: "`[\"c\"]`" },
    ],
  },
  {
    domain: "Path operations & parameters",
    difficulty: "hard", type: "single_choice",
    stem: "Gọi `GET /search` không kèm tham số nào thì client nhận được gì?\n\n```python\n@app.get('/search')\ndef search(q: str | None):\n    return {'q': q}\n```",
    options: [
      { content: "422, vì `q` vẫn là tham số bắt buộc", correct: true },
      { content: "500, vì `q` không có giá trị" },
      { content: "200 và `{\"q\": \"\"}`" },
      { content: "200 và `{\"q\": null}`" },
    ],
  },
  {
    domain: "Path operations & parameters",
    difficulty: "hard", type: "single_choice",
    stem: "Gọi `GET /files/2026/bao-cao.pdf` thì client nhận được gì? Nếu đổi đường dẫn thành `/files/{name:path}` thì nhận được gì?\n\n```python\n@app.get('/files/{name}')\ndef read_file(name: str):\n    return name\n```",
    options: [
      { content: "`\"2026/bao-cao.pdf\"`; đổi rồi vẫn vậy" },
      { content: "422; đổi rồi thành `\"bao-cao.pdf\"`" },
      { content: "404; đổi rồi thành `\"2026/bao-cao.pdf\"`", correct: true },
      { content: "`\"2026\"`; đổi rồi thành `\"2026/bao-cao.pdf\"`" },
    ],
  },
  // Request bodies & validation
  {
    domain: "Request bodies & validation",
    difficulty: "easy", type: "single_choice",
    stem: "Gửi `POST /items` với body `{\"name\": \"Bút\"}` thì client nhận được gì?\n\n```python\nclass Item(BaseModel):\n    name: str\n    price: int\n    note: str = ''\n\n@app.post('/items')\ndef create(item: Item):\n    return item\n```",
    options: [
      { content: "200, `price` là `null`" },
      { content: "422, vì thiếu `price` và `note`" },
      { content: "422, vì thiếu `price`", correct: true },
      { content: "200, `price` là `0`" },
    ],
  },
  {
    domain: "Request bodies & validation",
    difficulty: "easy", type: "single_choice",
    stem: "`Item` là một `BaseModel`. Trong endpoint sau, `item_id`, `item`, `notify` lần lượt được lấy từ đâu?\n\n```python\n@app.put('/items/{item_id}')\ndef update(item_id: int, item: Item, notify: bool = False): ...\n```",
    options: [
      { content: "Đường dẫn, query, query" },
      { content: "Đường dẫn, body, body" },
      { content: "Query, body, query" },
      { content: "Đường dẫn, body, query", correct: true },
    ],
  },
  {
    domain: "Request bodies & validation",
    difficulty: "medium", type: "multiple_choice",
    stem: "Model có trường `price: int`. Chọn các giá trị JSON của `price` được chấp nhận.",
    options: [
      { content: "`12.5`" },
      { content: "`12.0`", correct: true },
      { content: "`null`" },
      { content: "`\"12\"`", correct: true },
      { content: "`12`", correct: true },
    ],
  },
  {
    domain: "Request bodies & validation",
    difficulty: "medium", type: "single_choice",
    stem: "Client gửi body `{\"name\": \"Vở\"}`. Đoạn sau trả về gì?\n\n```python\nclass ItemPatch(BaseModel):\n    name: str | None = None\n    price: int | None = None\n\n@app.patch('/items/7')\ndef patch(body: ItemPatch):\n    return body.model_dump(exclude_unset=True)\n```",
    options: [
      { content: "`{\"name\": \"Vở\"}`", correct: true },
      { content: "`{}`" },
      { content: "`{\"name\": \"Vở\", \"price\": null}`" },
      { content: "`{\"price\": null}`" },
    ],
  },
  {
    domain: "Request bodies & validation",
    difficulty: "medium", type: "single_choice",
    stem: "Client gửi body `{\"email\": \"an@shop.vn\", \"is_admin\": true}`. Endpoint sau trả về gì?\n\n```python\nclass SignUp(BaseModel):\n    email: str\n\n@app.post('/users')\ndef sign_up(body: SignUp):\n    return body.model_dump()\n```",
    options: [
      { content: "422, vì `is_admin` không có trong model" },
      { content: "`{\"email\": \"an@shop.vn\", \"is_admin\": true}`" },
      { content: "`{\"email\": \"an@shop.vn\", \"is_admin\": null}`" },
      { content: "`{\"email\": \"an@shop.vn\"}`", correct: true },
    ],
  },
  {
    domain: "Request bodies & validation",
    difficulty: "hard", type: "single_choice",
    stem: "`Item` có trường `name`, `User` có trường `email`. Body nào được endpoint sau chấp nhận?\n\n```python\n@app.post('/orders')\ndef create(item: Item, user: User): ...\n```",
    options: [
      { content: "`{\"name\": \"Bút\", \"email\": \"an@shop.vn\"}`" },
      { content: "`[{\"name\": \"Bút\"}, {\"email\": \"an@shop.vn\"}]`" },
      { content: "`{\"item\": \"Bút\", \"user\": \"an@shop.vn\"}`" },
      { content: "`{\"item\": {\"name\": \"Bút\"}, \"user\": {\"email\": \"an@shop.vn\"}}`", correct: true },
    ],
  },
  {
    domain: "Request bodies & validation",
    difficulty: "hard", type: "single_choice",
    stem: "Client gửi body `{}`. Endpoint sau trả về gì?\n\n```python\nclass Profile(BaseModel):\n    age: int = Field(default=-1, ge=0)\n\n@app.post('/profiles')\ndef create(body: Profile):\n    return body\n```",
    options: [
      { content: "200 và `{\"age\": 0}`" },
      { content: "422, vì thiếu `age`" },
      { content: "200 và `{\"age\": -1}`", correct: true },
      { content: "422, vì `-1` vi phạm điều kiện `ge=0`" },
    ],
  },
  // Responses & errors
  {
    domain: "Responses & errors",
    difficulty: "easy", type: "single_choice",
    stem: "Endpoint chạy `raise HTTPException(status_code=404, detail='Không có đơn')`. Body của phản hồi là gì?",
    options: [
      { content: "`{\"message\": \"Không có đơn\"}`" },
      { content: "`{\"detail\": \"Không có đơn\"}`", correct: true },
      { content: "`\"Không có đơn\"`" },
      { content: "`{\"status_code\": 404, \"detail\": \"Không có đơn\"}`" },
    ],
  },
  {
    domain: "Responses & errors",
    difficulty: "easy", type: "single_choice",
    stem: "Endpoint tạo đơn cần trả về mã 201 cùng dữ liệu của đơn khi thành công. Cách viết nào đúng?",
    options: [
      { content: "`@app.post('/orders')` rồi `return order, 201`" },
      { content: "`@app.post('/orders', status_code=201)` rồi `return order`", correct: true },
      { content: "`@app.post('/orders')` rồi `return {'status_code': 201, 'data': order}`" },
      { content: "`@app.post('/orders', code=201)` rồi `return order`" },
    ],
  },
  {
    domain: "Responses & errors",
    difficulty: "medium", type: "single_choice",
    stem: "Endpoint sau trả về gì cho client?\n\n```python\nclass UserOut(BaseModel):\n    email: str\n\n@app.get('/me', response_model=UserOut)\ndef me():\n    return {'email': 'an@shop.vn', 'password': 'bí mật'}\n```",
    options: [
      { content: "422, vì dữ liệu trả về thừa trường `password`" },
      { content: "`{\"email\": \"an@shop.vn\"}`", correct: true },
      { content: "500, vì dữ liệu trả về thừa trường `password`" },
      { content: "`{\"email\": \"an@shop.vn\", \"password\": \"bí mật\"}`" },
    ],
  },
  {
    domain: "Responses & errors",
    difficulty: "medium", type: "multiple_choice",
    stem: "Endpoint khai báo `response_model=UserOut`, với `UserOut` có một trường bắt buộc `email: str`. Không có exception handler riêng. Chọn các thân hàm làm client nhận mã 500.",
    options: [
      { content: "`return {'name': 'An'}`", correct: true },
      { content: "`raise HTTPException(status_code=400)`" },
      { content: "`raise ValueError('sai')`", correct: true },
      { content: "`return None`", correct: true },
      { content: "`return {'email': 'an@shop.vn', 'age': 20}`" },
    ],
  },
  {
    domain: "Responses & errors",
    difficulty: "hard", type: "single_choice",
    stem: "Gọi `GET /orders/9` thì client nhận được mã nào?\n\n```python\n@app.get('/orders/{order_id}')\ndef read(order_id: int):\n    return HTTPException(status_code=404, detail='Không có đơn')\n```",
    options: [
      { content: "500" },
      { content: "422" },
      { content: "200", correct: true },
      { content: "404" },
    ],
  },
  {
    domain: "Responses & errors",
    difficulty: "hard", type: "single_choice",
    stem: "Endpoint sau trả về gì cho client?\n\n```python\nclass UserOut(BaseModel):\n    email: str\n\n@app.get('/me', response_model=UserOut)\ndef me():\n    user = {'email': 'an@shop.vn', 'password': 'bí mật'}\n    return JSONResponse(user, headers={'X-Source': 'db'})\n```",
    options: [
      { content: "`{\"email\": \"an@shop.vn\"}`" },
      { content: "`{\"email\": \"an@shop.vn\", \"password\": null}`" },
      { content: "`{\"email\": \"an@shop.vn\", \"password\": \"bí mật\"}`", correct: true },
      { content: "500, vì `JSONResponse` không phải `UserOut`" },
    ],
  },
  // Dependencies
  {
    domain: "Dependencies",
    difficulty: "easy", type: "single_choice",
    stem: "Gọi `GET /items?page=3` thì endpoint sau trả về gì?\n\n```python\ndef paging(page: int = 1, size: int = 20):\n    return {'page': page, 'size': size}\n\n@app.get('/items')\ndef list_items(p: Annotated[dict, Depends(paging)]):\n    return p\n```",
    options: [
      { content: "`{\"page\": 1, \"size\": 20}`" },
      { content: "`{\"page\": 3, \"size\": 20}`", correct: true },
      { content: "422, vì thiếu tham số `p`" },
      { content: "422, vì endpoint không khai báo `page`" },
    ],
  },
  {
    domain: "Dependencies",
    difficulty: "easy", type: "single_choice",
    stem: "Client gọi `GET /report` mà không gửi header `X-Key`. Điều gì xảy ra?\n\n```python\ndef check_key(x_key: Annotated[str | None, Header()] = None):\n    if x_key != 'abc':\n        raise HTTPException(status_code=401)\n\n@app.get('/report')\ndef report(_: Annotated[None, Depends(check_key)]):\n    print('đang tạo báo cáo')\n    return 'ok'\n```",
    options: [
      { content: "Không in gì, trả về 401", correct: true },
      { content: "In `đang tạo báo cáo`, rồi trả về 401" },
      { content: "Không in gì, trả về 500" },
      { content: "In `đang tạo báo cáo`, rồi trả về `\"ok\"`" },
    ],
  },
  {
    domain: "Dependencies",
    difficulty: "medium", type: "single_choice",
    stem: "Trong một request tới `GET /home`, chữ `mở` được in bao nhiêu lần? Nếu cả hai chỗ đổi thành `Depends(get_db, use_cache=False)` thì bao nhiêu lần?\n\n```python\ndef get_db():\n    print('mở')\n    return {}\n\ndef get_user(db: Annotated[dict, Depends(get_db)]): return 'an'\ndef get_cart(db: Annotated[dict, Depends(get_db)]): return []\n\n@app.get('/home')\ndef home(user: Annotated[str, Depends(get_user)], cart: Annotated[list, Depends(get_cart)]):\n    return user\n```",
    options: [
      { content: "2 lần; đổi rồi vẫn 2 lần" },
      { content: "1 lần; đổi rồi thành 2 lần", correct: true },
      { content: "1 lần; đổi rồi vẫn 1 lần" },
      { content: "2 lần; đổi rồi thành 1 lần" },
    ],
  },
  {
    domain: "Dependencies",
    difficulty: "medium", type: "multiple_choice",
    stem: "`verify` là một hàm dependency, `router` là một `APIRouter` đã khai báo sẵn các endpoint. Chọn các cách làm cho mọi endpoint của router phải qua `verify`.",
    options: [
      { content: "Gọi `Depends(verify)` một lần ở đầu file chứa router" },
      { content: "Gán `app.dependency_overrides[router] = verify`" },
      { content: "Gắn router bằng `app.include_router(router, dependencies=[Depends(verify)])`", correct: true },
      { content: "Tạo router bằng `APIRouter(dependencies=[verify()])`" },
      { content: "Tạo router bằng `APIRouter(dependencies=[Depends(verify)])`", correct: true },
    ],
  },
  {
    domain: "Dependencies",
    difficulty: "medium", type: "single_choice",
    stem: "Endpoint nhận kết nối qua `Annotated[Session, Depends(get_db)]`. Trong test muốn dùng `fake_db()` thay cho `get_db()`. Cách nào đúng?",
    options: [
      { content: "`app.dependency_overrides[get_db()] = fake_db()`" },
      { content: "`app.dependency_overrides['get_db'] = fake_db`" },
      { content: "`app.dependency_overrides[get_db] = fake_db`", correct: true },
      { content: "`app.dependency_overrides[Session] = fake_db`" },
    ],
  },
  {
    domain: "Dependencies",
    difficulty: "hard", type: "single_choice",
    stem: "Gọi `GET /orders` thì những dòng nào được in?\n\n```python\ndef get_db():\n    print('mở')\n    yield {}\n    print('đóng')\n\n@app.get('/orders')\ndef orders(db: Annotated[dict, Depends(get_db)]):\n    print('xử lý')\n    raise ValueError('hỏng')\n```",
    options: [
      { content: "mở, xử lý, đóng" },
      { content: "mở, đóng, xử lý" },
      { content: "mở, xử lý", correct: true },
      { content: "xử lý" },
    ],
  },
  {
    domain: "Dependencies",
    difficulty: "hard", type: "single_choice",
    stem: "Gọi `GET /ticket` hai lần liên tiếp trên cùng một tiến trình, không kèm tham số. Hai mã nhận được thế nào?\n\n```python\n@app.get('/ticket')\ndef ticket(code: str = str(uuid4())):\n    return code\n```",
    options: [
      { content: "422 ở cả hai lần, vì thiếu tham số `code`" },
      { content: "Hai mã khác nhau, vì `uuid4()` chạy ở mỗi request" },
      { content: "Lần đầu có mã, lần sau nhận `null`" },
      { content: "Hai mã giống nhau, vì `uuid4()` chỉ chạy một lần lúc định nghĩa hàm", correct: true },
    ],
  },
  // Async & background work
  {
    domain: "Async & background work",
    difficulty: "easy", type: "single_choice",
    stem: "`send_mail` mất 3 giây. Client chờ bao lâu thì nhận được phản hồi của endpoint sau?\n\n```python\n@app.post('/signup')\ndef signup(tasks: BackgroundTasks):\n    tasks.add_task(send_mail, 'an@shop.vn')\n    return 'ok'\n```",
    options: [
      { content: "Gần như ngay lập tức, `send_mail` chạy sau khi phản hồi được gửi", correct: true },
      { content: "Khoảng 3 giây, vì phản hồi chờ `send_mail` xong" },
      { content: "Khoảng 3 giây, vì endpoint khai báo bằng `def` chứ không phải `async def`" },
      { content: "Gần như ngay lập tức, `send_mail` chờ tới request tiếp theo mới chạy" },
    ],
  },
  {
    domain: "Async & background work",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các lệnh làm nghẽn event loop khi đặt trong một endpoint `async def`.",
    options: [
      { content: "`await asyncio.sleep(2)`" },
      { content: "`requests.get(url)`", correct: true },
      { content: "`await http_client.get(url)`, với `http_client` là `httpx.AsyncClient`" },
      { content: "`await run_in_threadpool(resize_image)`" },
      { content: "`time.sleep(2)`", correct: true },
    ],
  },
  {
    domain: "Async & background work",
    difficulty: "medium", type: "single_choice",
    stem: "Server chạy một worker. Mười client cùng lúc gọi một endpoint chứa `time.sleep(1)`. Client cuối cùng chờ khoảng bao lâu nếu endpoint khai báo bằng `async def`, và nếu khai báo bằng `def`?",
    options: [
      { content: "1 giây và 10 giây" },
      { content: "10 giây và 1 giây", correct: true },
      { content: "10 giây và 10 giây" },
      { content: "1 giây và 1 giây" },
    ],
  },
  {
    domain: "Async & background work",
    difficulty: "medium", type: "single_choice",
    stem: "Endpoint `async def` cần dữ liệu từ ba dịch vụ độc lập, mất lần lượt 1, 2 và 3 giây, gọi bằng thư viện async. Viết ba lệnh `await` nối tiếp mất khoảng bao lâu, và `await asyncio.gather(...)` cả ba mất khoảng bao lâu?",
    options: [
      { content: "6 giây và 1 giây" },
      { content: "3 giây và 3 giây" },
      { content: "6 giây và 3 giây", correct: true },
      { content: "6 giây và 2 giây" },
    ],
  },
  {
    domain: "Async & background work",
    difficulty: "hard", type: "multiple_choice",
    stem: "Ứng dụng lưu kết quả đã tính vào một biến `cache = {}` ở cấp module và chạy bằng `uvicorn main:app --workers 4`. Chọn các nhận định đúng.",
    options: [
      { content: "Khai báo endpoint bằng `def` thì bốn worker thấy cùng dữ liệu" },
      { content: "Chuyển `cache` sang Redis thì bốn worker thấy cùng dữ liệu", correct: true },
      { content: "Một key vừa được ghi vào `cache` có thể không thấy ở request tiếp theo", correct: true },
      { content: "Dùng `asyncio.Lock` quanh `cache` thì bốn worker thấy cùng dữ liệu" },
      { content: "Khởi động lại server thì dữ liệu trong `cache` mất hết", correct: true },
    ],
  },
  {
    domain: "Async & background work",
    difficulty: "hard", type: "single_choice",
    stem: "Endpoint khai báo bằng `def`, chạy một vòng lặp tính toán thuần Python mất 1 giây CPU. Server chạy một worker trên máy 8 nhân, dùng bản CPython thông thường. Bốn client gọi cùng lúc thì cả bốn xong sau khoảng bao lâu?",
    options: [
      { content: "4 giây, vì các luồng thay phiên nhau giữ GIL", correct: true },
      { content: "0,5 giây, vì tính toán được chia ra 8 nhân" },
      { content: "2 giây, vì threadpool chỉ có hai luồng" },
      { content: "1 giây, vì mỗi request có một luồng riêng" },
    ],
  },
  // Security, middleware & testing
  {
    domain: "Security, middleware & testing",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn test sau cần điều kiện gì để chạy được?\n\n```python\nclient = TestClient(app)\n\ndef test_home():\n    assert client.get('/').status_code == 200\n```",
    options: [
      { content: "Một server `uvicorn` đang chạy ở cổng 8000" },
      { content: "Hàm `test_home` phải khai báo bằng `async def`" },
      { content: "Chạy bằng trình duyệt, vì `TestClient` mở trang thật" },
      { content: "Chỉ cần import được `app`, không cần server nào", correct: true },
    ],
  },
  {
    domain: "Security, middleware & testing",
    difficulty: "easy", type: "single_choice",
    stem: "Gọi `GET /me` mà không có header `Authorization` thì client nhận được gì?\n\n```python\noauth2 = OAuth2PasswordBearer(tokenUrl='login')\n\n@app.get('/me')\ndef me(token: Annotated[str, Depends(oauth2)]):\n    return token\n```",
    options: [
      { content: "500" },
      { content: "200 và `null`" },
      { content: "422" },
      { content: "401", correct: true },
    ],
  },
  {
    domain: "Security, middleware & testing",
    difficulty: "easy", type: "single_choice",
    stem: "Trang web ở `https://shop.vn` gọi API ở `https://api.shop.vn` và bị trình duyệt chặn vì CORS, dù gọi bằng `curl` thì được. Cần làm gì?",
    options: [
      { content: "Thêm `CORSMiddleware` vào API, cho phép `https://shop.vn`", correct: true },
      { content: "Thêm header `Origin` vào code gọi API của trang web" },
      { content: "Thêm `CORSMiddleware` vào API, cho phép `https://api.shop.vn`" },
      { content: "Đổi các endpoint từ `def` sang `async def`" },
    ],
  },
  {
    domain: "Security, middleware & testing",
    difficulty: "medium", type: "multiple_choice",
    stem: "Endpoint nhận `token: Annotated[str, Depends(OAuth2PasswordBearer(tokenUrl='login'))]`, không có code nào khác xử lý token. Chọn các nhận định đúng.",
    options: [
      { content: "Token được lấy từ header `Authorization: Bearer …`", correct: true },
      { content: "Token hết hạn bị từ chối với mã 401" },
      { content: "Một chuỗi bất kỳ sau `Bearer` cũng vào được thân hàm", correct: true },
      { content: "Trang `/docs` có nút để đăng nhập và gửi kèm token", correct: true },
      { content: "Token có chữ ký sai bị từ chối với mã 401" },
    ],
  },
  {
    domain: "Security, middleware & testing",
    difficulty: "medium", type: "single_choice",
    stem: "Endpoint `/boom` chạy `raise ValueError('hỏng')`, không có exception handler. Test sau cho kết quả gì?\n\n```python\nclient = TestClient(app)\n\ndef test_boom():\n    r = client.get('/boom')\n    assert r.status_code == 500\n```",
    options: [
      { content: "Đỏ, vì `ValueError` được ném ra ngay tại `client.get`", correct: true },
      { content: "Xanh, vì server trả về 500" },
      { content: "Đỏ, vì `r` là `None`" },
      { content: "Đỏ, vì server trả về 422" },
    ],
  },
  {
    domain: "Security, middleware & testing",
    difficulty: "hard", type: "single_choice",
    stem: "Hai middleware được thêm theo thứ tự sau. Một request in ra các dòng theo thứ tự nào?\n\n```python\n@app.middleware('http')\nasync def first(request, call_next):\n    print('1 vào')\n    response = await call_next(request)\n    print('1 ra')\n    return response\n\n@app.middleware('http')\nasync def second(request, call_next):\n    print('2 vào')\n    response = await call_next(request)\n    print('2 ra')\n    return response\n```",
    options: [
      { content: "1 vào, 1 ra, 2 vào, 2 ra" },
      { content: "2 vào, 1 vào, 1 ra, 2 ra", correct: true },
      { content: "1 vào, 2 vào, 2 ra, 1 ra" },
      { content: "2 vào, 2 ra, 1 vào, 1 ra" },
    ],
  },
  {
    domain: "Security, middleware & testing",
    difficulty: "hard", type: "single_choice",
    stem: "Middleware sau chặn request thiếu khoá. Chạy trên server thật, client không gửi `X-Key` nhận được mã nào?\n\n```python\n@app.middleware('http')\nasync def check_key(request: Request, call_next):\n    if 'x-key' not in request.headers:\n        raise HTTPException(status_code=401)\n    return await call_next(request)\n```",
    options: [
      { content: "500", correct: true },
      { content: "200" },
      { content: "401" },
      { content: "422" },
    ],
  },
];
