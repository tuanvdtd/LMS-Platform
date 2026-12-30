// back-end/src/recommendations/recommend-rules.spec.ts
import { type CandidateCourse, fieldPicks, needsFields, nextTopics, recommend, type RecommendInput, similarPaidFirst } from './recommend-rules.js';

const T = (id: string) => ({ id, slug: id, name: id.toUpperCase() });
const course = (id: string, topicId: string, extra: Partial<CandidateCourse> = {}): CandidateCourse => ({
  id,
  level: 'all_levels',
  ratingAvg: 4,
  paid: false,
  topics: [{ topicId, isPrimary: true }],
  domainIds: [],
  ...extra,
});
const base = (over: Partial<RecommendInput> = {}): RecommendInput => ({
  topics: new Map(['react', 'ts', 'docker'].map((id) => [id, T(id)])),
  targets: [],
  occupation: null,
  userLevel: null,
  courses: [],
  skills: new Map(),
  lastMeasured: new Map(),
  testable: new Set(),
  weakDomains: new Map(),
  prereqs: new Map(),
  ...over,
});
const ids = (groups: ReturnType<typeof recommend>, type: string) =>
  groups.find((g) => g.type === type)?.picks.map((p) => p.courseId) ?? [];

describe('recommend', () => {
  it('không mục tiêu, không nghề → không nhóm nào', () => {
    expect(recommend(base({ courses: [course('a', 'react')] }))).toEqual([]);
  });

  it('goal: theo thứ tự topic theo dõi; trong topic primary trước rồi rating', () => {
    const g = recommend(
      base({
        targets: ['docker', 'react'],
        courses: [
          course('r1', 'react', { ratingAvg: 5 }),
          course('d-sub', 'docker', { ratingAvg: 5, topics: [{ topicId: 'docker', isPrimary: false }] }),
          course('d-low', 'docker', { ratingAvg: 3 }),
          course('d-high', 'docker', { ratingAvg: 4.5 }),
        ],
      }),
    );
    expect(ids(g, 'goal')).toEqual(['d-high', 'd-low', 'd-sub', 'r1']);
    expect(g[0].picks[0].reason).toEqual({ type: 'goal', topic: T('docker') });
  });

  it('bằng sao thì khoá có phí trước ở mọi nhóm; hơn sao thì khoá miễn phí vẫn trước', () => {
    const courses = [
      course('free', 'react', { ratingAvg: 4.32 }),
      course('paid', 'react', { ratingAvg: 4.28, paid: true }),
      course('free-best', 'react', { ratingAvg: 4.6 }),
      course('paid-none', 'react', { ratingAvg: 0, paid: true }),
      course('free-none', 'react', { ratingAvg: 0 }),
    ];
    const order = ['free-best', 'paid', 'free', 'paid-none', 'free-none'];
    expect(ids(recommend(base({ targets: ['react'], courses })), 'goal')).toEqual(order);
    expect(ids(recommend(base({ occupation: { value: 'frontend_developer', topicIds: ['react'] }, courses })), 'occupation')).toEqual(order);
    expect(ids(recommend(base({ skills: new Map([['react', 20]]), courses })), 'gap')).toEqual(order);
  });

  it('similarPaidFirst: độ giống ngang nhau thì khoá có phí trước', () => {
    const n = (courseId: string, score: number, paid: boolean) => ({ courseId, score, paid });
    const sorted = similarPaidFirst([n('free', 0.874, false), n('paid', 0.871, true), n('paid-far', 0.84, true), n('free-far', 0.86, false)]);
    expect(sorted.map((x) => x.courseId)).toEqual(['paid', 'free', 'free-far', 'paid-far']);
  });

  it('khoá dạy 2 topic theo dõi nằm ở cả hai topic', () => {
    const both = course('both', 'react', { topics: [{ topicId: 'react', isPrimary: true }, { topicId: 'ts', isPrimary: true }] });
    const g = recommend(base({ targets: ['ts', 'react'], courses: [both] }));
    expect(g[0].picks).toEqual([
      { courseId: 'both', reason: { type: 'goal', topic: T('ts') } },
      { courseId: 'both', reason: { type: 'goal', topic: T('react') } },
    ]);
  });

  it('occupation: hợp level trước (lệch level xếp sau chứ không loại), nhiều topic khớp trước, đúng level trước all_levels, rồi rating', () => {
    const g = recommend(
      base({
        occupation: { value: 'frontend_developer', topicIds: ['react', 'ts'] },
        userLevel: 'beginner',
        courses: [
          course('adv', 'react', { level: 'advanced' }),
          course('all-hi', 'react', { ratingAvg: 5 }),
          course('beg', 'react', { level: 'beginner', ratingAvg: 3 }),
          course('no-level', 'react', { level: null }),
          course('two', 'react', { topics: [{ topicId: 'react', isPrimary: true }, { topicId: 'ts', isPrimary: false }] }),
        ],
      }),
    );
    expect(ids(g, 'occupation')).toEqual(['two', 'beg', 'all-hi', 'adv', 'no-level']);
    expect(g[0].picks[0].reason).toEqual({ type: 'occupation', occupation: 'frontend_developer', topics: [T('react'), T('ts')] });
  });

  it('occupation: user chưa chọn level → mọi level ngang nhau', () => {
    const g = recommend(
      base({ occupation: { value: 'frontend_developer', topicIds: ['react'] }, courses: [course('adv', 'react', { level: 'advanced' })] }),
    );
    expect(ids(g, 'occupation')).toEqual(['adv']);
  });

  it('khoá đã ở goal không lặp lại ở occupation', () => {
    const g = recommend(
      base({
        targets: ['react'],
        occupation: { value: 'frontend_developer', topicIds: ['react', 'ts'] },
        courses: [course('r', 'react'), course('t', 'ts')],
      }),
    );
    expect(ids(g, 'goal')).toEqual(['r']);
    expect(ids(g, 'occupation')).toEqual(['t']);
  });

  it('goal: tối đa 8 khoá mỗi topic, topic nhiều khoá không lấn topic sau', () => {
    const many = (topicId: string) => Array.from({ length: 10 }, (_, i) => course(`${topicId}${i}`, topicId));
    const g = recommend(base({ targets: ['docker', 'react'], courses: [...many('docker'), ...many('react')] }));
    const topics = g[0].picks.map((p) => p.reason.type === 'goal' && p.reason.topic.id);
    expect(topics).toEqual([...Array(8).fill('docker'), ...Array(8).fill('react')]);
  });

  it('goal: chỉ 5 topic theo dõi đầu tiên, topic không còn khoá không chiếm chỗ', () => {
    const targets = ['t1', 'het-khoa', 't2', 't3', 't4', 't5', 't6'];
    const g = recommend(
      base({
        topics: new Map(targets.map((id) => [id, T(id)])),
        targets,
        courses: ['t6', 't5', 't4', 't3', 't2', 't1'].map((id) => course(`c-${id}`, id)),
      }),
    );
    expect(ids(g, 'goal')).toEqual(['c-t1', 'c-t2', 'c-t3', 'c-t4', 'c-t5']);
  });

  it('occupation: tối đa 8 khoá', () => {
    const many = Array.from({ length: 10 }, (_, i) => course(`d${i}`, 'docker'));
    expect(ids(recommend(base({ occupation: { value: 'devops_engineer', topicIds: ['docker'] }, courses: many })), 'occupation')).toHaveLength(8);
  });

  describe('similar_content', () => {
    const C = (id: string) => ({ id, slug: id, title: id.toUpperCase() });
    const sim = (courseId: string) => ({ courseId, reason: { type: 'similar_content' as const, course: C('html') } });

    it('đứng trước goal; goal vẫn đủ khoá của topic dù khoá đã ở nhóm trước', () => {
      const g = recommend(
        base({
          targets: ['react'],
          courses: [course('r1', 'react'), course('r2', 'react')],
          contentPicks: [sim('r1'), sim('y1')],
        }),
      );
      expect(g.map((x) => x.type)).toEqual(['similar_content', 'goal']);
      expect(ids(g, 'similar_content')).toEqual(['r1', 'y1']);
      expect(ids(g, 'goal')).toEqual(['r1', 'r2']);
      expect(g[0].picks[0].reason).toEqual({ type: 'similar_content', course: C('html') });
    });

    it('tối đa GROUP_LIMIT khoá', () => {
      const many = Array.from({ length: 12 }, (_, i) => sim(`c${i}`));
      expect(ids(recommend(base({ contentPicks: many })), 'similar_content')).toHaveLength(8);
    });

    it('không có contentPicks → không có nhóm', () => {
      expect(recommend(base({ targets: ['react'], courses: [course('r1', 'react')] })).map((x) => x.type)).toEqual(['goal']);
    });
  });
});

