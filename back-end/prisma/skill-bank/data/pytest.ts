import type { SkillSeedQuestion } from '../types.ts';

// 13 easy · 15 medium · 12 hard; 8 câu multiple_choice; 6–7 câu/domain. Cấu hình pytest mặc định, không plugin.
// Đáp án về hành vi thu thập, fixture, marker, mock đã chạy thật bằng pytest 9.2 trên Python 3.13.
export const PYTEST: SkillSeedQuestion[] = [
  // Discovery & running
  {
    domain: "Discovery & running",
    difficulty: "easy", type: "multiple_choice",
    stem: "Thư mục `tests/` có hai file sau. Chọn các test được thu thập khi chạy `pytest`.\n\n```python\n# test_cart.py\ndef test_add(): assert True\ndef check_total(): assert True\n\nclass TestCart:\n    def test_empty(self): assert True\n\nclass CartCases:\n    def test_full(self): assert True\n```\n\n```python\n# price_test.py\ndef test_sum(): assert True\n```",
    options: [
      { content: "`TestCart.test_empty`", correct: true },
      { content: "`CartCases.test_full`" },
      { content: "`test_sum`", correct: true },
      { content: "`test_add`", correct: true },
      { content: "`check_total`" },
    ],
  },
  {
    domain: "Discovery & running",
    difficulty: "easy", type: "single_choice",
    stem: "Cần chạy đúng một test `test_refund` nằm trong lớp `TestPay` của file `tests/test_pay.py`. Lệnh nào đúng?",
    options: [
      { content: "`pytest tests/test_pay.py -m test_refund`" },
      { content: "`pytest tests/test_pay.py::TestPay::test_refund`", correct: true },
      { content: "`pytest tests/test_pay.py:TestPay:test_refund`" },
      { content: "`pytest tests/test_pay.py -x TestPay.test_refund`" },
    ],
  },
  {
    domain: "Discovery & running",
    difficulty: "medium", type: "single_choice",
    stem: "Chạy `pytest -k \"login and not slow\"` với file sau. Những test nào được chạy?\n\n```python\n# test_auth.py\ndef test_login_ok(): ...\ndef test_login_slow(): ...\ndef test_logout(): ...\n\nclass TestLogin:\n    def test_token(self): ...\n```",
    options: [
      { content: "`test_login_ok`, `test_logout` và `TestLogin::test_token`" },
      { content: "Cả bốn test, vì không test nào mang marker `slow`" },
      { content: "Chỉ `test_login_ok`" },
      { content: "`test_login_ok` và `TestLogin::test_token`", correct: true },
    ],
  },
  {
    domain: "Discovery & running",
    difficulty: "medium", type: "multiple_choice",
    stem: "Bộ test có 200 test, lượt chạy vừa rồi có 3 test đỏ. Chọn các nhận định đúng.",
    options: [
      { content: "`pytest --ff` chạy cả 200 test, 3 test vừa đỏ chạy trước", correct: true },
      { content: "`pytest -x` chạy cả 200 test nhưng chỉ in chi tiết test đỏ đầu tiên" },
      { content: "`pytest --lf` chỉ chạy lại 3 test vừa đỏ", correct: true },
      { content: "Nếu lượt vừa rồi xanh hết thì `pytest --lf` mặc định không chạy test nào" },
      { content: "`pytest --maxfail=2` dừng lại khi đã có 2 test đỏ", correct: true },
    ],
  },
  {
    domain: "Discovery & running",
    difficulty: "hard", type: "single_choice",
    stem: "Chạy `pytest` với file sau cho kết quả gì?\n\n```python\n# test_cart.py\nclass TestCart:\n    def __init__(self):\n        self.items = []\n\n    def test_empty(self):\n        assert self.items == []\n\ndef test_ok():\n    assert True\n```",
    options: [
      { content: "2 passed" },
      { content: "1 passed, 1 error" },
      { content: "1 passed, 1 failed" },
      { content: "1 passed, 1 warning", correct: true },
    ],
  },
  {
    domain: "Discovery & running",
    difficulty: "hard", type: "single_choice",
    stem: "Chạy `pytest -s` với file sau, `test_b` in ra gì?\n\n```python\n# test_counter.py\nclass TestCounter:\n    total = 0\n    items = []\n\n    def test_a(self):\n        self.total += 1\n        self.items.append('a')\n\n    def test_b(self):\n        self.total += 1\n        self.items.append('b')\n        print(self.total, len(self.items))\n```",
    options: [
      { content: "`2 1`" },
      { content: "`2 2`" },
      { content: "`1 1`" },
      { content: "`1 2`", correct: true },
    ],
  },
  // Assertions & exceptions
  {
    domain: "Assertions & exceptions",
    difficulty: "easy", type: "single_choice",
    stem: "Chạy test sau cho kết quả gì?\n\n```python\n# test_div.py\nimport pytest\n\ndef test_div():\n    with pytest.raises(ZeroDivisionError):\n        10 / 2\n```",
    options: [
      { content: "Xanh, vì không có ngoại lệ nào làm hỏng test" },
      { content: "Đỏ, vì khối `with` kết thúc mà không có ngoại lệ", correct: true },
      { content: "Xanh kèm cảnh báo rằng khối `with` không bắt được gì" },
      { content: "Bị bỏ qua, vì điều kiện của `raises` không xảy ra" },
    ],
  },
  {
    domain: "Assertions & exceptions",
    difficulty: "easy", type: "single_choice",
    stem: "Dòng nào làm test xanh?",
    options: [
      { content: "`assert 0.1 + 0.2 == pytest.approx(0.3)`", correct: true },
      { content: "`assert 0.1 + 0.2 is pytest.approx(0.3)`" },
      { content: "`assert 0.1 + 0.2 == 0.3`" },
      { content: "`assert pytest.approx(0.1 + 0.2, 0.3)`" },
    ],
  },
  {
    domain: "Assertions & exceptions",
    difficulty: "medium", type: "multiple_choice",
    stem: "Hàm `pay()` ném `ValueError(\"Total (USD) is 10.5\")`. Chọn các giá trị `match` làm test sau xanh.\n\n```python\nwith pytest.raises(ValueError, match=____):\n    pay()\n```",
    options: [
      { content: "`r\"\\d+\\.\\d$\"`", correct: true },
      { content: "`\"Total (USD)\"`" },
      { content: "`re.escape(\"Total (USD)\")`", correct: true },
      { content: "`\"usd\"`" },
      { content: "`\"is 10\"`", correct: true },
    ],
  },
  {
    domain: "Assertions & exceptions",
    difficulty: "medium", type: "single_choice",
    stem: "Chạy test sau cho kết quả gì?\n\n```python\n# test_withdraw.py\nimport pytest\n\ndef withdraw(amount):\n    raise ValueError('số tiền âm')\n\ndef test_withdraw():\n    with pytest.raises(ValueError) as exc:\n        withdraw(-5)\n        assert 1 == 2\n    assert str(exc.value) == 'số tiền âm'\n```",
    options: [
      { content: "Xanh, vì `assert 1 == 2` không bao giờ được chạy tới", correct: true },
      { content: "Đỏ ở `assert 1 == 2`, vì dòng này vẫn được chạy" },
      { content: "Xanh, vì `raises` bắt luôn cả `AssertionError` của `assert 1 == 2`" },
      { content: "Đỏ ở dòng cuối, vì `exc` không còn dùng được ngoài khối `with`" },
    ],
  },
  {
    domain: "Assertions & exceptions",
    difficulty: "medium", type: "single_choice",
    stem: "Chạy test sau cho kết quả gì?\n\n```python\n# test_total.py\ndef test_total():\n    total = 4\n    assert (total == 5, 'tổng phải bằng 5')\n```",
    options: [
      { content: "Xanh kèm một cảnh báo", correct: true },
      { content: "Đỏ với thông báo `assert 4 == 5`" },
      { content: "Đỏ với thông báo `tổng phải bằng 5`" },
      { content: "Lỗi cú pháp khi thu thập file" },
    ],
  },
  {
    domain: "Assertions & exceptions",
    difficulty: "hard", type: "single_choice",
    stem: "Hàm `create_user` hiện chưa hề kiểm tra tuổi. Chạy test sau cho kết quả gì?\n\n```python\n# test_user.py\nimport pytest\n\ndef create_user(name, age):\n    return {'name': name, 'age': age}\n\ndef test_age_must_be_positive():\n    with pytest.raises(Exception):\n        create_user(age=-1)\n```",
    options: [
      { content: "Đỏ, vì `create_user` không kiểm tra tuổi nên không ném ngoại lệ" },
      { content: "Đỏ, vì `TypeError` do gọi thiếu tham số không được `raises` chấp nhận" },
      { content: "Xanh, vì `TypeError` do gọi thiếu tham số cũng là một `Exception`", correct: true },
      { content: "Lỗi khi thu thập, vì lời gọi thiếu tham số `name`" },
    ],
  },
  {
    domain: "Assertions & exceptions",
    difficulty: "hard", type: "single_choice",
    stem: "Mỗi dòng sau nằm trong một test riêng. Hai test cho kết quả gì, theo thứ tự? `approx` dùng sai số mặc định: tương đối `1e-6`, tuyệt đối `1e-12`.\n\n```python\nassert 1_000_000.5 == pytest.approx(1_000_000)\nassert 0.0000001 == pytest.approx(0)\n```",
    options: [
      { content: "Xanh, đỏ", correct: true },
      { content: "Đỏ, xanh" },
      { content: "Xanh, xanh" },
      { content: "Đỏ, đỏ" },
    ],
  },
  // Fixtures
  {
    domain: "Fixtures",
    difficulty: "easy", type: "single_choice",
    stem: "Chạy file sau cho kết quả gì?\n\n```python\n# test_cart.py\nimport pytest\n\n@pytest.fixture\ndef cart():\n    return []\n\ndef test_a(cart):\n    cart.append('bút')\n    assert len(cart) == 1\n\ndef test_b(cart):\n    cart.append('vở')\n    assert len(cart) == 1\n```",
    options: [
      { content: "`test_a` xanh, `test_b` đỏ vì `cart` đã có 2 phần tử" },
      { content: "Cả hai test đỏ vì `cart` là hàm, không phải danh sách" },
      { content: "Cả hai test lỗi vì chưa gọi `cart()` trong thân test" },
      { content: "Cả hai test xanh", correct: true },
    ],
  },
  {
    domain: "Fixtures",
    difficulty: "easy", type: "single_choice",
    stem: "Chạy `pytest -s` với file sau, những dòng nào được in, theo thứ tự?\n\n```python\n# test_db.py\nimport pytest\n\n@pytest.fixture\ndef db():\n    print('mở')\n    yield 'db'\n    print('đóng')\n\ndef test_query(db):\n    print('truy vấn')\n    assert db == 'mysql'\n```",
    options: [
      { content: "mở, truy vấn, đóng", correct: true },
      { content: "truy vấn, mở, đóng" },
      { content: "mở, truy vấn" },
      { content: "mở, đóng, truy vấn" },
    ],
  },
  {
    domain: "Fixtures",
    difficulty: "medium", type: "multiple_choice",
    stem: "Fixture `client` được khai báo trong `tests/api/conftest.py`. Chọn các file dùng được `client` mà không phải import gì thêm.",
    options: [
      { content: "`tests/web/test_page.py`" },
      { content: "`tests/api/test_order.py`", correct: true },
      { content: "`tests/test_home.py`" },
      { content: "`tests/api/v1/test_user.py`", correct: true },
    ],
  },
  {
    domain: "Fixtures",
    difficulty: "medium", type: "multiple_choice",
    stem: "Fixture `server` được khai báo với `scope='session'`. Chọn những fixture mà `server` nhận làm tham số được.",
    options: [
      { content: "`monkeypatch`" },
      { content: "`tmp_path`" },
      { content: "`tmp_path_factory`", correct: true },
      { content: "Một fixture khác có `scope='session'`", correct: true },
      { content: "Một fixture khác không ghi `scope`" },
    ],
  },
  {
    domain: "Fixtures",
    difficulty: "medium", type: "single_choice",
    stem: "Chạy `pytest -s` với file sau, chữ `tạo db` được in bao nhiêu lần?\n\n```python\n# test_order.py\nimport pytest\n\n@pytest.fixture\ndef db():\n    print('tạo db')\n    return {}\n\n@pytest.fixture\ndef user(db): return 'an'\n\n@pytest.fixture\ndef order(db): return 'đơn 1'\n\ndef test_create(user, order, db): ...\ndef test_cancel(order): ...\n```",
    options: [
      { content: "1" },
      { content: "4" },
      { content: "2", correct: true },
      { content: "3" },
    ],
  },
  {
    domain: "Fixtures",
    difficulty: "hard", type: "single_choice",
    stem: "Chạy `pytest -s` với file sau, những dòng nào được in và test được báo là gì?\n\n```python\n# test_user.py\nimport pytest\n\n@pytest.fixture\ndef db():\n    print('+db')\n    yield\n    print('-db')\n\n@pytest.fixture\ndef user(db):\n    print('+user')\n    raise RuntimeError('không tạo được')\n    yield\n    print('-user')\n\ndef test_login(user):\n    print('test')\n```",
    options: [
      { content: "+db, +user; failed" },
      { content: "+db, +user, -user, -db; error" },
      { content: "+db, +user, -db; error", correct: true },
      { content: "+db, +user, -db; failed" },
    ],
  },
  {
    domain: "Fixtures",
    difficulty: "hard", type: "single_choice",
    stem: "Chạy `pytest -s` với file sau, các chữ được in theo thứ tự nào?\n\n```python\n# test_order.py\nimport pytest\n\n@pytest.fixture\ndef a(): print('a')\n\n@pytest.fixture(scope='module')\ndef b(): print('b')\n\n@pytest.fixture(autouse=True)\ndef c(): print('c')\n\ndef test_x(a, b): print('x')\n```",
    options: [
      { content: "a, b, c, x" },
      { content: "c, b, a, x" },
      { content: "b, c, a, x", correct: true },
      { content: "c, a, b, x" },
    ],
  },
  // Parametrization
  {
    domain: "Parametrization",
    difficulty: "easy", type: "single_choice",
    stem: "Chạy file sau cho kết quả gì?\n\n```python\n# test_even.py\nimport pytest\n\n@pytest.mark.parametrize('n', [2, 3, 4])\ndef test_even(n):\n    assert n % 2 == 0\n```",
    options: [
      { content: "3 failed" },
      { content: "1 failed" },
      { content: "2 passed, 1 failed", correct: true },
      { content: "1 passed, 1 failed" },
    ],
  },
  {
    domain: "Parametrization",
    difficulty: "easy", type: "single_choice",
    stem: "Cần chạy `test_size(text, size)` với hai bộ dữ liệu: `'ab'` có độ dài 2 và `''` có độ dài 0. Decorator nào đúng?",
    options: [
      { content: "`@pytest.mark.parametrize('text', 'size', [('ab', 2), ('', 0)])`" },
      { content: "`@pytest.mark.parametrize('text, size', [('ab', 2), ('', 0)])`", correct: true },
      { content: "`@pytest.mark.parametrize('text, size', ['ab', 2, '', 0])`" },
      { content: "`@pytest.mark.parametrize(text=['ab', ''], size=[2, 0])`" },
    ],
  },
  {
    domain: "Parametrization",
    difficulty: "medium", type: "single_choice",
    stem: "Hàm test sau được chạy bao nhiêu lượt?\n\n```python\n@pytest.mark.parametrize('browser', ['chrome', 'firefox'])\n@pytest.mark.parametrize('role, lang', [('admin', 'vi'), ('guest', 'vi'), ('guest', 'en')])\ndef test_menu(browser, role, lang): ...\n```",
    options: [
      { content: "6", correct: true },
      { content: "3" },
      { content: "12" },
      { content: "5" },
    ],
  },
  {
    domain: "Parametrization",
    difficulty: "medium", type: "single_choice",
    stem: "Chạy `pytest -s` với file sau in ra gì? Nếu bỏ `indirect=True` thì in ra gì?\n\n```python\n# test_user.py\nimport pytest\n\n@pytest.fixture\ndef user(request):\n    return 'user-' + request.param\n\n@pytest.mark.parametrize('user', ['an'], indirect=True)\ndef test_name(user):\n    print(user)\n```",
    options: [
      { content: "`user-an`; bỏ đi thì báo lỗi trùng tên `user`" },
      { content: "`an`; bỏ đi thì in `user-an`" },
      { content: "`user-an`; bỏ đi thì vẫn in `user-an`" },
      { content: "`user-an`; bỏ đi thì in `an`", correct: true },
    ],
  },
  {
    domain: "Parametrization",
    difficulty: "medium", type: "single_choice",
    stem: "Chạy file sau cho kết quả gì?\n\n```python\n# test_small.py\nimport pytest\n\n@pytest.mark.parametrize('n', [\n    1,\n    pytest.param(5, marks=pytest.mark.skip),\n    pytest.param(9, marks=pytest.mark.xfail),\n])\ndef test_small(n):\n    assert n < 3\n```",
    options: [
      { content: "1 passed, 1 skipped, 1 failed" },
      { content: "1 passed, 2 failed" },
      { content: "1 passed, 1 skipped, 1 xfailed", correct: true },
      { content: "1 passed, 2 skipped" },
    ],
  },
  {
    domain: "Parametrization",
    difficulty: "hard", type: "single_choice",
    stem: "Chạy `pytest -s` với file sau, hai lượt test in ra lần lượt những gì?\n\n```python\n# test_items.py\nimport pytest\n\n@pytest.mark.parametrize('items', [[]])\n@pytest.mark.parametrize('n', [1, 2])\ndef test_add(items, n):\n    items.append(n)\n    print(items)\n```",
    options: [
      { content: "`[1]` và `[2]`" },
      { content: "`[1]` và `[1]`" },
      { content: "`[1]` và `[1, 2]`", correct: true },
      { content: "`[1, 2]` và `[1, 2]`" },
    ],
  },
  {
    domain: "Parametrization",
    difficulty: "hard", type: "single_choice",
    stem: "Chạy `pytest -s` với file sau, các dòng được in theo thứ tự nào?\n\n```python\n# test_db.py\nimport pytest\n\n@pytest.fixture(scope='module', params=['lite', 'pg'])\ndef db(request):\n    return request.param\n\ndef test_a(db): print('a-' + db)\ndef test_b(db): print('b-' + db)\n```",
    options: [
      { content: "a-lite, b-lite" },
      { content: "a-lite, a-pg, b-lite, b-pg" },
      { content: "a-lite, b-lite, a-pg, b-pg", correct: true },
      { content: "a-lite, b-pg, a-pg, b-lite" },
    ],
  },
  // Markers & configuration
  {
    domain: "Markers & configuration",
    difficulty: "easy", type: "single_choice",
    stem: "Một test chỉ có nghĩa trên Linux và macOS. Muốn nó được chạy ở hai hệ điều hành đó và được báo là bỏ qua trên Windows. Dùng gì?",
    options: [
      { content: "`@pytest.mark.xfail(sys.platform == 'win32', reason='không hỗ trợ')`" },
      { content: "`@pytest.mark.skip(reason='không chạy trên Windows')`" },
      { content: "`@pytest.mark.usefixtures('win32')`" },
      { content: "`@pytest.mark.skipif(sys.platform == 'win32', reason='không hỗ trợ')`", correct: true },
    ],
  },
  {
    domain: "Markers & configuration",
    difficulty: "easy", type: "single_choice",
    stem: "File có ba test: một test gắn `@pytest.mark.slow`, một test gắn `@pytest.mark.api`, một test không gắn gì. `pytest -m \"not slow\"` chạy những test nào?",
    options: [
      { content: "Chỉ test không gắn gì" },
      { content: "Test gắn `api` và test không gắn gì", correct: true },
      { content: "Cả ba test, vì `-m` chỉ lọc theo tên marker dương" },
      { content: "Chỉ test gắn `api`" },
    ],
  },
  {
    domain: "Markers & configuration",
    difficulty: "medium", type: "single_choice",
    stem: "Bước kiểm tra trên CI chạy `pytest -m smoke`. Sau một lần dọn code, không còn test nào mang marker `smoke`. Bước này cho kết quả gì?",
    options: [
      { content: "Đỏ, vì pytest trả mã thoát khác 0 khi không chạy được test nào", correct: true },
      { content: "Xanh, vì pytest chuyển sang chạy toàn bộ test" },
      { content: "Đỏ, vì toàn bộ test bị loại đều được tính là failed" },
      { content: "Xanh, vì không có test nào đỏ" },
    ],
  },
  {
    domain: "Markers & configuration",
    difficulty: "medium", type: "single_choice",
    stem: "Marker `slow` đã được đăng ký trong cấu hình. Một test bị gõ nhầm thành `@pytest.mark.slwo`. Chạy `pytest -m \"not slow\"` thì test này ra sao, và thêm `--strict-markers` thì ra sao?",
    options: [
      { content: "Bị loại; thêm vào thì vẫn bị loại" },
      { content: "Vẫn chạy, kèm cảnh báo; thêm vào thì lỗi ngay lúc thu thập", correct: true },
      { content: "Vẫn chạy, kèm cảnh báo; thêm vào thì bị bỏ qua (skipped)" },
      { content: "Lỗi ngay lúc thu thập; thêm vào thì vẫn lỗi" },
    ],
  },
  {
    domain: "Markers & configuration",
    difficulty: "hard", type: "multiple_choice",
    stem: "Một test gắn `@pytest.mark.xfail(raises=ValueError)`, cấu hình mặc định. Chọn các nhận định đúng.",
    options: [
      { content: "Test ném `TypeError` thì được báo là failed", correct: true },
      { content: "Test ném `ValueError` thì cả lượt chạy vẫn xanh", correct: true },
      { content: "Thân test không được chạy, pytest chỉ ghi nhận là xfailed" },
      { content: "Test chạy qua mà không có lỗi nào thì cả lượt chạy vẫn xanh", correct: true },
      { content: "Test có một `assert` sai thì được báo là xfailed" },
    ],
  },
  {
    domain: "Markers & configuration",
    difficulty: "hard", type: "single_choice",
    stem: "Dự án có 5 test gắn `slow` và 20 test không gắn. `pytest.ini` có nội dung sau. Chạy `pytest -m slow` thì bao nhiêu test được chạy?\n\n```ini\n[pytest]\naddopts = -m \"not slow\"\nmarkers =\n    slow: test chạy lâu\n```",
    options: [
      { content: "25" },
      { content: "5", correct: true },
      { content: "0" },
      { content: "20" },
    ],
  },
  // Monkeypatching & built-in fixtures
  {
    domain: "Monkeypatching & built-in fixtures",
    difficulty: "easy", type: "single_choice",
    stem: "Chạy file sau cho kết quả gì?\n\n```python\n# test_file.py\ndef test_write(tmp_path):\n    (tmp_path / 'a.txt').write_text('xin chào')\n    assert (tmp_path / 'a.txt').exists()\n\ndef test_read(tmp_path):\n    assert (tmp_path / 'a.txt').exists()\n```",
    options: [
      { content: "Cả hai test đỏ" },
      { content: "`test_write` đỏ, `test_read` xanh" },
      { content: "Cả hai test xanh" },
      { content: "`test_write` xanh, `test_read` đỏ", correct: true },
    ],
  },
  {
    domain: "Monkeypatching & built-in fixtures",
    difficulty: "easy", type: "single_choice",
    stem: "Hàm `greet('An')` chạy `print('Xin chào', name)`. Điền gì vào chỗ trống để test xanh?\n\n```python\ndef test_greet(capsys):\n    greet('An')\n    assert ____ == 'Xin chào An\\n'\n```",
    options: [
      { content: "`capsys.readouterr().out`", correct: true },
      { content: "`greet('An')`" },
      { content: "`capsys.out`" },
      { content: "`capsys.readouterr()`" },
    ],
  },
  {
    domain: "Monkeypatching & built-in fixtures",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn những thay đổi được tự động hoàn lại khi test kết thúc.",
    options: [
      { content: "`monkeypatch.setattr(settings, 'DEBUG', True)`", correct: true },
      { content: "`monkeypatch.setenv('MODE', 'test')`", correct: true },
      { content: "`settings.DEBUG = True`" },
      { content: "`monkeypatch.chdir(tmp_path)`", correct: true },
      { content: "`os.environ['MODE'] = 'test'`" },
    ],
  },
  {
    domain: "Monkeypatching & built-in fixtures",
    difficulty: "medium", type: "single_choice",
    stem: "Chạy `pytest -s` với ba file sau in ra gì?\n\n```python\n# mail.py\ndef send(to): return 'gửi thật'\n```\n\n```python\n# signup.py\nfrom mail import send\ndef register(email): return send(email)\n```\n\n```python\n# test_signup.py\nimport mail, signup\n\ndef test_register(monkeypatch):\n    monkeypatch.setattr(mail, 'send', lambda to: 'gửi giả')\n    print(signup.register('an@shop.vn'))\n```",
    options: [
      { content: "`gửi giả`" },
      { content: "`gửi thật`", correct: true },
      { content: "`None`" },
      { content: "Lỗi, vì `signup` đã import `send` trước khi bị thay" },
    ],
  },
  {
    domain: "Monkeypatching & built-in fixtures",
    difficulty: "medium", type: "single_choice",
    stem: "Chạy `pytest -s` với file sau in ra gì?\n\n```python\n# test_retry.py\nfrom unittest.mock import Mock\n\ndef load(fetch):\n    for _ in range(3):\n        try:\n            return fetch()\n        except ConnectionError:\n            pass\n    return None\n\ndef test_load():\n    fetch = Mock(side_effect=[ConnectionError, 'ok', 'thừa'])\n    print(load(fetch), fetch.call_count)\n```",
    options: [
      { content: "`None 3`" },
      { content: "`ok 1`" },
      { content: "`thừa 3`" },
      { content: "`ok 2`", correct: true },
    ],
  },
  {
    domain: "Monkeypatching & built-in fixtures",
    difficulty: "hard", type: "multiple_choice",
    stem: "Lớp `Gateway` vừa đổi tên phương thức `charge` thành `pay`, nhưng `checkout()` vẫn gọi `gateway.charge(100)`. Chọn các cách tạo `gateway` làm test sau đỏ.\n\n```python\ndef test_checkout():\n    gateway = ____\n    checkout(gateway)\n```",
    options: [
      { content: "`MagicMock(name='Gateway')`" },
      { content: "`Mock(spec=Gateway)`", correct: true },
      { content: "`create_autospec(Gateway, instance=True)`", correct: true },
      { content: "`Mock(return_value=Gateway())`" },
      { content: "`Mock()`" },
    ],
  },
  {
    domain: "Monkeypatching & built-in fixtures",
    difficulty: "hard", type: "single_choice",
    stem: "Chạy test sau cho kết quả gì?\n\n```python\n# test_flush.py\nfrom unittest.mock import Mock\n\ndef flush(buffer, save):\n    save(buffer)\n    buffer.clear()\n\ndef test_flush():\n    save = Mock()\n    flush([1, 2], save)\n    save.assert_called_once_with([1, 2])\n```",
    options: [
      { content: "Đỏ, vì lời gọi được ghi nhận có tham số là `[]`", correct: true },
      { content: "Đỏ, vì `save` được ghi nhận là chưa được gọi lần nào" },
      { content: "Đỏ, vì hai danh sách khác nhau về địa chỉ bộ nhớ" },
      { content: "Xanh, vì `save` đã được gọi đúng một lần với `[1, 2]`" },
    ],
  },
];
