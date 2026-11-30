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

// Cộng điểm các khoá nguồn (khoá đang xem / trong giỏ / đã học) → khoá gợi ý, kèm nguồn góp điểm lớn nhất làm lý do.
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
