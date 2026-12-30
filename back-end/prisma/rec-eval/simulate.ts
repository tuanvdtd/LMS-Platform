// Đo độ đúng của gợi ý trên học viên giả lập có điểm yếu biết trước, mỗi nhóm gợi ý một thước đo vì mỗi nhóm có mục đích riêng. Thuần: không DB, rng có seed.
// Chạy bằng node --experimental-strip-types nên chỉ import file .ts không phụ thuộc Nest.
import type { Occupation } from '@prisma/client';
import { ancestors, type CandidateCourse, type DomainRef, READY_RATING, recommend, type TopicRef } from '../../src/recommendations/recommend-rules.ts';
import { type DomainAnswer, weakDomains } from '../../src/skills/skill-elo.ts';
import { int, mulberry32, pick, type Rng, shuffle } from '../seed-demo/rng.ts';
import { planSkillHistory } from '../seed-demo/skills.ts';

export type Q = { id: string; domainId: string | null; rating: number; answerCount: number; correctCount: number };
export type Catalog = {
  topics: Map<string, TopicRef>;
  prereqs: Map<string, string[]>; // topicId → topic tiên quyết trực tiếp
  courses: CandidateCourse[];
  occupations: { value: Occupation; topicIds: string[] }[]; // mỗi nghề ≥ 2 topic
  questions: Map<string, Q[]>; // chỉ topic đo được
};
export type Learner = {
  id: string;
  ability: Map<string, number>; // năng lực THẬT (thang Elo) ở mọi topic đo được; thuật toán gợi ý không được thấy
  weakDomain: Map<string, string>; // topicId → phần yếu THẬT của topic
  occupation: Catalog['occupations'][number];
  targets: string[];
  measured: string[]; // topic người này đã làm bài đánh giá, theo thứ tự làm
};
// Kết quả bài đánh giá của một học viên: topicId → điểm Elo, topicId → các phần bị báo yếu.
export type Measured = { skills: Map<string, number>; weakDomains: Map<string, DomainRef[]> };
type Results = ReadonlyMap<string, Measured>; // theo learnerId

export const SEED = 20261110;
export const LEARNERS = 500;
const DOMAIN_DROP = 300; // phần yếu thấp hơn các phần còn lại của topic chừng này Elo
const NOW = new Date('2026-11-10T00:00:00Z');
const ABILITY_MIN = 900;
// Khoảng 900–1940 đặt ngưỡng yếu (READY_RATING) gần giữa để topic gốc yếu/vững xấp xỉ 50/50,
// nếu lệch hẳn về yếu thì "luôn gợi ý topic nền" cũng trúng và phép đo không phân biệt được thuật toán.
const ABILITY_MAX = 1940;
// Topic sau bám theo topic tiên quyết yếu nhất: thường kém hơn một chút, không rơi tự do về đáy thang.
// Nếu sinh từ đáy thang thì càng sâu trong đồ thị càng chắc chắn yếu, quần thể toàn người yếu.
const CHILD_LAG = 300;
const CHILD_HEADROOM = 100; // topic sau giỏi hơn topic tiên quyết tối đa chừng này: ít ai giỏi React mà kém JavaScript

const domainsOf = (qs: readonly Q[]) => [...new Set(qs.flatMap((q) => q.domainId ?? []))];

export function makeLearners(catalog: Catalog, n: number, rng: Rng): Learner[] {
  // Topic ít tổ tiên hơn đứng trước → tổ tiên luôn có năng lực trước con cháu.
  const measurable = [...catalog.questions.keys()].sort(
    (a, b) => ancestors(a, catalog.prereqs).length - ancestors(b, catalog.prereqs).length || a.localeCompare(b),
  );
  return Array.from({ length: n }, (_, i) => {
    const ability = new Map<string, number>();
    for (const t of measurable) {
      const known = ancestors(t, catalog.prereqs).filter((a) => ability.has(a)).map((a) => ability.get(a)!);
      const hi = Math.min(ABILITY_MAX, ...known.map((a) => a + CHILD_HEADROOM));
      const lo = known.length ? Math.max(ABILITY_MIN, Math.min(...known) - CHILD_LAG) : ABILITY_MIN;
      ability.set(t, lo + rng() * (hi - lo));
    }
    const weakDomain = new Map(measurable.flatMap((t) => {
      const ds = domainsOf(catalog.questions.get(t)!);
      return ds.length ? [[t, pick(rng, ds)] as const] : [];
    }));
    const occupation = pick(rng, catalog.occupations);
    const targets = shuffle(rng, occupation.topicIds).slice(0, 2);
    const measured = shuffle(rng, measurable).slice(0, int(rng, Math.min(2, measurable.length), measurable.length));
    return { id: `L${i}`, ability, weakDomain, occupation, targets, measured };
  });
}

