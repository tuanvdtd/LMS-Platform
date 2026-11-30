// back-end/prisma/cf-eval/simulate.ts
// Đo gợi ý "khoá hay được học cùng" trên học viên giả lập đi theo lộ trình topic có nhiễu. Thuần: không DB, rng có seed.
// Chạy bằng node --experimental-strip-types nên chỉ import file .ts không phụ thuộc Nest.
// Dùng lại được cho việc seed học viên vào DB: makeEnrollments chỉ sinh dữ liệu, không ghi.
import { aggregate, computeSimilarity, type Measure, type SimOpts } from '../../src/catalog/course-similarity.ts';
import { ancestors } from '../../src/recommendations/recommend-rules.ts';
import { chance, int, mulberry32, type Rng, shuffle, weighted } from '../seed-demo/rng.ts';

export type CfCatalog = {
  courses: { id: string; topicId: string }[]; // topic chính của khoá
  prereqs: Map<string, string[]>; // topicId → topic tiên quyết trực tiếp
  occupations: string[][]; // topicIds mỗi nghề, theo position
};
export type Enrollment = { userId: string; courseId: string; at: number; occ: number }; // at: ngày thứ mấy; occ: chỉ số nghề trong catalog.occupations

export const SEED = 20261130;
export const LEARNERS = 1000;
export const KS = [3, 5, 8] as const;
export const LIMIT = 8;
const RANDOM_SHARE = 0.18; // ghi danh ngoài lộ trình
const HEAVY_SHARE = 0.05; // học viên học rất nhiều
const ZIPF_S = 1.1; // độ lệch phổ biến giữa các khoá

// Thứ tự học: topic tiên quyết trước. Gồm cả tổ tiên của các topic nghề cần.
function learningPath(topicIds: readonly string[], prereqs: CfCatalog['prereqs']): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const visit = (t: string) => {
    if (seen.has(t)) return;
    seen.add(t);
    for (const p of prereqs.get(t) ?? []) visit(p);
    out.push(t);
  };
  for (const t of topicIds) visit(t);
  return out;
}

const zipf = <T>(xs: readonly T[]) => xs.map((x, i) => [x, 1 / (i + 1) ** ZIPF_S] as const);

export function makeEnrollments(catalog: CfCatalog, n: number, rng: Rng): Enrollment[] {
  const byTopic = new Map<string, string[]>();
  for (const c of catalog.courses) byTopic.set(c.topicId, [...(byTopic.get(c.topicId) ?? []), c.id]);
  // Độ phổ biến cố định cho cả quần thể: thứ hạng trong topic + thứ hạng toàn danh mục cho ghi danh ngẫu nhiên.
  const topicWeights = new Map([...byTopic].map(([t, ids]) => [t, zipf(shuffle(rng, ids))]));
  const globalWeights = zipf(shuffle(rng, catalog.courses.map((c) => c.id)));
  const paths = catalog.occupations.map((topics) =>
    learningPath([...topics, ...topics.flatMap((t) => ancestors(t, catalog.prereqs))], catalog.prereqs).filter((t) => byTopic.has(t)),
  );

  const out: Enrollment[] = [];
  for (let u = 0; u < n; u++) {
    const userId = `L${u}`;
    // Một lần gọi rng() như pick() → dữ liệu sinh ra không đổi so với trước khi ghi lại nghề.
    const occ = Math.floor(rng() * paths.length);
    const path = paths[occ];
    // Phần lớn ít khoá, đuôi dài; một nhóm nhỏ học rất nhiều.
    const k = chance(rng, HEAVY_SHARE) ? int(rng, 7, 10) : Math.min(1 + Math.floor(-Math.log(1 - rng()) * 2), 6);
    let step = chance(rng, 0.6) ? 0 : int(rng, 0, Math.max(path.length - 1, 0));
    let at = int(rng, 0, 300);
    const taken = new Set<string>();
    for (let tries = 0; taken.size < k && tries < k * 4; tries++) {
      const onPath = step < path.length && !chance(rng, RANDOM_SHARE);
      const courseId = onPath ? weighted(rng, topicWeights.get(path[step++])!) : weighted(rng, globalWeights);
      if (taken.has(courseId)) continue;
      taken.add(courseId);
      out.push({ userId, courseId, at, occ });
      at += int(rng, 1, 30);
    }
  }
  return out;
}

// Mỗi học viên ≥ 2 khoá: khoá ghi danh cuối cùng là đáp án, phần còn lại để học. Học viên 1 khoá vẫn góp vào train.
export function splitLastOut<E extends { userId: string; courseId: string; at: number }>(enrollments: readonly E[]) {
  const byUser = new Map<string, E[]>();
  for (const e of enrollments) byUser.set(e.userId, [...(byUser.get(e.userId) ?? []), e]);
  const train: E[] = [];
  const test = new Map<string, string>();
  for (const [userId, list] of byUser) {
    if (list.length < 2) {
      train.push(...list);
      continue;
    }
    const last = list.reduce((a, b) => (b.at > a.at ? b : a));
    test.set(userId, last.courseId);
    train.push(...list.filter((e) => e !== last));
  }
  return { train, test };
}