describe('recommend — nhóm gap', () => {
  const topics = new Map(['html', 'js', 'ts', 'react', 'next', 'sql', 'a', 'b'].map((id) => [id, T(id)]));
  // html → js → react → next, js → ts (mũi tên: học trước → học sau)
  const prereqs = new Map([['js', ['html']], ['ts', ['js']], ['react', ['js']], ['next', ['react']]]);
  // Topic đứng đầu danh sách là topic làm gần nhất.
  const run = (measured: [string, number][], courses: CandidateCourse[], over: Partial<RecommendInput> = {}) =>
    recommend(
      base({
        topics, prereqs, courses,
        skills: new Map(measured),
        lastMeasured: new Map(measured.map(([id], i) => [id, -i])),
        ...over,
      }),
    );
  const reasons = (groups: ReturnType<typeof recommend>) =>
    groups.find((g) => g.type === 'gap')?.picks.map((p) => p.reason) ?? [];
  const one = (id: string, topicId: string) => course(id, topicId);
  const all = [one('h1', 'html'), one('j1', 'js'), one('t1', 'ts'), one('r1', 'react'), one('n1', 'next'), one('s1', 'sql')];

  it('chưa đo topic nào → không có nhóm gap', () => {
    expect(run([], all)).toEqual([]);
  });

  it('topic đã đo từ 1400 trở lên không phải topic hụt', () => {
    expect(ids(run([['react', 1400], ['js', 1600]], all), 'gap')).toEqual([]);
    expect(ids(run([['react', 1399], ['js', 1600]], all), 'gap')).toEqual(['r1']);
  });

  it('lý do nêu điểm và topic tiên quyết chưa đo', () => {
    expect(reasons(run([['react', 1250]], all))).toEqual([
      { type: 'gap', topic: T('react'), rating: 1250, domains: [], unlocks: [], unmeasuredPrereqs: [T('js')] },
    ]);
  });

  it('hơn 3 topic hụt → lấy 3 topic làm gần nhất, hiện điểm thấp trước', () => {
    const g = run([['a', 1300], ['b', 1100], ['sql', 1200], ['html', 900]], [...all, one('a1', 'a'), one('b1', 'b')]);
    expect(ids(g, 'gap')).toEqual(['b1', 's1', 'a1']);
  });

  it('topic nền hụt được lấy trước dù làm đã lâu, và đứng trước topic cần nó', () => {
    const g = run([['html', 1480], ['next', 1250], ['ts', 1150], ['react', 1200], ['js', 1350]], all);
    expect(ids(g, 'gap')).toEqual(['j1', 'r1', 'n1']);
    expect(reasons(g)).toMatchObject([{ unlocks: [T('react'), T('next')] }, { unlocks: [T('next')] }, { unlocks: [] }]);
  });

  it('tìm topic nền hụt xuyên qua topic chưa đo', () => {
    expect(ids(run([['next', 1100], ['html', 1200]], all), 'gap')).toEqual(['h1', 'n1']);
  });

  it('topic không còn khoá nhường chỗ cho topic hụt khác', () => {
    const g = run([['next', 1100], ['js', 1200], ['sql', 1300]], all.filter((c) => c.id !== 'j1'));
    expect(ids(g, 'gap')).toEqual(['n1', 's1']);
    expect(reasons(g)[0]).toMatchObject({ unlocks: [] });
  });

  it('dữ liệu cạnh tạo vòng → không lặp vô hạn, vẫn ra gợi ý', () => {
    const g = run([['a', 1200], ['b', 1100]], [one('a1', 'a'), one('b1', 'b')], { prereqs: new Map([['a', ['b']], ['b', ['a']]]) });
    expect(ids(g, 'gap').sort()).toEqual(['a1', 'b1']);
  });

  it('mỗi topic tối đa 8 khoá, topic nhiều khoá không lấn topic sau', () => {
    const many = (p: string, topicId: string) =>
      Array.from({ length: 10 }, (_, i) => course(`${p}${i}`, topicId, { ratingAvg: 5 - i * 0.1 }));
    const got = ids(run([['react', 1100], ['sql', 1200]], [...many('s', 'sql'), ...many('r', 'react')]), 'gap');
    expect(got.slice(0, 8)).toEqual(['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7']);
    expect(got.slice(8)).toEqual(['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7']);
  });

  it('trong một topic: hợp mức đo được → rating; bỏ khoá chỉ gắn topic đó làm phụ', () => {
    const courses = [
      course('sub', 'react', { ratingAvg: 5, topics: [{ topicId: 'react', isPrimary: false }] }),
      course('adv', 'react', { ratingAvg: 5, level: 'advanced' }),
      course('beg', 'react', { ratingAvg: 3, level: 'beginner' }),
      course('any', 'react', { ratingAvg: 4, level: 'all_levels' }),
      course('mid', 'react', { ratingAvg: 2, level: 'intermediate' }),
    ];
    expect(ids(run([['react', 1299]], courses), 'gap')).toEqual(['any', 'beg', 'adv', 'mid']);
    expect(ids(run([['react', 1300]], courses), 'gap')).toEqual(['any', 'mid', 'adv', 'beg']);
  });

  it('similar_content đứng sau gap; khoá đã ở gap không lặp lại', () => {
    const reason = { type: 'similar_content' as const, course: { id: 'h0', slug: 'h0', title: 'H0' } };
    const g = run([['react', 1200]], [one('r1', 'react'), one('s1', 'sql')], {
      targets: ['sql'],
      contentPicks: [{ courseId: 'r1', reason }, { courseId: 'x1', reason }],
    });
    expect(g.map((x) => x.type)).toEqual(['gap', 'similar_content', 'goal']);
    expect(ids(g, 'similar_content')).toEqual(['x1']);
  });

  it('nhóm gap đứng trước; goal vẫn giữ khoá đã ở gap', () => {
    const g = run([['react', 1200]], [one('r1', 'react'), one('s1', 'sql')], { targets: ['react', 'sql'] });
    expect(g.map((x) => x.type)).toEqual(['gap', 'goal']);
    expect(ids(g, 'gap')).toEqual(['r1']);
    expect(ids(g, 'goal')).toEqual(['r1', 's1']);
  });

  describe('phần đang yếu', () => {
    const D = (id: string) => ({ id, name: id });
    const weakDomains = new Map([['sql', [D('tx'), D('join')]]]);
    const teach = (id: string, domainIds: string[], extra: Partial<CandidateCourse> = {}) => course(id, 'sql', { domainIds, ...extra });

    it('dạy nhiều phần yếu hơn đứng trước, thắng cả hợp mức và sao; lý do chỉ nêu phần khoá đó dạy', () => {
      const g = run(
        [['sql', 1200]],
        [
          teach('khong-day', [], { level: 'beginner', ratingAvg: 5 }),
          teach('mot-phan', ['join', 'window'], { level: 'advanced', ratingAvg: 3 }),
          teach('hai-phan', ['tx', 'join'], { level: 'advanced', ratingAvg: 2 }),
        ],
        { weakDomains },
      );
      expect(ids(g, 'gap')).toEqual(['hai-phan', 'mot-phan', 'khong-day']);
      expect(reasons(g)).toMatchObject([{ domains: [D('tx'), D('join')] }, { domains: [D('join')] }, { domains: [] }]);
    });

    it('khoá topic phụ chỉ được lấy khi dạy phần yếu, và đứng trước khoá topic chính không dạy', () => {
      const phu = (id: string, domainIds: string[]) => teach(id, domainIds, { topics: [{ topicId: 'sql', isPrimary: false }] });
      const g = run([['sql', 1200]], [teach('chinh', ['window']), phu('phu', ['tx']), phu('phu-khong-day', ['window'])], { weakDomains });
      expect(ids(g, 'gap')).toEqual(['phu', 'chinh']);
    });

    it('khoá dạy một phần yếu lấy xen kẽ, phần yếu nhất trước; phần nhiều khoá không che phần còn lại', () => {
      const many = (p: string, domain: string, n: number, ratingAvg: number) =>
        Array.from({ length: n }, (_, i) => teach(`${p}${i}`, [domain], { ratingAvg: ratingAvg - i * 0.1 }));
      const g = run([['sql', 1200]], [...many('j', 'join', 9, 5), ...many('t', 'tx', 3, 3), teach('ca-hai', ['join', 'tx', 'window'], { ratingAvg: 1 })], { weakDomains });
      expect(ids(g, 'gap')).toEqual(['ca-hai', 't0', 'j0', 't1', 'j1', 't2', 'j2', 'j3']);
    });

    it('chưa khoá nào dạy phần yếu → lấy khoá chính của topic theo mức', () => {
      const g = run([['sql', 1200]], [teach('trung-cap', ['window'], { level: 'intermediate' }), teach('co-ban', [], { level: 'beginner' })], { weakDomains });
      expect(ids(g, 'gap')).toEqual(['co-ban', 'trung-cap']);
    });
  });
});