// Năng lực ở một phần của topic. Trung bình các phần đúng bằng năng lực của topic.
function abilityIn(learner: Learner, topicId: string, domainCount: number) {
  const mean = learner.ability.get(topicId)!;
  const weak = learner.weakDomain.get(topicId);
  if (!weak || domainCount < 2) return () => mean;
  return (domainId: string | null) => mean + DOMAIN_DROP / domainCount - (domainId === weak ? DOMAIN_DROP : 0);
}

// Cho học viên làm bài đánh giá qua đúng engine Elo. attempts bỏ trống = ngẫu nhiên 1–3 lượt mỗi topic.
export function measure(catalog: Catalog, learners: readonly Learner[], attempts: number | undefined, rng: Rng): Map<string, Measured> {
  const plan = planSkillHistory(
    {
      now: NOW,
      learners: learners.flatMap((l) =>
        l.measured.map((topicId) => ({
          userId: l.id, topicId, ability: l.ability.get(topicId)!, attempts,
          abilityIn: abilityIn(l, topicId, domainsOf(catalog.questions.get(topicId)!).length),
        })),
      ),
      questions: catalog.questions,
    },
    rng,
  );
  const out = new Map(learners.map((l) => [l.id, { skills: new Map(), weakDomains: new Map() } as Measured]));
  for (const s of plan.skills) out.get(s.userId)!.skills.set(s.topicId, Math.round(s.rating));
  // Tối đa 3 lượt mỗi topic nên gộp hết, đúng số lượt API thật dùng để tìm phần yếu.
  const attemptOf = new Map(plan.attempts.map((a) => [a.id, a]));
  const answers = new Map<string, { userId: string; topicId: string; list: DomainAnswer[] }>();
  for (const a of plan.answers) {
    const { userId, topicId } = attemptOf.get(a.attemptId)!;
    const key = `${userId}|${topicId}`;
    const entry = answers.get(key) ?? { userId, topicId, list: [] };
    entry.list.push({
      domainId: plan.questions.get(a.questionId)!.domainId, correct: a.isCorrect,
      userRating: a.userRatingBefore, questionRating: a.questionRatingBefore,
    });
    answers.set(key, entry);
  }
  for (const { userId, topicId, list } of answers.values()) {
    out.get(userId)!.weakDomains.set(topicId, weakDomains(list).map((d) => ({ id: d.domainId, name: d.domainId })));
  }
  return out;
}

// Topic tiên quyết gần nhất CÓ bài đánh giá (đi xuyên qua topic chưa có ngân hàng câu hỏi).
function nearestMeasurable(topicId: string, catalog: Catalog): string[] {
  const seen = new Set([topicId]);
  const stack = [...(catalog.prereqs.get(topicId) ?? [])];
  const out: string[] = [];
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    if (catalog.questions.has(id)) out.push(id);
    else stack.push(...(catalog.prereqs.get(id) ?? []));
  }
  return out;
}

// Học viên làm theo lời mời: topic đo ra hụt mà topic tiên quyết gần nhất chưa đo thì làm tiếp bài của topic đó,
// lặp tới khi gặp topic vững hoặc hết đồ thị. Mỗi vòng đo lại từ đầu với cùng seed để kết quả cuối là một lần đo nhất quán.
export function followInvites(catalog: Catalog, learners: readonly Learner[], seed: number): { learners: Learner[]; results: Results } {
  let cur = [...learners];
  for (;;) {
    const results = measure(catalog, cur, undefined, mulberry32(seed));
    let grew = false;
    const next = cur.map((l) => {
      const mine = results.get(l.id)!.skills;
      const add = new Set(
        l.measured
          .filter((t) => mine.get(t)! < READY_RATING)
          .flatMap((t) => nearestMeasurable(t, catalog))
          .filter((t) => !l.measured.includes(t)),
      );
      if (!add.size) return l;
      grew = true;
      return { ...l, measured: [...l.measured, ...add] };
    });
    if (!grew) return { learners: cur, results };
    cur = next;
  }
}

