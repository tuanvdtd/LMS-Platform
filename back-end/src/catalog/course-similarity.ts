// back-end/src/catalog/course-similarity.ts
// Độ giống khoá–khoá theo "cùng học viên ghi danh" (item-item collaborative filtering).
// Không import runtime: script eval chạy file này trực tiếp bằng node --experimental-strip-types.

export type Measure = 'cooccurrence' | 'jaccard' | 'cosine' | 'lift';
// tau: số học viên chung tối thiểu để tính một cặp (lọc cặp do trùng hợp).
// lambda: hệ số co c_ij / (c_ij + lambda), hạ điểm cặp ít dữ liệu. topK: số hàng xóm giữ lại mỗi khoá.
export type SimOpts = { measure: Measure; tau: number; lambda: number; topK: number };
export type SimRow = { courseId: string; similarId: string; score: number };

// Chọn theo kết quả `pnpm eval:cf` (NDCG@5 cao nhất mà coverage không tụt mạnh).
export const SIM_DEFAULTS: SimOpts = { measure: 'cosine', tau: 2, lambda: 0, topK: 20 };

const byId = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function computeSimilarity(enrollments: readonly { userId: string; courseId: string }[], opts: SimOpts): SimRow[] {
  const byUser = new Map<string, Set<string>>();
  for (const e of enrollments) {
    const set = byUser.get(e.userId) ?? new Set<string>();
    set.add(e.courseId);
    byUser.set(e.userId, set);
  }
  const count = new Map<string, number>(); // c_i
  const co = new Map<string, Map<string, number>>(); // c_ij, lưu cả hai chiều
  const bump = (i: string, j: string) => {
    const m = co.get(i) ?? new Map<string, number>();
    m.set(j, (m.get(j) ?? 0) + 1);
    co.set(i, m);
  };
  // ponytail: đếm cặp trong bộ nhớ, O(Σ số khoá mỗi người²); vài nghìn học viên vẫn dưới 1 giây.
  // Danh mục/học viên lớn hẳn thì chuyển sang self-join enrollments bằng SQL.
  for (const courses of byUser.values()) {
    const list = [...courses];
    for (const c of list) count.set(c, (count.get(c) ?? 0) + 1);
    for (let a = 0; a < list.length; a++)
      for (let b = a + 1; b < list.length; b++) {
        bump(list[a], list[b]);
        bump(list[b], list[a]);
      }
  }

  const out: SimRow[] = [];
  for (const [i, m] of co) {
    const ci = count.get(i)!;
    const rows: SimRow[] = [];
    for (const [j, cij] of m) {
      if (cij < opts.tau) continue;
      const cj = count.get(j)!;
      const base =
        opts.measure === 'cooccurrence' ? cij
        : opts.measure === 'jaccard' ? cij / (ci + cj - cij)
        : opts.measure === 'cosine' ? cij / Math.sqrt(ci * cj)
        : cij / (ci * cj);
      rows.push({ courseId: i, similarId: j, score: base * (cij / (cij + opts.lambda)) });
    }
    rows.sort((a, b) => b.score - a.score || byId(a.similarId, b.similarId));
    out.push(...rows.slice(0, opts.topK));
  }
  return out;
}

// Điểm tối thiểu so với khoá đứng đầu của cùng khoá nguồn. Thang điểm mỗi khoá mỗi khác nên so tương đối.
// Đo trên 23 khoá có phí (12/2026): hạng 1–2 liên quan ~85%, từ hạng 3 chỉ còn dưới 45%; cắt ở 0,5 giữ trung bình
// 3,7 khoá (70% liên quan) và khoá nào cũng còn ít nhất 2. Cắt TRƯỚC khi loại khoá học viên đã có,
// nếu không người đã học các khoá sát nhất sẽ nhận khoá ở cuối danh sách.
export const MIN_SHARE = 0.5;

export function strongRows(rows: readonly SimRow[]): SimRow[] {
  const best = new Map<string, number>();
  for (const r of rows) best.set(r.courseId, Math.max(best.get(r.courseId) ?? 0, r.score));
  return rows.filter((r) => r.score >= MIN_SHARE * best.get(r.courseId)!);
}

// Trộn nhiều danh sách theo lượt (phần tử đầu của mỗi danh sách trước), bỏ khoá trùng.
export function interleave<T extends { courseId: string }>(lists: readonly (readonly T[])[], limit: number): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (let i = 0; out.length < limit && lists.some((l) => i < l.length); i++)
    for (const l of lists) {
      if (i >= l.length || out.length === limit || seen.has(l[i].courseId)) continue;
      seen.add(l[i].courseId);
      out.push(l[i]);
    }
  return out;
}

// Khoá hay học cùng TỪNG khoá nguồn, chia đều giữa các nguồn. Khác aggregate: không cộng điểm giữa các nguồn,
// nên mỗi gợi ý đi với đúng một khoá gốc, không nghiêng về khoá "hợp với mọi thứ".
export function perSource(rows: readonly SimRow[], sourceIds: readonly string[], excludeIds: Iterable<string>, limit: number) {
  const skip = new Set([...sourceIds, ...excludeIds]);
  return interleave(
    sourceIds.map((from) =>
      rows
        .filter((r) => r.courseId === from && !skip.has(r.similarId))
        .sort((a, b) => b.score - a.score || byId(a.similarId, b.similarId))
        .map((r) => ({ courseId: r.similarId, from })),
    ),
    limit,
  );
}

// Cộng điểm các khoá nguồn → khoá gợi ý, kèm nguồn góp điểm lớn nhất làm lý do.
// ponytail: chỉ cộng trên top-K đã lưu của mỗi nguồn, không phải ma trận đầy đủ; danh mục vài chục khoá thì gần như không khác.
export function aggregate(
  rows: readonly SimRow[],
  sourceIds: readonly string[],
  excludeIds: Iterable<string>,
  limit: number,
): { courseId: string; from: string }[] {
  const sources = new Set(sourceIds);
  const skip = new Set([...sources, ...excludeIds]);
  const acc = new Map<string, { score: number; from: string; best: number }>();
  for (const r of rows) {
    if (!sources.has(r.courseId) || skip.has(r.similarId)) continue;
    const a = acc.get(r.similarId);
    if (!a) {
      acc.set(r.similarId, { score: r.score, from: r.courseId, best: r.score });
      continue;
    }
    a.score += r.score;
    if (r.score > a.best || (r.score === a.best && r.courseId < a.from)) {
      a.best = r.score;
      a.from = r.courseId;
    }
  }
  return [...acc]
    .sort(([ia, a], [ib, b]) => b.score - a.score || byId(ia, ib))
    .slice(0, limit)
    .map(([courseId, a]) => ({ courseId, from: a.from }));
}
