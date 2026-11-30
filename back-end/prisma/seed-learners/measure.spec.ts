// back-end/prisma/seed-learners/measure.spec.ts
import { measureNoise, related } from './measure.ts';

const prereqs = new Map([['b', ['a']], ['c', ['b']]]);
const courseTopics = new Map([['a1', ['a']], ['b1', ['b']], ['c1', ['c']], ['z1', ['z']]]);

describe('related', () => {
  it('chung topic hoặc tiên quyết (cả tổ tiên) theo hai chiều', () => {
    expect(related(['a'], ['a'], prereqs)).toBe(true);
    expect(related(['a'], ['c'], prereqs)).toBe(true);
    expect(related(['c'], ['a'], prereqs)).toBe(true);
    expect(related(['a'], ['z'], prereqs)).toBe(false);
  });
});

describe('measureNoise', () => {
  // P: a1 → b1 → c1, Q: a1 → c1 → b1 (đúng lộ trình, 4 người mỗi nhóm); N: z1 → c1 (nhiễu, 2 người).
  const seq = (prefix: string, n: number, ids: string[]) =>
    Array.from({ length: n }, (_, u) => ids.map((courseId, at) => ({ userId: `${prefix}${u}`, courseId, at }))).flat();
  const enrollments = [...seq('p', 4, ['a1', 'b1', 'c1']), ...seq('q', 4, ['a1', 'c1', 'b1']), ...seq('n', 2, ['z1', 'c1'])];
  const m = measureNoise({ enrollments, courseTopics, prereqs });

  it('đếm cặp ngẫu nhiên liên quan trên mọi cặp khoá', () => {
    // 6 cặp; liên quan: a1-b1, a1-c1, b1-c1
    expect(m.randomPairRelated).toBeCloseTo(3 / 6);
  });
  it('top-3 chỉ gồm cặp có ≥ 2 học viên chung', () => {
    // a1:[b1,c1] b1:[a1,c1] c1:[a1,b1,z1] z1:[c1] → 6 liên quan / 8
    expect(m.top3Related).toBeCloseTo(6 / 8);
  });
  it('HR@8: nhóm theo lộ trình đoán đúng khoá cuối, nhóm nhiễu không', () => {
    // train của P có a1-b1, của Q có a1-c1 → P được gợi ý c1, Q được gợi ý b1; N chỉ còn z1 trong train → không gợi ý.
    expect(m.evaluated).toBe(10);
    expect(m.hr8.cf).toBeCloseTo(8 / 10);
  });
});