describe('học tiếp', () => {
  const topics = new Map(['js', 'react', 'vue', 'next'].map((id) => [id, T(id)]));
  const prereqs = new Map([['react', ['js']], ['vue', ['js']], ['next', ['react']]]);
  const next = (skills: Record<string, number>, goals: string[] = [], edges = prereqs, testable = ['js', 'html', 'react', 'vue', 'next']) =>
    nextTopics(new Map(Object.entries(skills)), edges, goals, new Set(testable)).map((n) => n.topicId);

  it('topic tiên quyết đã vững → mở topic kế tiếp chưa đo, không nhảy cóc', () => {
    expect(next({ js: 1400 })).toEqual(['react', 'vue']);
    expect(next({ js: 1399 })).toEqual([]);
    expect(next({ js: 1600, react: 1500 })).toEqual(['vue', 'next']);
  });

  it('còn topic tiên quyết hụt thì chưa mở', () => {
    expect(next({ js: 1200, react: 1600 })).toEqual([]);
  });

  it('còn topic tiên quyết trực tiếp chưa đo thì chưa mở; topic không có bài đánh giá thì không chặn', () => {
    const edges = new Map([['react', ['js', 'html']]]);
    expect(next({ js: 1500 }, [], edges)).toEqual([]);
    expect(next({ js: 1500, html: 1400 }, [], edges)).toEqual(['react']);
    expect(next({ js: 1500 }, [], edges, ['js', 'react'])).toEqual(['react']);
  });

  it('topic tiên quyết gián tiếp chưa đo thì không chặn', () => {
    expect(next({ react: 1450 })).toEqual(['next']);
  });

  it('có mục tiêu thì chỉ lấy trong mục tiêu, theo thứ tự mục tiêu', () => {
    expect(next({ js: 1600 }, ['vue', 'sql', 'react'])).toEqual(['vue', 'react']);
    expect(next({ js: 1600 }, ['sql'])).toEqual([]);
  });

  it('chỉ khoá lấy topic đó làm chính, khoá cơ bản trước, kèm lý do; đứng sau gap', () => {
    const g = recommend(
      base({
        topics,
        prereqs,
        skills: new Map([['js', 1510]]),
        occupation: { value: 'frontend_developer', topicIds: ['react'] },
        courses: [
          course('nang-cao', 'react', { level: 'advanced', ratingAvg: 5 }),
          course('co-ban', 'react', { level: 'beginner', ratingAvg: 3 }),
          course('phu', 'react', { topics: [{ topicId: 'react', isPrimary: false }] }),
        ],
      }),
    );
    expect(g[0].type).toBe('next');
    expect(ids(g, 'next')).toEqual(['co-ban', 'nang-cao']);
    expect(g[0].picks[0].reason).toEqual({ type: 'next', topic: T('react'), after: T('js'), rating: 1510 });
  });
});