// Một đáp án đúng mỗi học viên → IDCG = 1. Danh sách ngắn hơn K vẫn chia K: gợi ý thiếu cũng là gợi ý kém.
export function hitMetrics(list: readonly string[], target: string, k: number) {
  const i = list.slice(0, k).indexOf(target);
  return i < 0 ? { p: 0, r: 0, ndcg: 0 } : { p: 1 / k, r: 1, ndcg: 1 / Math.log2(i + 2) };
}

type K = (typeof KS)[number];
export type Metrics = {
  p: Record<K, number>;
  r: Record<K, number>;
  ndcg: Record<K, number>;
  coverage: number; // tỉ lệ khoá xuất hiện ít nhất một lần trong top-LIMIT
  novelty: number; // trung bình -log2(độ phổ biến) của khoá được gợi ý: cao = ít gợi ý khoá bán chạy
  served: number; // tỉ lệ học viên nhận được ít nhất một gợi ý
};
export type Result = { name: string; opts?: SimOpts; m: Metrics };

function score(lists: Map<string, string[]>, test: Map<string, string>, catalogSize: number, pop: Map<string, number>, users: number): Metrics {
  const zero = () => ({ 3: 0, 5: 0, 8: 0 }) as Record<K, number>;
  const m = { p: zero(), r: zero(), ndcg: zero() };
  const shown = new Set<string>();
  let noveltySum = 0;
  let noveltyN = 0;
  let served = 0;
  for (const [userId, target] of test) {
    const list = lists.get(userId) ?? [];
    if (list.length) served++;
    for (const k of KS) {
      const h = hitMetrics(list, target, k);
      m.p[k] += h.p;
      m.r[k] += h.r;
      m.ndcg[k] += h.ndcg;
    }
    for (const id of list) {
      shown.add(id);
      noveltySum += -Math.log2(((pop.get(id) ?? 0) + 1) / (users + 1));
      noveltyN++;
    }
  }
  for (const k of KS) {
    m.p[k] /= test.size;
    m.r[k] /= test.size;
    m.ndcg[k] /= test.size;
  }
  return { ...m, coverage: shown.size / catalogSize, novelty: noveltyN ? noveltySum / noveltyN : 0, served: served / test.size };
}

export const MEASURES: Measure[] = ['cooccurrence', 'jaccard', 'cosine', 'lift'];
export const TAUS = [1, 2, 3, 5];
export const LAMBDAS = [0, 5, 20];

export function runCfEval(catalog: CfCatalog, n = LEARNERS, seed = SEED) {
  const enrollments = makeEnrollments(catalog, n, mulberry32(seed));
  const { train, test } = splitLastOut(enrollments);
  const owned = new Map<string, string[]>();
  for (const e of train) owned.set(e.userId, [...(owned.get(e.userId) ?? []), e.courseId]);
  const pop = new Map<string, number>();
  for (const e of train) pop.set(e.courseId, (pop.get(e.courseId) ?? 0) + 1);
  const users = new Set(train.map((e) => e.userId)).size;
  const allIds = catalog.courses.map((c) => c.id);
  const run = (rec: (userId: string, have: Set<string>) => string[]) =>
    score(
      new Map([...test.keys()].map((u) => [u, rec(u, new Set(owned.get(u)))])),
      test, allIds.length, pop, users,
    );

  const results: Result[] = [];
  for (const measure of MEASURES)
    for (const tau of TAUS)
      for (const lambda of LAMBDAS) {
        // topK như lúc chạy thật để đo đúng thứ được lưu trong bảng.
        const opts: SimOpts = { measure, tau, lambda, topK: 20 };
        const rows = computeSimilarity(train, opts);
        results.push({
          name: `${measure} τ=${tau} λ=${lambda}`,
          opts,
          m: run((u, have) => aggregate(rows, [...have], [], LIMIT).map((r) => r.courseId)),
        });
      }
  const byPop = [...allIds].sort((a, b) => (pop.get(b) ?? 0) - (pop.get(a) ?? 0) || (a < b ? -1 : 1));
  results.push({ name: 'Phổ biến nhất', m: run((_, have) => byPop.filter((id) => !have.has(id)).slice(0, LIMIT)) });
  const rng = mulberry32(seed + 1);
  results.push({ name: 'Ngẫu nhiên', m: run((_, have) => shuffle(rng, allIds).filter((id) => !have.has(id)).slice(0, LIMIT)) });

  // Chọn NDCG@5 cao nhất trong các cấu hình không tụt coverage quá 20% so với cấu hình phủ rộng nhất.
  const cf = results.filter((r) => r.opts);
  const maxCoverage = Math.max(...cf.map((r) => r.m.coverage));
  const chosen = cf
    .filter((r) => r.m.coverage >= 0.8 * maxCoverage)
    .reduce((a, b) => (b.m.ndcg[5] > a.m.ndcg[5] ? b : a));
  return { learners: n, enrollments: enrollments.length, evaluated: test.size, train, results, chosen };
}
