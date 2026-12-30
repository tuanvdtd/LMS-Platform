import { mulberry32 } from '../seed-demo/rng.ts';
import { type Catalog, evaluate, followInvites, type Learner, makeLearners, type Measured, runEval } from './simulate.ts';

const T = (id: string) => ({ id, slug: id, name: id });
const bank = (t: string) =>
  Array.from({ length: 40 }, (_, i) => ({ id: `${t}-q${i}`, domainId: `${t}:${i % 4}`, rating: [1050, 1200, 1350][i % 3], answerCount: 0, correctCount: 0 }));
const IDS = ['a', 'b', 'c'];
// a → b → c (học trước → học sau); mỗi topic 4 phần, 3 khoá: khoá i dạy phần i.
const catalog: Catalog = {
  topics: new Map(IDS.map((id) => [id, T(id)])),
  prereqs: new Map([['b', ['a']], ['c', ['b']]]),
  courses: IDS.flatMap((t) =>
    [1, 2, 3].map((i) => ({ id: `${t}${i}`, level: 'all_levels' as const, ratingAvg: 5 - i, paid: false, topics: [{ topicId: t, isPrimary: true }], domainIds: [`${t}:${i}`] })),
  ),
  occupations: [{ value: 'frontend_developer', topicIds: IDS }],
  questions: new Map(IDS.map((t) => [t, bank(t)])),
};
const WEAK = 1000;
const STRONG = 1600;

describe('makeLearners', () => {
  const learners = makeLearners(catalog, 200, mulberry32(7));
  it('năng lực topic sau không vượt topic tiên quyết quá 100', () => {
    for (const l of learners) {
      expect(l.ability.get('b')!).toBeLessThanOrEqual(l.ability.get('a')! + 100);
      expect(l.ability.get('c')!).toBeLessThanOrEqual(Math.min(l.ability.get('a')!, l.ability.get('b')!) + 100);
      for (const v of l.ability.values()) expect(v).toBeGreaterThanOrEqual(900);
    }
  });
  it('mỗi topic có một phần yếu thuộc đúng topic đó', () => {
    for (const l of learners) for (const t of IDS) expect(l.weakDomain.get(t)).toMatch(new RegExp(`^${t}:[0-3]$`));
  });
  it('mỗi người đo 2–3 topic khác nhau, có 2 mục tiêu khác nhau', () => {
    for (const l of learners) {
      expect(new Set(l.measured).size).toBe(l.measured.length);
      expect(l.measured.length).toBeGreaterThanOrEqual(2);
      expect(new Set(l.targets).size).toBe(2);
    }
  });
});

describe('followInvites', () => {
  const learner = (id: string, r: number): Learner => ({
    id,
    ability: new Map(IDS.map((t) => [t, r])),
    weakDomain: new Map(IDS.map((t) => [t, `${t}:0`])),
    occupation: catalog.occupations[0],
    targets: ['a', 'b'],
    measured: ['c'],
  });
  // Người vững lấy năng lực rất cao: chỉ một lượt đo thì điểm Elo còn nhiễu, người vững vừa phải có thể bị đo ra hụt.
  it('topic đo ra hụt → đo tiếp ngược lên các topic tiên quyết; topic vững thì dừng', () => {
    const out = followInvites(catalog, [learner('weak', WEAK), learner('strong', 2400)], 1).learners;
    expect(out[0].measured).toEqual(['c', 'b', 'a']);
    expect(out[1].measured).toEqual(['c']);
  });
});

describe('evaluate', () => {
  const learner = (a: number, b: number, c: number, measured: string[]): Learner => ({
    id: 'l', ability: new Map([['a', a], ['b', b], ['c', c]]), weakDomain: new Map([['a', 'a:2'], ['b', 'b:2'], ['c', 'c:0']]),
    occupation: catalog.occupations[0], targets: ['a', 'c'], measured,
  });
  const D = (id: string) => ({ id, name: id });
  const measured = (skills: [string, number][], weak: [string, string][] = []): Map<string, Measured> =>
    new Map([['l', { skills: new Map(skills), weakDomains: new Map(weak.map(([t, d]) => [t, [D(d)]])) }]]);

  it('topic: đúng khi yếu thật; học được ngay khi mọi nền yếu thật đã đứng trước', () => {
    const l = learner(WEAK, WEAK, STRONG, ['a', 'b', 'c']);
    const m = measured([['a', 1200], ['b', 1100], ['c', 1000]]);
    // Có đồ thị: a, b, c. Topic c đo ra yếu nhưng thật ra vững.
    expect(evaluate(catalog, [l], m)).toMatchObject({ topic: 2 / 3, ready: 2 / 3 });
    // Không có đồ thị: c, b, a. Chỉ a không vướng nền.
    expect(evaluate(catalog, [l], m, { prereqs: new Map() })).toMatchObject({ topic: 2 / 3, ready: 1 / 3 });
  });

  it('khoá: xét khoá đầu tiên của topic có dạy phần yếu thật không', () => {
    const l = learner(WEAK, STRONG, STRONG, ['a']);
    const m = measured([['a', 1100]], [['a', 'a:2']]);
    expect(evaluate(catalog, [l], m).course).toBe(1);
    expect(evaluate(catalog, [l], m, { domains: false }).course).toBe(0); // khoá nhiều sao nhất dạy phần khác
    expect(evaluate(catalog, [l], measured([['a', 1100]], [['a', 'a:3']])).course).toBe(0);
  });

  it('khoá: bỏ qua topic mà không khoá nào dạy phần yếu thật', () => {
    const l = learner(STRONG, STRONG, WEAK, ['c']);
    expect(evaluate(catalog, [l], measured([['c', 1100]])).course).toBeNull();
  });

  it('học tiếp: đúng khi mọi topic nền thật sự đủ vững', () => {
    const m = measured([['a', 1450]]);
    expect(evaluate(catalog, [learner(STRONG, WEAK, WEAK, ['a'])], m).next).toBe(1);
    expect(evaluate(catalog, [learner(WEAK, WEAK, WEAK, ['a'])], m).next).toBe(0);
    expect(evaluate(catalog, [learner(WEAK, WEAK, WEAK, ['a'])], measured([['a', 1100]])).next).toBeNull();
  });
});

describe('runEval', () => {
  it('cùng seed cùng kết quả', () => {
    expect(runEval(catalog, 100)).toEqual(runEval(catalog, 100));
  });
  it('đồ thị tiên quyết và domain đều giúp gợi ý đúng hơn', () => {
    const r = runEval(catalog, 200);
    expect(r.gap.graph.ready!).toBeGreaterThan(r.gap.noGraph.ready!);
    expect(r.byAttempts.map((x) => x.attempts)).toEqual([1, 2, 3]);
    for (const x of r.byAttempts) expect(x.domains!).toBeGreaterThan(x.noDomains!);
  });
});