export type Scores = {
  topic: number | null; // topic hiện ở nhóm lỗ hổng: yếu thật
  ready: number | null; // … và mọi topic tiên quyết yếu thật của nó đã đứng trước
  course: number | null; // khoá đầu tiên của topic dạy đúng phần yếu thật, chỉ tính khi có khoá dạy và khoá không dạy để chọn
  next: number | null; // topic ở nhóm học tiếp: mọi topic tiên quyết đủ vững thật
};

// opt là thứ ĐƯA CHO thuật toán (prereqs rỗng = tắt đồ thị); đúng sai luôn xét bằng đồ thị và năng lực thật.
export function evaluate(
  catalog: Catalog, learners: readonly Learner[], results: Results, opt: { prereqs?: Map<string, string[]>; domains?: boolean } = {},
): Scores {
  const hits: Record<keyof Scores, boolean[]> = { topic: [], ready: [], course: [], next: [] };
  const byId = new Map(catalog.courses.map((c) => [c.id, c]));
  const testable = new Set(catalog.questions.keys());
  for (const l of learners) {
    const m = results.get(l.id);
    if (!m) continue;
    const weak = (t: string) => (l.ability.get(t) ?? Infinity) < READY_RATING;
    const weakBases = (t: string) => ancestors(t, catalog.prereqs).filter(weak);
    const picks = recommend({
      topics: catalog.topics,
      targets: l.targets,
      occupation: l.occupation,
      userLevel: null,
      courses: catalog.courses,
      skills: m.skills,
      testable,
      lastMeasured: new Map(l.measured.map((t, i) => [t, i])),
      weakDomains: opt.domains === false ? new Map() : m.weakDomains,
      prereqs: opt.prereqs ?? catalog.prereqs,
    }).flatMap((g) => g.picks);

    const seen = new Set<string>();
    for (const { courseId, reason } of picks) {
      if (reason.type !== 'gap' || seen.has(reason.topic.id)) continue;
      const t = reason.topic.id;
      hits.topic.push(weak(t));
      hits.ready.push(weak(t) && weakBases(t).every((b) => seen.has(b)));
      seen.add(t);
      const d = l.weakDomain.get(t);
      const teaches = (c: CandidateCourse) => !!d && c.domainIds.includes(d);
      const pool = catalog.courses.filter((c) => c.topics.some((x) => x.topicId === t && (x.isPrimary || teaches(c))));
      if (pool.some(teaches) && !pool.every(teaches)) hits.course.push(teaches(byId.get(courseId)!));
    }
    const next = new Set(picks.flatMap(({ reason }) => (reason.type === 'next' ? [reason.topic.id] : [])));
    for (const t of next) hits.next.push(weakBases(t).length === 0);
  }
  const share = (xs: boolean[]) => (xs.length ? xs.filter(Boolean).length / xs.length : null);
  return { topic: share(hits.topic), ready: share(hits.ready), course: share(hits.course), next: share(hits.next) };
}

export function runEval(catalog: Catalog, n = LEARNERS, seed = SEED) {
  // Một quần thể học viên dùng chung cho mọi dòng; mỗi lần đo khởi tạo lại rng để các dòng so được với nhau.
  const learners = makeLearners(catalog, n, mulberry32(seed));
  const mixed = measure(catalog, learners, undefined, mulberry32(seed + 1));
  const invited = followInvites(catalog, learners, seed + 1);
  const avgMeasured = (ls: readonly Learner[]) => ls.reduce((s, l) => s + l.measured.length, 0) / ls.length;
  const abilities = learners.flatMap((l) => [...l.ability.values()]);
  const noGraph = new Map<string, string[]>();
  return {
    learners: n,
    weakShare: abilities.filter((a) => a < READY_RATING).length / abilities.length,
    avgMeasured: avgMeasured(learners),
    avgMeasuredInvited: avgMeasured(invited.learners),
    gap: {
      noGraph: evaluate(catalog, learners, mixed, { prereqs: noGraph }),
      graph: evaluate(catalog, learners, mixed),
      invited: evaluate(catalog, invited.learners, invited.results),
    },
    byAttempts: [1, 2, 3].map((attempts) => {
      const r = measure(catalog, learners, attempts, mulberry32(seed + 1));
      return { attempts, noDomains: evaluate(catalog, learners, r, { domains: false }).course, domains: evaluate(catalog, learners, r).course };
    }),
  };
}
