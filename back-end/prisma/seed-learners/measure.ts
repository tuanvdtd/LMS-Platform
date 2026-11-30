// back-end/prisma/seed-learners/measure.ts
// Đo trên ghi danh thật: gợi ý "khoá hay được học cùng" có bám theo chủ đề / tiên quyết không, và có đoán đúng khoá kế tiếp hơn ngẫu nhiên không.
import { aggregate, computeSimilarity, SIM_DEFAULTS } from '../../src/catalog/course-similarity.ts';
import { ancestors } from '../../src/recommendations/recommend-rules.ts';
import { splitLastOut } from '../cf-eval/simulate.ts';
import { mulberry32, shuffle } from '../seed-demo/rng.ts';

type Prereqs = ReadonlyMap<string, readonly string[]>;
export type NoiseInput = {
  enrollments: readonly { userId: string; courseId: string; at: number }[];
  courseTopics: ReadonlyMap<string, readonly string[]>;
  prereqs: Prereqs;
};

// Hai khoá liên quan khi chung topic hoặc topic khoá này là tiên quyết (trực tiếp hay gián tiếp) của khoá kia.
export function related(a: readonly string[], b: readonly string[], prereqs: Prereqs) {
  const up = (ts: readonly string[]) => new Set(ts.flatMap((t) => [t, ...ancestors(t, prereqs)]));
  const ua = up(a);
  const ub = up(b);
  return a.some((t) => ub.has(t)) || b.some((t) => ua.has(t));
}

export function measureNoise({ enrollments, courseTopics, prereqs }: NoiseInput) {
  const ids = [...courseTopics.keys()].sort();
  const rel = (x: string, y: string) => related(courseTopics.get(x) ?? [], courseTopics.get(y) ?? [], prereqs);

  let pairs = 0;
  let relPairs = 0;
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) {
      pairs++;
      if (rel(ids[i], ids[j])) relPairs++;
    }

  const bySource = new Map<string, { similarId: string; score: number }[]>();
  for (const r of computeSimilarity(enrollments, SIM_DEFAULTS)) bySource.set(r.courseId, [...(bySource.get(r.courseId) ?? []), r]);
  let top = 0;
  let topRel = 0;
  for (const [id, list] of bySource)
    for (const r of [...list].sort((x, y) => y.score - x.score || (x.similarId < y.similarId ? -1 : 1)).slice(0, 3)) {
      top++;
      if (rel(id, r.similarId)) topRel++;
    }

  const { train, test } = splitLastOut(enrollments);
  const rows = computeSimilarity(train, SIM_DEFAULTS);
  const owned = new Map<string, string[]>();
  const pop = new Map<string, number>();
  for (const e of train) {
    owned.set(e.userId, [...(owned.get(e.userId) ?? []), e.courseId]);
    pop.set(e.courseId, (pop.get(e.courseId) ?? 0) + 1);
  }
  const byPop = [...ids].sort((x, y) => (pop.get(y) ?? 0) - (pop.get(x) ?? 0) || (x < y ? -1 : 1));
  const rng = mulberry32(1);
  let cf = 0;
  let random = 0;
  let popular = 0;
  for (const [userId, target] of test) {
    const have = new Set(owned.get(userId));
    if (aggregate(rows, [...have], [], 8).some((r) => r.courseId === target)) cf++;
    if (shuffle(rng, ids).filter((id) => !have.has(id)).slice(0, 8).includes(target)) random++;
    if (byPop.filter((id) => !have.has(id)).slice(0, 8).includes(target)) popular++;
  }
  const n = test.size || 1;
  return {
    courses: ids.length,
    enrollments: enrollments.length,
    learners: new Set(enrollments.map((e) => e.userId)).size,
    evaluated: test.size,
    randomPairRelated: pairs ? relPairs / pairs : 0,
    top3Related: top ? topRel / top : 0,
    hr8: { cf: cf / n, random: random / n, popular: popular / n },
  };
}
