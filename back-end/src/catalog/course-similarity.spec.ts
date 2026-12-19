// back-end/src/catalog/course-similarity.spec.ts
import { aggregate, computeSimilarity, interleave, perSource, type SimOpts, type SimRow, strongRows } from './course-similarity.js';

// u1 {A,B,C}, u2 {A,B}, u3 {A,C}, u4 {B,D} → c_A=3, c_B=3, c_C=2, c_D=1; c_AB=2, c_AC=2, c_BC=1, c_BD=1.
const E = [
  ['u1', 'A'], ['u1', 'B'], ['u1', 'C'],
  ['u2', 'A'], ['u2', 'B'],
  ['u3', 'A'], ['u3', 'C'],
  ['u4', 'B'], ['u4', 'D'],
].map(([userId, courseId]) => ({ userId, courseId }));
const opts = (o: Partial<SimOpts> = {}): SimOpts => ({ measure: 'cosine', tau: 1, lambda: 0, topK: Infinity, ...o });
const score = (rows: SimRow[], i: string, j: string) => rows.find((r) => r.courseId === i && r.similarId === j)?.score;
const neighbors = (rows: SimRow[], i: string) => rows.filter((r) => r.courseId === i).map((r) => r.similarId);

describe('computeSimilarity', () => {
  it('4 độ đo trên cặp A–B', () => {
    expect(score(computeSimilarity(E, opts({ measure: 'cooccurrence' })), 'A', 'B')).toBe(2);
    expect(score(computeSimilarity(E, opts({ measure: 'jaccard' })), 'A', 'B')).toBeCloseTo(2 / (3 + 3 - 2));
    expect(score(computeSimilarity(E, opts({ measure: 'cosine' })), 'A', 'B')).toBeCloseTo(2 / 3);
    expect(score(computeSimilarity(E, opts({ measure: 'lift' })), 'A', 'B')).toBeCloseTo(2 / 9);
  });

  it('có cả hai chiều, khoá không học chung thì không có dòng', () => {
    const rows = computeSimilarity(E, opts());
    expect(score(rows, 'B', 'A')).toBeCloseTo(score(rows, 'A', 'B')!);
    expect(score(rows, 'A', 'D')).toBeUndefined();
  });

  it('τ bỏ cặp đồng xuất hiện ít hơn ngưỡng', () => {
    const rows = computeSimilarity(E, opts({ tau: 2 }));
    expect(neighbors(rows, 'B')).toEqual(['A']); // B–C và B–D chỉ 1 người
  });

  it('λ co điểm theo c_ij / (c_ij + λ)', () => {
    expect(score(computeSimilarity(E, opts({ lambda: 2 })), 'A', 'B')).toBeCloseTo((2 / 3) * (2 / 4));
  });

  it('sắp theo điểm giảm dần, cắt topK', () => {
    // cosine A–C = 2/√6 ≈ 0.816 > A–B = 2/3
    expect(neighbors(computeSimilarity(E, opts()), 'A')).toEqual(['C', 'B']);
    expect(neighbors(computeSimilarity(E, opts({ topK: 1 })), 'A')).toEqual(['C']);
  });

  it('hoà điểm thì id nhỏ trước', () => {
    expect(neighbors(computeSimilarity(E, opts({ measure: 'cooccurrence' })), 'A')).toEqual(['B', 'C']);
  });

  it('ghi danh trùng không đếm hai lần', () => {
    const dup = [...E, { userId: 'u1', courseId: 'A' }];
    expect(computeSimilarity(dup, opts())).toEqual(computeSimilarity(E, opts()));
  });
});

describe('aggregate', () => {
  const rows: SimRow[] = [
    { courseId: 'A', similarId: 'C', score: 0.5 },
    { courseId: 'B', similarId: 'C', score: 0.4 },
    { courseId: 'A', similarId: 'D', score: 0.6 },
    { courseId: 'B', similarId: 'A', score: 0.9 },
    { courseId: 'Z', similarId: 'E', score: 5 }, // không phải nguồn
  ];

  it('cộng điểm từ nhiều nguồn, from = nguồn góp nhiều nhất, loại nguồn + exclude', () => {
    expect(aggregate(rows, ['A', 'B'], ['D'], 8)).toEqual([{ courseId: 'C', from: 'A' }]);
  });

  it('sắp theo tổng điểm, hoà thì id nhỏ trước, cắt limit', () => {
    const tie: SimRow[] = [
      { courseId: 'A', similarId: 'Y', score: 1 },
      { courseId: 'A', similarId: 'X', score: 1 },
      { courseId: 'A', similarId: 'W', score: 0.5 },
    ];
    expect(aggregate(tie, ['A'], [], 2).map((r) => r.courseId)).toEqual(['X', 'Y']);
  });

  it('không nguồn → rỗng', () => {
    expect(aggregate(rows, [], [], 8)).toEqual([]);
  });
});

describe('interleave', () => {
  const l = (...ids: string[]) => ids.map((courseId) => ({ courseId }));
  it('lấy xen kẽ, bỏ trùng, danh sách dài bù chỗ danh sách ngắn, cắt limit', () => {
    expect(interleave([l('a', 'b', 'c'), l('b', 'd')], 8).map((x) => x.courseId)).toEqual(['a', 'b', 'd', 'c']);
    expect(interleave([l('a', 'b', 'c'), l('d')], 3).map((x) => x.courseId)).toEqual(['a', 'd', 'b']);
    expect(interleave([], 4)).toEqual([]);
  });
});

describe('strongRows', () => {
  it('bỏ dòng dưới nửa điểm của khoá đứng đầu, tính riêng từng khoá nguồn', () => {
    const r = (courseId: string, similarId: string, score: number): SimRow => ({ courseId, similarId, score });
    const rows = [r('A', 'x', 0.8), r('A', 'y', 0.4), r('A', 'z', 0.39), r('B', 'z', 0.1), r('B', 'x', 0.04)];
    expect(strongRows(rows).map((x) => x.courseId + x.similarId)).toEqual(['Ax', 'Ay', 'Bz']);
  });
});

describe('perSource', () => {
  it('chia đều giữa các nguồn, mỗi gợi ý kèm đúng nguồn của nó; loại nguồn và khoá đã có', () => {
    const rows: SimRow[] = [
      { courseId: 'A', similarId: 'X', score: 0.2 },
      { courseId: 'A', similarId: 'Y', score: 0.9 },
      { courseId: 'A', similarId: 'B', score: 1 },
      { courseId: 'B', similarId: 'Z', score: 0.1 },
      { courseId: 'B', similarId: 'O', score: 0.8 },
    ];
    expect(perSource(rows, ['A', 'B'], ['O'], 4)).toEqual([
      { courseId: 'Y', from: 'A' },
      { courseId: 'Z', from: 'B' },
      { courseId: 'X', from: 'A' },
    ]);
  });
});