describe('phổ biến theo lĩnh vực', () => {
  const field = (slug: string) => ({ slug, name: slug.toUpperCase(), parentSlug: 'development' });
  const c = (id: string, enrollmentCount = 0, paid = false) => ({ id, enrollmentCount, paid });
  const many = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => c(`${prefix}${i}`, 100 - i));
  const rows = (picks: ReturnType<typeof fieldPicks>) =>
    picks.reduce<Record<string, string[]>>((m, p) => {
      if (p.reason.type === 'field') (m[p.reason.field.slug] ??= []).push(p.courseId);
      return m;
    }, {});

  it('chỉ cần khi chưa đủ hai nhóm gợi ý, bất kể là nhóm nào', () => {
    const g = (...types: ('gap' | 'next' | 'similar_content' | 'goal' | 'occupation')[]) => types.map((type) => ({ type, picks: [] }));
    expect(needsFields([])).toBe(true);
    for (const type of ['gap', 'next', 'similar_content', 'goal', 'occupation'] as const) expect(needsFields(g(type))).toBe(true);
    expect(needsFields(g('gap', 'goal'))).toBe(false);
    expect(needsFields(g('gap', 'next', 'occupation'))).toBe(false);
  });

  it('nhiều học viên trước, bằng nhau thì khoá có phí trước; tối đa 8 khoá', () => {
    const courses = [c('it', 1), c('free', 5), c('paid', 5, true), c('dong', 9), ...many('x', 8)];
    expect(rows(fieldPicks([{ field: field('web'), courses }], [])).web).toEqual(['x0', 'x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7']);
    expect(rows(fieldPicks([{ field: field('web'), courses: courses.slice(0, 4) }], [])).web).toEqual(['dong', 'paid', 'free', 'it']);
  });

  it('bỏ khoá đã gợi ý ở nhóm trên; còn dưới 4 khoá thì nhường chỗ cho lĩnh vực kế tiếp, tối đa 3 lĩnh vực', () => {
    const fields = ['a', 'b', 'c', 'd', 'e'].map((s) => ({ field: field(s), courses: many(s, 5) }));
    const shown = [{ type: 'similar_content' as const, picks: ['a0', 'a1', 'c0'].map((courseId) => ({ courseId, reason: { type: 'goal' as const, topic: T('react') } })) }];
    expect(rows(fieldPicks(fields, shown))).toEqual({
      b: ['b0', 'b1', 'b2', 'b3', 'b4'],
      c: ['c1', 'c2', 'c3', 'c4'],
      d: ['d0', 'd1', 'd2', 'd3', 'd4'],
    });
  });
});
