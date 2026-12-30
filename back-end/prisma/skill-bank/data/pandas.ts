import type { SkillSeedQuestion } from '../types.ts';

// 40 câu đầu: 12 easy · 15 medium · 13 hard; 9 câu multiple_choice; 6–7 câu/domain.
// pandas 3.1 (Copy-on-Write luôn bật, chuỗi mặc định dtype `str`), numpy 2.5, Python 3.13.
// Mọi đoạn code trong đề và mọi phương án là code đều đã chạy thật; câu phụ thuộc phiên bản ghi rõ "pandas 3".
export const PANDAS: SkillSeedQuestion[] = [
  // ───────────── Selection & indexing ─────────────
  {
    domain: "Selection & indexing",
    difficulty: "easy", type: "single_choice",
    stem: "`df` có 6 dòng với index mặc định 0, 1, 2, 3, 4, 5. Giá trị của cặp `len(df.loc[1:3])` và `len(df.iloc[1:3])` là bao nhiêu?",
    options: [
      { content: "2 và 2" },
      { content: "3 và 2", correct: true },
      { content: "3 và 3" },
      { content: "2 và 3" },
    ],
  },
  {
    domain: "Selection & indexing",
    difficulty: "easy", type: "multiple_choice",
    stem: "Cột `a` của `df` chứa các số nguyên. Chọn các biểu thức lấy đúng những dòng có `1 < a < 5`.",
    options: [
      { content: "`df[(df['a'] > 1) and (df['a'] < 5)]`" },
      { content: "`df[(df['a'] > 1) & (df['a'] < 5)]`", correct: true },
      { content: "`df[df['a'] > 1 & df['a'] < 5]`" },
      { content: "`df.query('1 < a < 5')`", correct: true },
    ],
  },
  {
    domain: "Selection & indexing",
    difficulty: "medium", type: "single_choice",
    stem: "pandas 3 (Copy-on-Write luôn bật). Bỏ qua cảnh báo nếu có, đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({'a': [1, 2, 3], 'b': [10, 20, 30]})\ndf['b'][df['a'] > 1] = 0\nprint(df['b'].tolist())\n```",
    options: [
      { content: "[0, 0, 0]" },
      { content: "[10, 0, 0]" },
      { content: "[10, 20, 30]", correct: true },
    ],
  },
  {
    domain: "Selection & indexing",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({'v': [1, 2, 3]}, index=[1, 1, 2])\nprint(type(df.loc[1]).__name__, type(df.loc[2]).__name__)\n```",
    options: [
      { content: "DataFrame Series", correct: true },
      { content: "Series Series" },
      { content: "DataFrame DataFrame" },
      { content: "Series DataFrame" },
    ],
  },
  {
    domain: "Selection & indexing",
    difficulty: "medium", type: "multiple_choice",
    stem: "`df` có cột `id` (giá trị `1, 1, 2`) và cột `v`; `t = df.set_index('id')`. Chọn các nhận định đúng.",
    options: [
      { content: "`t.reindex([1, 2])` ném lỗi do nhãn của `t` bị trùng", correct: true },
      { content: "`t.loc[[1, 3]]` trả về thêm một dòng NaN cho nhãn 3" },
      { content: "`df` vẫn còn cột `id` sau khi tạo `t`", correct: true },
      { content: "`t.reset_index()` trả về DataFrame có `id` trở lại thành cột", correct: true },
    ],
  },
  {
    domain: "Selection & indexing",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({'v': [1, 2, 3]}, index=[0, 1, 2])\nmask = pd.Series([True, False, False], index=[2, 1, 0])\nprint(df.loc[mask, 'v'].tolist())\n```",
    options: [
      { content: "[1]" },
      { content: "[1, 2, 3]" },
      { content: "Ném IndexingError" },
      { content: "[3]", correct: true },
    ],
  },
  {
    domain: "Selection & indexing",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ns = pd.Series(list('abcd'), index=[3, 0, 2, 1])\nprint(s.loc[0:1].tolist(), s.loc[1:2].tolist())\n```",
    options: [
      { content: "['b', 'd'] ['c', 'd']" },
      { content: "['b', 'c', 'd'] []", correct: true },
      { content: "['a'] ['b']" },
      { content: "Ném KeyError" },
    ],
  },

  // ───────────── Missing data & dtypes ─────────────
  {
    domain: "Missing data & dtypes",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ns = pd.Series([1, np.nan, 3])\nprint(len(s[s != np.nan]))\n```",
    options: [
      { content: "3", correct: true },
      { content: "2" },
      { content: "1" },
      { content: "0" },
    ],
  },
  {
    domain: "Missing data & dtypes",
    difficulty: "easy", type: "multiple_choice",
    stem: "File CSV có cột `zip`, mọi giá trị đều gồm đúng 5 chữ số, một số bắt đầu bằng 0 như `01234`. Chọn các cách đọc để `zip` giữ nguyên số 0 ở đầu.",
    options: [
      { content: "`pd.read_csv(path, header=0).astype({'zip': 'string'})`" },
      { content: "`pd.read_csv(path, dtype={'zip': str})`", correct: true },
      { content: "`pd.read_csv(path, low_memory=False)['zip'].str.zfill(5)`" },
      { content: "`pd.read_csv(path, dtype=str)`", correct: true },
    ],
  },
  {
    domain: "Missing data & dtypes",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({'a': [1, None, None, 4], 'b': [1, 2, None, 4], 'c': [1, 2, 3, None]})\nprint(df.dropna(subset=['a', 'b'], how='all').index.tolist())\n```",
    options: [
      { content: "[0, 3]" },
      { content: "[0, 1, 2, 3]" },
      { content: "[0, 1, 3]", correct: true },
      { content: "[0]" },
    ],
  },
  {
    domain: "Missing data & dtypes",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ns = pd.Series(['12.5', '1,200', 'N/A', '7'])\nprint(pd.to_numeric(s, errors='coerce').isna().sum())\n```",
    options: [
      { content: "1" },
      { content: "2", correct: true },
      { content: "0" },
      { content: "Ném ValueError" },
    ],
  },
  {
    domain: "Missing data & dtypes",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\na = pd.Series([1, None, 3], dtype='Int64')\nm = a > 1\nprint(len(a[m]), len(a[~m]))\n```",
    options: [
      { content: "1 2" },
      { content: "2 1" },
      { content: "Ném ValueError" },
      { content: "1 1", correct: true },
    ],
  },
  {
    domain: "Missing data & dtypes",
    difficulty: "hard", type: "single_choice",
    stem: "pandas 3. Điều gì xảy ra ở dòng gán cuối?\n\n```python\ns = pd.Series(['lo', 'hi', 'lo'], dtype='category')\ns[0] = 'mid'\n```",
    options: [
      { content: "`'mid'` được gán và tự thêm vào categories" },
      { content: "Ô đó trở thành NaN, categories giữ nguyên" },
      { content: "Ném TypeError, Series giữ nguyên", correct: true },
      { content: "`'mid'` được gán, Series đổi sang dtype `object`" },
    ],
  },
  {
    domain: "Missing data & dtypes",
    difficulty: "hard", type: "multiple_choice",
    stem: "pandas 3. Với `s = pd.Series(['a', None, 'c'])`, chọn các nhận định đúng.",
    options: [
      { content: "`s.dtype` là `str`, không còn là `object` như pandas 2", correct: true },
      { content: "`s[1] is None` là `True`, ô thiếu vẫn lưu đúng `None`" },
      { content: "`s.str.contains('a')` có dtype `bool`, ô thiếu cho kết quả `False`", correct: true },
      { content: "`s.isna().sum()` bằng 1, ô `None` tính là giá trị thiếu", correct: true },
    ],
  },

  // ───────────── Alignment & transformation ─────────────
  {
    domain: "Alignment & transformation",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\na = pd.Series([1, 2, 3], index=['x', 'y', 'z'])\nb = pd.Series([10, 20, 30], index=['z', 'y', 'x'])\nprint((a + b).tolist())\n```",
    options: [
      { content: "[11, 22, 33]" },
      { content: "[31, 22, 13]", correct: true },
      { content: "[13, 22, 31]" },
      { content: "Ném ValueError" },
    ],
  },
  {
    domain: "Alignment & transformation",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({'a': [1, 3], 'b': [2, 4]})\nprint(df.sum(axis=1).tolist())\n```",
    options: [
      { content: "[4, 6]" },
      { content: "[10]" },
      { content: "[3, 7]", correct: true },
    ],
  },
  {
    domain: "Alignment & transformation",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ns = pd.Series(['a', 'b', 'c'])\nm = s.map({'a': 1, 'b': 2})\nprint(m.dtype, m.isna().sum())\n```",
    options: [
      { content: "float64 1", correct: true },
      { content: "int64 0" },
      { content: "object 0" },
      { content: "int64 1" },
    ],
  },
  {
    domain: "Alignment & transformation",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì? (mã `-1` trong `codes` nghĩa là NaN)\n\n```python\ns = pd.Series([0, 5, 6, 10])\nc = pd.cut(s, bins=[0, 5, 10], labels=['low', 'high'])\nprint(c.cat.codes.tolist())\n```",
    options: [
      { content: "[0, 0, 1, 1]" },
      { content: "[0, 1, 1, -1]" },
      { content: "[-1, 0, 1, 1]", correct: true },
      { content: "Ném ValueError" },
    ],
  },
  {
    domain: "Alignment & transformation",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({'a': [1, 2, 3]}, index=[10, 20, 30])\ndf['c'] = df['a'].sort_values(ascending=False).reset_index(drop=True)\nprint(df['c'].isna().sum(), df['c'].dropna().tolist())\n```",
    options: [
      { content: "0 [3, 2, 1]" },
      { content: "3 []", correct: true },
      { content: "0 [1, 2, 3]" },
      { content: "Ném ValueError" },
    ],
  },
  {
    domain: "Alignment & transformation",
    difficulty: "hard", type: "single_choice",
    stem: "pandas 3. Đoạn code sau in ra gì?\n\n```python\ns = pd.Series(['a.b', 'cd'])\nprint(s.str.contains('.').tolist(), s.str.replace('.', '-').tolist())\n```",
    options: [
      { content: "[True, False] ['---', '--']" },
      { content: "[True, True] ['---', '--']" },
      { content: "[True, False] ['a-b', 'cd']" },
      { content: "[True, True] ['a-b', 'cd']", correct: true },
    ],
  },

  // ───────────── GroupBy & aggregation ─────────────
  {
    domain: "GroupBy & aggregation",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({'g': ['a', 'a', 'b'], 'v': [1, None, 3]})\nprint(df.groupby('g').size().tolist(),\n      df.groupby('g')['v'].count().tolist())\n```",
    options: [
      { content: "[2, 1] [2, 1]" },
      { content: "[1, 1] [2, 1]" },
      { content: "[2, 1] [1, 1]", correct: true },
      { content: "[1, 1] [1, 1]" },
    ],
  },
  {
    domain: "GroupBy & aggregation",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({'g': ['a', 'b', 'a', 'b'], 'v': [1, 10, 2, 20]})\nprint(df.groupby('g')['v'].cumsum().tolist())\n```",
    options: [
      { content: "[1, 10, 3, 30]", correct: true },
      { content: "[1, 11, 13, 33]" },
      { content: "[3, 30, 3, 30]" },
      { content: "[3, 30]" },
    ],
  },
  {
    domain: "GroupBy & aggregation",
    difficulty: "medium", type: "single_choice",
    stem: "pandas 3. Đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({'g': ['a', None, 'a', 'b'], 'v': [1, 2, 3, 5]})\nprint(df.groupby('g')['v'].sum().tolist(),\n      df.groupby('g', dropna=False)['v'].sum().tolist())\n```",
    options: [
      { content: "[4, 5, 2] [4, 5, 2]" },
      { content: "[4, 5] [4, 5, 2]", correct: true },
      { content: "[4, 5] [4, 5]" },
      { content: "[4, 5, 2] [4, 5]" },
    ],
  },
  {
    domain: "GroupBy & aggregation",
    difficulty: "medium", type: "multiple_choice",
    stem: "`df` có cột nhóm `g` (không có ô thiếu) và cột số `v`; `gb = df.groupby('g')['v']`. Chọn các nhận định đúng.",
    options: [
      { content: "`gb.agg(tb='mean', cao='max')` trả về DataFrame có hai cột `tb` và `cao`, mỗi nhóm một dòng", correct: true },
      { content: "`gb.filter(f)` giữ các giá trị gốc của `v` thuộc những nhóm mà `f` trả về `True`", correct: true },
      { content: "`gb.transform('mean')` trả về Series cùng index và cùng số dòng với `df`", correct: true },
      { content: "`gb.agg('mean')` trả về Series cùng số dòng với `df`, mỗi dòng mang trung bình của nhóm" },
    ],
  },
  {
    domain: "GroupBy & aggregation",
    difficulty: "hard", type: "single_choice",
    stem: "`df` có cột nhóm `g`, giá trị `x` và trọng số `w`. Đoạn nào cho trung bình có trọng số của `x` (theo `w`) của từng nhóm?",
    options: [
      { content: "`(df['x'] * df['w']).groupby(df['g']).sum() / df.groupby('g')['w'].sum()`", correct: true },
      { content: "`df['x'].mul(df['w']).groupby(df['g']).mean()`" },
      { content: "`df.groupby('g')[['x', 'w']].agg(lambda d: np.average(d['x'], weights=d['w']))`" },
      { content: "`df.groupby('g')[['x', 'w']].mean().prod(axis=1)`" },
    ],
  },
  {
    domain: "GroupBy & aggregation",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({\n    'g': pd.Categorical(['a', 'a', 'b'], categories=['a', 'b', 'c']),\n    'h': pd.Categorical(['x', 'y', 'x'], categories=['x', 'y'])})\nprint(len(df.groupby(['g', 'h'], observed=False).size()))\n```",
    options: [
      { content: "3" },
      { content: "4" },
      { content: "5" },
      { content: "6", correct: true },
    ],
  },

  // ───────────── Merging & reshaping ─────────────
  {
    domain: "Merging & reshaping",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\na = pd.DataFrame({'k': [1, 2, 3], 'x': ['p', 'q', 'r']})\nb = pd.DataFrame({'k': [1, 1, 4], 'y': [10, 20, 30]})\nprint(len(a.merge(b, on='k', how='left')))\n```",
    options: [
      { content: "2" },
      { content: "4", correct: true },
      { content: "3" },
      { content: "5" },
    ],
  },
  {
    domain: "Merging & reshaping",
    difficulty: "easy", type: "multiple_choice",
    stem: "`d1` và `d2` cùng có cột `v`, mỗi cái 3 dòng với index mặc định 0, 1, 2. Chọn các nhận định đúng.",
    options: [
      { content: "`pd.concat([d1, d2])` giữ index của từng bảng nên có index `[0, 1, 2, 0, 1, 2]`", correct: true },
      { content: "`pd.concat([d1, d2]).loc[0]` trả về một dòng, là dòng của `d1`" },
      { content: "`ignore_index=True` đánh lại index thành `[0, 1, 2, 3, 4, 5]`", correct: true },
      { content: "`pd.concat([d1, d2], axis=1)` cho kết quả 6 dòng và 1 cột `v`" },
    ],
  },
  {
    domain: "Merging & reshaping",
    difficulty: "medium", type: "multiple_choice",
    stem: "Cho `a` (cột `k` là `1, 2`) và `b` (cột `k` là `1, 1, 2`). Chọn các giá trị `validate` làm lệnh `a.merge(b, on='k', validate=...)` ném `MergeError`.",
    options: [
      { content: "`'one_to_one'`", correct: true },
      { content: "`'one_to_many'`" },
      { content: "`'many_to_one'`", correct: true },
      { content: "`'many_to_many'`" },
    ],
  },
  {
    domain: "Merging & reshaping",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ndf = pd.DataFrame({'d': ['m', 'm', 't'], 'c': ['x', 'x', 'y'], 'v': [1, 2, 3]})\np = df.pivot(index='d', columns='c', values='v')\nprint(p.loc['m', 'x'])\n```",
    options: [
      { content: "1.0" },
      { content: "2.0" },
      { content: "1.5" },
      { content: "Ném ValueError", correct: true },
    ],
  },
  {
    domain: "Merging & reshaping",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\nx = pd.Series([1, 2, 3], index=[0, 1, 2])\ny = pd.Series([10, 20, 30], index=[1, 2, 3])\nr = pd.concat([x, y], axis=1)\nprint(r.shape, int(r.isna().sum().sum()))\n```",
    options: [
      { content: "(4, 2) 2", correct: true },
      { content: "(3, 2) 0" },
      { content: "(2, 2) 0" },
      { content: "(6, 1) 0" },
    ],
  },
  {
    domain: "Merging & reshaping",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\np = pd.DataFrame({'k': [1, None, None], 'x': [1, 2, 3]})\nq = pd.DataFrame({'k': [1, None, None], 'y': [10, 20, 30]})\nprint(len(p.merge(q, on='k')))\n```",
    options: [
      { content: "1" },
      { content: "3" },
      { content: "5", correct: true },
      { content: "9" },
    ],
  },
  {
    domain: "Merging & reshaping",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\norders = pd.DataFrame({'id': [1]})\nitems = pd.DataFrame({'id': [1, 1, 1], 'sku': ['p', 'q', 'r']})\npays = pd.DataFrame({'id': [1, 1], 'paid': [30, 70]})\nm = orders.merge(items, on='id', how='left').merge(pays, on='id', how='left')\nprint(len(m), m['paid'].sum())\n```",
    options: [
      { content: "3 100" },
      { content: "5 100" },
      { content: "6 300", correct: true },
      { content: "1 30" },
    ],
  },

  // ───────────── Time series ─────────────
  {
    domain: "Time series",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ns = pd.Series([100, 110, 99])\nprint(s.diff().tolist())\n```",
    options: [
      { content: "[nan, 10.0, -11.0]", correct: true },
      { content: "[10.0, -11.0, nan]" },
      { content: "[nan, 0.1, -0.1]" },
      { content: "[nan, 100.0, 110.0]" },
    ],
  },
  {
    domain: "Time series",
    difficulty: "easy", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\nd = pd.to_datetime('03/04/2024')\ne = pd.to_datetime('03/04/2024', format='%d/%m/%Y')\nprint(d.month, e.month)\n```",
    options: [
      { content: "3 3" },
      { content: "3 4", correct: true },
      { content: "4 3" },
      { content: "4 4" },
    ],
  },
  {
    domain: "Time series",
    difficulty: "medium", type: "multiple_choice",
    stem: "pandas 3. `s` là Series có DatetimeIndex hằng ngày từ 2024-01-01 đến 2024-01-31; `df` là DataFrame có cùng index đó. Chọn các nhận định đúng.",
    options: [
      { content: "Cận của lát cắt phải là `pd.Timestamp`, chuỗi ngày sẽ báo lỗi" },
      { content: "`s.loc['2024-01-10':'2024-01-12']` trả về 3 dòng, gồm cả ngày 12", correct: true },
      { content: "`df['2024-01']` lấy tất cả các dòng thuộc tháng 1 năm 2024" },
      { content: "`s.loc['2024-01']` lấy được cả 31 dòng của tháng 1", correct: true },
    ],
  },
  {
    domain: "Time series",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\ns = pd.Series([1, 2, 3, 4])\nprint(s.rolling(3).sum().isna().sum(),\n      s.rolling(3, min_periods=1).sum().tolist())\n```",
    options: [
      { content: "3 [1.0, 3.0, 6.0, 9.0]" },
      { content: "2 [1.0, 3.0, 5.0, 7.0]" },
      { content: "3 [1.0, 3.0, 5.0, 7.0]" },
      { content: "2 [1.0, 3.0, 6.0, 9.0]", correct: true },
    ],
  },
  {
    domain: "Time series",
    difficulty: "medium", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\nidx = pd.to_datetime(['2024-01-01', '2024-01-01', '2024-01-04'])\ns = pd.Series([1, 2, 3], index=idx)\nprint(len(s.resample('D').sum()),\n      len(s.groupby(s.index.normalize()).sum()))\n```",
    options: [
      { content: "2 2" },
      { content: "2 4" },
      { content: "4 2", correct: true },
      { content: "4 4" },
    ],
  },
  {
    domain: "Time series",
    difficulty: "hard", type: "multiple_choice",
    stem: "Múi giờ `America/New_York` năm 2024 chuyển sang giờ mùa hè lúc 02:00 ngày 2024-03-10 (đồng hồ nhảy tới 03:00) và quay về giờ mùa đông lúc 02:00 ngày 2024-11-03 (đồng hồ lùi về 01:00). Chọn các dòng ném lỗi.",
    options: [
      { content: "`pd.Timestamp('2024-11-03 01:30').tz_localize('America/New_York')`", correct: true },
      { content: "`pd.Timestamp('2024-11-03 06:30', tz='UTC').tz_convert('America/New_York')`" },
      { content: "`pd.Timestamp('2024-11-03 06:30').tz_convert('America/New_York')`", correct: true },
      { content: "`pd.Timestamp('2024-03-10 02:30').tz_localize('America/New_York')`", correct: true },
    ],
  },
  {
    domain: "Time series",
    difficulty: "hard", type: "single_choice",
    stem: "Đoạn code sau in ra gì?\n\n```python\nidx = pd.to_datetime(['2024-01-01', '2024-01-02', '2024-01-05', '2024-01-06'])\ns = pd.Series([1, 1, 1, 1], index=idx)\nprint(s.rolling('3D').sum().tolist())\n```",
    options: [
      { content: "[1.0, 2.0, 2.0, 2.0]" },
      { content: "[1.0, 2.0, 1.0, 2.0]", correct: true },
      { content: "[1.0, 2.0, 3.0, 3.0]" },
      { content: "[1.0, 2.0, 3.0, 4.0]" },
    ],
  },
  // Bổ sung 20 câu
  {
    seedId: "f088caed-b181-4963-b77e-2cbe8f9a6314",
    domain: "Selection & indexing",
    difficulty: "easy", type: "single_choice",
    stem: "DataFrame có các cột `a,b,c` theo thứ tự đó. `df[['c','a']].columns.tolist()` trả về gì?",
    options: [
      { content: "`['a', 'c']`" },
      { content: "`['c', 'b', 'a']`" },
      { content: "`['a', 'b', 'c']`" },
      { content: "`['c', 'a']`", correct: true },
    ],
  },
  {
    seedId: "a6c134bd-3ea9-4aee-ad93-076f507525a6",
    domain: "Selection & indexing",
    difficulty: "easy", type: "multiple_choice",
    stem: "Với `s = pd.Series([4,7,2], index=['a','b','c'])`, chọn biểu thức trả về số 7.",
    options: [
      { content: "`s.iloc[2]`" },
      { content: "`s.iat[1]`", correct: true },
      { content: "`s.at['b']`", correct: true },
      { content: "`s.loc['a']`" },
    ],
  },
  {
    seedId: "39e40762-3001-4df2-a23c-1d127af405da",
    domain: "Selection & indexing",
    difficulty: "hard", type: "single_choice",
    stem: "Cho `s = pd.Series([3,5,7], index=['x','x','y'])`. `s.loc[['y','x','x']].tolist()` cho gì?",
    options: [
      { content: "Ném lỗi nhãn không duy nhất" },
      { content: "`[3, 5, 7, 3, 5]`" },
      { content: "`[7, 3, 5, 3, 5]`", correct: true },
      { content: "`[7, 3, 5]`" },
    ],
  },
  {
    seedId: "277c47d1-6f3f-4f26-9691-9ba1c62f86c6",
    domain: "Missing data & dtypes",
    difficulty: "easy", type: "single_choice",
    stem: "Với `s = pd.Series([0, None, 2])`, `s.fillna(1).sum()` bằng bao nhiêu?",
    options: [
      { content: "3", correct: true },
      { content: "1" },
      { content: "`NaN`" },
      { content: "2" },
    ],
  },
  {
    seedId: "22b265b5-4f33-419c-b927-48e869cfe666",
    domain: "Missing data & dtypes",
    difficulty: "medium", type: "multiple_choice",
    stem: "Series kiểu `Int64` chỉ chứa hai giá trị `pd.NA`. Chọn biểu thức trả về giá trị thiếu.",
    options: [
      { content: "`s.count()`" },
      { content: "`s.sum(skipna=False)`", correct: true },
      { content: "`s.sum()`" },
      { content: "`s.sum(min_count=1)`", correct: true },
    ],
  },
  {
    seedId: "fb66dd35-bcfc-4aed-84e8-acb2a8939fa9",
    domain: "Missing data & dtypes",
    difficulty: "medium", type: "single_choice",
    stem: "Với `s = pd.Series([1, None, None, 4])`, `s.ffill(limit=1).bfill().tolist()` cho gì?",
    options: [
      { content: "`[1, 1, NaN, 4]`" },
      { content: "`[1, 4, 4, 4]`" },
      { content: "`[1, 1, 1, 4]`" },
      { content: "`[1, 1, 4, 4]`", correct: true },
    ],
  },
  {
    seedId: "9e8ac803-d758-4418-913c-4cd2d455f771",
    domain: "Alignment & transformation",
    difficulty: "easy", type: "single_choice",
    stem: "Cho `s = pd.Series([2,5,8])`. `s.clip(lower=3, upper=6).tolist()` là gì?",
    options: [
      { content: "`[3, 5, 8]`" },
      { content: "`[2, 5, 6]`" },
      { content: "`[5]`" },
      { content: "`[3, 5, 6]`", correct: true },
    ],
  },
  {
    seedId: "53490fdc-8605-4051-a425-4069fd88497e",
    domain: "Alignment & transformation",
    difficulty: "medium", type: "single_choice",
    stem: "Series có giá trị `[8, 8, 2]`. `s.rank(method='dense', ascending=False).tolist()` là gì?",
    options: [
      { content: "`[2, 2, 1]`" },
      { content: "`[1.5, 1.5, 3]`" },
      { content: "`[1, 1, 3]`" },
      { content: "`[1, 1, 2]`", correct: true },
    ],
  },
  {
    seedId: "d2f3f0b0-4b17-4259-9acc-711bceef4fcd",
    domain: "Alignment & transformation",
    difficulty: "hard", type: "multiple_choice",
    stem: "Hai Series a và b chỉ có nhãn x lặp lại, a có 2 dòng, b có 3 dòng. Chọn nhận định đúng.",
    options: [
      { content: "`len(a+a)` bằng 2", correct: true },
      { content: "`len(a+b)` bằng 6", correct: true },
      { content: "`len(a+b)` bằng 3" },
      { content: "`len(b+b)` bằng 9" },
    ],
  },
  {
    seedId: "ae968da8-2bb2-4c30-a0c0-adeb84249ab1",
    domain: "Alignment & transformation",
    difficulty: "hard", type: "single_choice",
    stem: "`a = pd.Series([2,None], index=['x','y'])` và `b = pd.Series([5,7], index=['z','x'])`. `a.add(b, fill_value=0).sort_index().tolist()` cho gì?",
    options: [
      { content: "`[9, NaN, 5]`", correct: true },
      { content: "`[9, 0, 5]`" },
      { content: "`[9, NaN, NaN]`" },
      { content: "`[7, 7, 0]`" },
    ],
  },
  {
    seedId: "a71d202c-536d-41e5-a297-a9d63384c448",
    domain: "GroupBy & aggregation",
    difficulty: "easy", type: "single_choice",
    stem: "Với `g` lần lượt A, B, A và `x` lần lượt 3, 8, 4, `df.groupby('g')['x'].max().loc['A']` bằng bao nhiêu?",
    options: [
      { content: "7" },
      { content: "3" },
      { content: "8" },
      { content: "4", correct: true },
    ],
  },
  {
    seedId: "8fdd085b-9567-4e63-85c1-f227c1bfa336",
    domain: "GroupBy & aggregation",
    difficulty: "easy", type: "multiple_choice",
    stem: "Với `g` lần lượt B, A, B, C, chọn biểu thức trả về số 3.",
    options: [
      { content: "`df['g'].nunique()`", correct: true },
      { content: "`df.groupby('g').ngroups`", correct: true },
      { content: "`df.groupby('g').size().sum()`" },
      { content: "`df['g'].count()`" },
    ],
  },
  {
    seedId: "d7d2b480-baba-4fb9-8216-6818df9fd131",
    domain: "GroupBy & aggregation",
    difficulty: "medium", type: "single_choice",
    stem: "Với `g` lần lượt A, B, A, A, B, `df.groupby('g').cumcount().tolist()` cho gì?",
    options: [
      { content: "`[0, 1, 0, 0, 1]`" },
      { content: "`[1, 1, 2, 3, 2]`" },
      { content: "`[3, 2, 3, 3, 2]`" },
      { content: "`[0, 0, 1, 2, 1]`", correct: true },
    ],
  },
  {
    seedId: "930ea8d7-afb9-4e89-bb22-940ad49e7dff",
    domain: "GroupBy & aggregation",
    difficulty: "hard", type: "single_choice",
    stem: "Cùng một nhóm có hai dòng (x, y) lần lượt là (thiếu, 2) và (3, 4). Dùng mặc định, cặp kết quả của `groupby('g').first()` và `groupby('g').head(1)` trên x, y là gì?",
    options: [
      { content: "(thiếu, 2) và (3, 2)" },
      { content: "(3, 4) và (thiếu, 2)" },
      { content: "(thiếu, 2) và (thiếu, 2)" },
      { content: "(3, 2) và (thiếu, 2)", correct: true },
    ],
  },
  {
    seedId: "3eea9552-0406-405e-bb5a-52064ee3dbb0",
    domain: "Merging & reshaping",
    difficulty: "easy", type: "single_choice",
    stem: "Có 3 dòng với hai cột đo `m1` và `m2`. `df.melt(value_vars=['m1','m2'])` có bao nhiêu dòng?",
    options: [
      { content: "2" },
      { content: "6", correct: true },
      { content: "9" },
      { content: "3" },
    ],
  },
  {
    seedId: "a3b5b308-f080-4396-81c3-7b36fbd9adf6",
    domain: "Merging & reshaping",
    difficulty: "medium", type: "multiple_choice",
    stem: "Cột `tags` chứa lần lượt `['a','b']`, `[]` và `['c']`. Chọn nhận định đúng về `out = df.explode('tags')` với index đầu vào 0, 1, 2.",
    options: [
      { content: "Index 1 bị loại bỏ" },
      { content: "Dòng có index 1 vẫn chứa danh sách rỗng" },
      { content: "`len(out)` bằng 4", correct: true },
      { content: "Index 0 xuất hiện hai lần", correct: true },
    ],
  },
  {
    seedId: "c4ef7764-890f-4543-9e27-d777f384f923",
    domain: "Merging & reshaping",
    difficulty: "hard", type: "single_choice",
    stem: "Hai bảng đã tăng theo thời gian tính bằng giây. `pd.merge_asof` dùng `direction='backward'`, `allow_exact_matches=False`, `tolerance=3`. Với khoá trái 10 và các khoá phải 6, 7, 10, 11, dòng nào bên phải khớp?",
    options: [
      { content: "10" },
      { content: "7", correct: true },
      { content: "11" },
      { content: "Không dòng nào" },
    ],
  },
  {
    seedId: "e0c5e2e7-788b-4467-9380-f703e127a9a3",
    domain: "Time series",
    difficulty: "easy", type: "single_choice",
    stem: "Với `t = pd.Timestamp('2024-02-28')`, `t + pd.Timedelta(days=2)` rơi vào ngày nào?",
    options: [
      { content: "28/03/2024" },
      { content: "01/03/2024", correct: true },
      { content: "02/03/2024" },
      { content: "29/02/2024" },
    ],
  },
  {
    seedId: "ff3cd74e-c26a-4b1b-9a2c-a47106c899f8",
    domain: "Time series",
    difficulty: "hard", type: "single_choice",
    stem: "Series có index ngày 01, 03, 04 tháng 5, giá trị 1, 3, 4. Lấy `s.shift(freq='D') + s`. Sau `dropna()`, còn giá trị nào?",
    options: [
      { content: "7", correct: true },
      { content: "Không còn giá trị" },
      { content: "4" },
      { content: "4 và 7" },
    ],
  },
  {
    seedId: "779081cf-862e-4531-bb61-1c5af0d14f97",
    domain: "Time series",
    difficulty: "hard", type: "single_choice",
    stem: "Với `t = pd.Timestamp('2024-02-29')`, ngày nhận được khi cộng `pd.offsets.MonthEnd(0)` rồi cộng thêm `pd.offsets.MonthEnd(1)` là ngày nào?",
    options: [
      { content: "30/04/2024" },
      { content: "29/03/2024" },
      { content: "31/03/2024", correct: true },
      { content: "29/02/2024" },
    ],
  },
];
