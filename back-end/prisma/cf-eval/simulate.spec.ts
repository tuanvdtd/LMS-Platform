// back-end/prisma/cf-eval/simulate.spec.ts
import { mulberry32 } from '../seed-demo/rng.ts';
import { type CfCatalog, hitMetrics, makeEnrollments, runCfEval, splitLastOut } from './simulate.ts';

// Chuỗi a → b → c → d, mỗi topic 3 khoá; một nghề cần cả 4 topic.
const TOPICS = ['a', 'b', 'c', 'd'];
const catalog: CfCatalog = {
  courses: TOPICS.flatMap((t) => [1, 2, 3].map((i) => ({ id: `${t}${i}`, topicId: t }))),
  prereqs: new Map([['b', ['a']], ['c', ['b']], ['d', ['c']]]),
  occupations: [TOPICS],
};

describe('makeEnrollments', () => {
  it('cùng seed ra cùng dữ liệu, khác seed thì khác', () => {
    const a = makeEnrollments(catalog, 50, mulberry32(1));
    expect(makeEnrollments(catalog, 50, mulberry32(1))).toEqual(a);
    expect(makeEnrollments(catalog, 50, mulberry32(2))).not.toEqual(a);
  });

  it('mỗi học viên: không trùng khoá, thời điểm tăng dần', () => {
    const byUser = new Map<string, { courseId: string; at: number }[]>();
    for (const e of makeEnrollments(catalog, 200, mulberry32(3))) byUser.set(e.userId, [...(byUser.get(e.userId) ?? []), e]);
    for (const list of byUser.values()) {
      expect(new Set(list.map((e) => e.courseId)).size).toBe(list.length);
      for (let i = 1; i < list.length; i++) expect(list[i].at).toBeGreaterThan(list[i - 1].at);
    }
  });

  it('ghi chỉ số lộ trình của học viên, giống nhau trong cùng học viên', () => {
    const two: CfCatalog = { ...catalog, occupations: [['a', 'b'], ['c', 'd']] };
    const byUser = new Map<string, Set<number>>();
    for (const e of makeEnrollments(two, 100, mulberry32(4))) byUser.set(e.userId, (byUser.get(e.userId) ?? new Set()).add(e.occ));
    for (const s of byUser.values()) expect(s.size).toBe(1);
    expect(new Set([...byUser.values()].flatMap((s) => [...s]))).toEqual(new Set([0, 1]));
  });
});

describe('splitLastOut', () => {
  it('giữ khoá cuối cùng của học viên ≥ 2 khoá; học viên 1 khoá nằm hết ở train', () => {
    const { train, test } = splitLastOut([
      { userId: 'u1', courseId: 'x', at: 1 },
      { userId: 'u1', courseId: 'y', at: 5 },
      { userId: 'u1', courseId: 'z', at: 3 },
      { userId: 'u2', courseId: 'x', at: 2 },
    ]);
    expect(test).toEqual(new Map([['u1', 'y']]));
    expect(train.map((e) => `${e.userId}:${e.courseId}`).sort()).toEqual(['u1:x', 'u1:z', 'u2:x']);
  });
});

describe('hitMetrics', () => {
  it('một đáp án: P = 1/K, R = 1, NDCG = 1/log2(vị trí + 1)', () => {
    expect(hitMetrics(['p', 't', 'q'], 't', 3)).toEqual({ p: 1 / 3, r: 1, ndcg: 1 / Math.log2(3) });
    expect(hitMetrics(['p', 't', 'q'], 't', 1)).toEqual({ p: 0, r: 0, ndcg: 0 });
    expect(hitMetrics([], 't', 5)).toEqual({ p: 0, r: 0, ndcg: 0 });
  });
});

describe('runCfEval', () => {
  it('trên chuỗi tiên quyết, CF tốt hơn chọn ngẫu nhiên', () => {
    const r = runCfEval(catalog, 400, 7);
    const ndcg5 = (name: string) => r.results.find((x) => x.name === name)!.m.ndcg[5];
    expect(ndcg5(r.chosen.name)).toBeGreaterThan(ndcg5('Ngẫu nhiên'));
    expect(r.results).toHaveLength(48 + 2);
  });
});
