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
  const topics = new Map(['html', 'js', 'react', 'next', 'sql', 'a', 'b'].map((id) => [id, T(id)]));
  // html → js → react → next (mũi tên: học trước → học sau)
  const prereqs = new Map([['js', ['html']], ['react', ['js']], ['next', ['react']]]);
  const run = (skills: Record<string, number>, courses: CandidateCourse[], over: Partial<RecommendInput> = {}) =>
    recommend(base({ topics, prereqs, skills: new Map(Object.entries(skills)), courses, ...over }));
  const reasons = (groups: ReturnType<typeof recommend>) =>
    groups.find((g) => g.type === 'gap')?.picks.map((p) => p.reason) ?? [];
  const one = (id: string, topicId: string) => course(id, topicId);
  const all = [one('h1', 'html'), one('j1', 'js'), one('r1', 'react'), one('n1', 'next')];

  it('chưa đo topic nào → không có nhóm gap', () => {
    expect(run({}, all)).toEqual([]);
  });

  it('mọi topic đã đo từ 60% trở lên → không có nhóm gap', () => {
    expect(ids(run({ react: 60, js: 95 }, all), 'gap')).toEqual([]);
  });

  it('topic hụt, tiên quyết vững → gợi ý thẳng khoá topic đó', () => {
    const g = run({ react: 35, js: 80 }, all);
    expect(ids(g, 'gap')).toEqual(['r1']);
    expect(reasons(g)).toEqual([{ type: 'gap', topic: T('react'), pct: 35, domains: [], unmeasuredPrereqs: [] }]);
  });

  it('tiên quyết trực tiếp cũng hụt → chuyển về tiên quyết, kèm topic bị chặn', () => {
    const g = run({ react: 35, js: 40 }, all);
    expect(ids(g, 'gap')).toEqual(['j1']);
    expect(reasons(g)).toEqual([
      { type: 'gap', topic: T('js'), pct: 40, domains: [], blockedTopic: T('react'), unmeasuredPrereqs: [T('html')] },
    ]);
  });

  it('đi xuyên qua tiên quyết chưa đo để tìm gốc hụt', () => {
    const g = run({ next: 20, html: 30 }, all);
    expect(ids(g, 'gap')).toEqual(['h1']);
    expect(reasons(g)[0]).toMatchObject({ topic: T('html'), pct: 30, blockedTopic: T('next') });
  });

  it('nhiều tầng cùng hụt → về gốc sâu nhất, gộp một đích, topic bị chặn là topic hụt nặng nhất', () => {
    const g = run({ next: 20, react: 50, js: 30, html: 90 }, all);
    expect(ids(g, 'gap')).toEqual(['j1']);
    expect(reasons(g)).toEqual([
      { type: 'gap', topic: T('js'), pct: 30, domains: [], blockedTopic: T('next'), unmeasuredPrereqs: [] },
    ]);
  });

  it('gốc hụt không còn khoá nào → lùi về topic hụt gần gốc nhất còn khoá', () => {
    const noHtml = all.filter((c) => c.id !== 'h1');
    const g = run({ next: 20, react: 50, js: 30, html: 40 }, noHtml);
    expect(ids(g, 'gap')).toEqual(['j1']);
    expect(reasons(g)[0]).toMatchObject({ topic: T('js'), pct: 30, blockedTopic: T('next') });
    // Không tiên quyết hụt nào còn khoá → gợi ý thẳng topic đó.
    const direct = run({ react: 35, js: 40 }, [one('r1', 'react')]);
    expect(ids(direct, 'gap')).toEqual(['r1']);
    expect(reasons(direct)[0]).not.toHaveProperty('blockedTopic');
  });

  it('tiên quyết chưa đo không chặn, nhưng được ghi lại', () => {
    const g = run({ react: 35 }, all);
    expect(ids(g, 'gap')).toEqual(['r1']);
    expect(reasons(g)[0]).toMatchObject({ unmeasuredPrereqs: [T('js')] });
  });

  it('xoay vòng giữa các đích (hụt nặng trước), tối đa 8 khoá', () => {
    const many = (p: string, topicId: string) =>
      Array.from({ length: 6 }, (_, i) => course(`${p}${i + 1}`, topicId, { ratingAvg: 5 - i * 0.1 }));
    const g = run({ react: 10, sql: 20 }, [...many('s', 'sql'), ...many('r', 'react')]);
    expect(ids(g, 'gap')).toEqual(['r1', 's1', 'r2', 's2', 'r3', 's3', 'r4', 's4']);
  });

  it('khoá topic chính của mọi đích đứng trước khoá chỉ gắn topic đó làm phụ', () => {
    const sub = (id: string, topicId: string) => course(id, topicId, { topics: [{ topicId, isPrimary: false }] });
    const g = run({ react: 10, sql: 20 }, [sub('rSub', 'react'), one('r1', 'react'), one('s1', 'sql'), one('s2', 'sql'), sub('sSub', 'sql')]);
    expect(ids(g, 'gap')).toEqual(['r1', 's1', 's2', 'rSub', 'sSub']);
  });

  it('trong một đích: topic chính → hợp mức đo được → rating', () => {
    const courses = [
      course('sub', 'react', { ratingAvg: 5, topics: [{ topicId: 'react', isPrimary: false }] }),
      course('adv', 'react', { ratingAvg: 5, level: 'advanced' }),
      course('beg', 'react', { ratingAvg: 3, level: 'beginner' }),
      course('any', 'react', { ratingAvg: 4, level: 'all_levels' }),
      course('mid', 'react', { ratingAvg: 2, level: 'intermediate' }),
    ];
    // Dưới 40% hợp khoá cơ bản.
    expect(ids(run({ react: 35 }, courses), 'gap')).toEqual(['any', 'beg', 'adv', 'mid', 'sub']);
    // 40–59% hợp khoá trung cấp.
    expect(ids(run({ react: 50 }, courses), 'gap')).toEqual(['any', 'mid', 'adv', 'beg', 'sub']);
  });

  it('similar_content đứng sau gap; khoá đã ở gap không lặp lại', () => {
    const reason = { type: 'similar_content' as const, course: { id: 'h0', slug: 'h0', title: 'H0' } };
    const g = run({ react: 35 }, [one('r1', 'react'), one('s1', 'sql')], {
      targets: ['sql'],
      contentPicks: [{ courseId: 'r1', reason }, { courseId: 'x1', reason }],
    });
    expect(g.map((x) => x.type)).toEqual(['gap', 'similar_content', 'goal']);
    expect(ids(g, 'similar_content')).toEqual(['x1']);
  });

  it('nhóm gap đứng trước; goal vẫn giữ khoá đã ở gap', () => {
    const g = run({ react: 35 }, [one('r1', 'react'), one('s1', 'sql')], { targets: ['react', 'sql'] });
    expect(g.map((x) => x.type)).toEqual(['gap', 'goal']);
    expect(ids(g, 'gap')).toEqual(['r1']);
    expect(ids(g, 'goal')).toEqual(['r1', 's1']);
  });

  it('dữ liệu cạnh tạo vòng → không lặp vô hạn, vẫn ra gợi ý', () => {
    const g = recommend(
      base({
        topics,
        prereqs: new Map([['a', ['b']], ['b', ['a']]]),
        skills: new Map([['a', 30], ['b', 20]]),
        courses: [one('a1', 'a'), one('b1', 'b')],
      }),
    );
    expect(ids(g, 'gap').sort()).toEqual(['a1', 'b1']);
  });

  describe('phần đang yếu', () => {
    const D = (id: string) => ({ id, name: id });
    const weakDomains = new Map([['sql', [D('tx'), D('join')]]]);
    const teach = (id: string, domainIds: string[], extra: Partial<CandidateCourse> = {}) => course(id, 'sql', { domainIds, ...extra });

    it('dạy nhiều phần yếu hơn đứng trước, thắng cả hợp mức và sao; lý do chỉ nêu phần khoá đó dạy', () => {
      const g = run(
        { sql: 30 },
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

    it('khoá topic phụ có dạy phần yếu đứng trước khoá topic chính không dạy', () => {
      const phu = teach('phu', ['tx'], { topics: [{ topicId: 'sql', isPrimary: false }] });
      expect(ids(run({ sql: 30 }, [teach('chinh', ['window']), phu], { weakDomains }), 'gap')).toEqual(['phu', 'chinh']);
    });

    it('chưa khoá nào dạy phần yếu → xếp theo mức như khi không biết phần yếu', () => {
      const g = run({ sql: 30 }, [teach('trung-cap', ['window'], { level: 'intermediate' }), teach('co-ban', [], { level: 'beginner' })], { weakDomains });
      expect(ids(g, 'gap')).toEqual(['co-ban', 'trung-cap']);
    });
  });
});

describe('học tiếp', () => {
  const topics = new Map(['js', 'react', 'vue', 'next'].map((id) => [id, T(id)]));
  const prereqs = new Map([['react', ['js']], ['vue', ['js']], ['next', ['react']]]);
  const next = (skills: Record<string, number>, goals: string[] = []) => nextTopics(new Map(Object.entries(skills)), prereqs, goals).map((n) => n.topicId);

  it('topic tiên quyết đã vững → mở topic kế tiếp chưa đo, không nhảy cóc', () => {
    expect(next({ js: 60 })).toEqual(['react', 'vue']);
    expect(next({ js: 59 })).toEqual([]);
    expect(next({ js: 80, react: 70 })).toEqual(['vue', 'next']);
  });

  it('còn topic tiên quyết hụt thì chưa mở', () => {
    expect(next({ js: 30, react: 80 })).toEqual([]);
  });

  it('có mục tiêu thì chỉ lấy trong mục tiêu, theo thứ tự mục tiêu', () => {
    expect(next({ js: 80 }, ['vue', 'sql', 'react'])).toEqual(['vue', 'react']);
    expect(next({ js: 80 }, ['sql'])).toEqual([]);
  });

  it('chỉ khoá lấy topic đó làm chính, khoá cơ bản trước, kèm lý do; đứng sau gap', () => {
    const g = recommend(
      base({
        topics,
        prereqs,
        skills: new Map([['js', 72]]),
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
    expect(g[0].picks[0].reason).toEqual({ type: 'next', topic: T('react'), after: T('js'), pct: 72 });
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
