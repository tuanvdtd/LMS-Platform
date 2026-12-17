import type { SkillSeedQuestion } from '../types.ts';

// 12 easy · 15 medium · 13 hard; 9 câu multiple_choice; 6–7 câu/domain.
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
];
