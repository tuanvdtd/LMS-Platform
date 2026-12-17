import { readFileSync } from 'node:fs';
import { buildRoadmap, FRAMES } from './roadmap.js';

const sql = (f: string) => readFileSync(new URL(`../../prisma/sql/${f}`, import.meta.url), 'utf8');
const pairs = (s: string) => [...s.matchAll(/\('([^']+)',\s*'([^']+)'\)/g)].map((m) => [m[1], m[2]] as const);
const taxonomy = sql('04_taxonomy_seed.sql');
const [taxonomyTopics, taxonomyEdges] = taxonomy.split('INSERT INTO "_TopicPrereq"');
const edges = [...pairs(taxonomyEdges), ...pairs(sql('13_topic_prerequisites.sql'))];
const branches = Object.entries(FRAMES).flatMap(([occupation, bs]) => bs.map((b) => ({ name: `${occupation}/${b.key}`, ...b })));

describe('khung lộ trình', () => {
  it('11 nghề, 24 nhánh, mỗi nhánh 3 chặng', () => {
    expect(Object.keys(FRAMES)).toHaveLength(11);
    expect(branches).toHaveLength(24);
    for (const b of branches) expect(b.stages).toHaveLength(3);
  });

  it.each(branches)('$name: topic có thật, không lặp, học sau phần cần biết trước', ({ stages, follow }) => {
    const required = stages.flatMap((s) => s.required);
    const all = stages.flatMap((s) => [...s.required, ...s.optional]);
    expect(new Set(all).size).toBe(all.length);
    for (const slug of [...all, ...follow]) expect(taxonomyTopics).toContain(`('${slug}',`);
    for (const [topic, requires] of edges) {
      if (required.includes(topic) && required.includes(requires)) {
        expect(required.indexOf(requires), `${requires} trước ${topic}`).toBeLessThan(required.indexOf(topic));
      }
    }
  });

  it('không kỹ năng bắt buộc nào thiếu phần cần biết trước, trừ HTML của nhánh không làm web', () => {
    const missing = branches.flatMap(({ name, stages }) => {
      const required = stages.flatMap((s) => s.required);
      return edges.filter(([t, r]) => required.includes(t) && !required.includes(r)).map(([t, r]) => `${name}: ${t} cần ${r}`);
    });
    expect([...new Set(missing)].sort()).toEqual(['backend_developer/nodejs: javascript cần html', 'mobile_developer/react-native: javascript cần html']);
  });
});

describe('buildRoadmap', () => {
  const idOf = (slug: string) => `id-${slug}`;
  const slugs = [...new Set(branches.flatMap((b) => [...b.stages.flatMap((s) => [...s.required, ...s.optional]), ...b.follow]))];
  const ids = new Map(slugs.map((s) => [s, idOf(s)]));
  const prereqs = new Map([[idOf('react'), [idOf('javascript')]], [idOf('javascript'), [idOf('html')]], [idOf('nextjs'), [idOf('react')]]]);
  const build = (occupation: never | string | null, followed: string[]) =>
    buildRoadmap({ occupation: occupation as never, followed: followed.map(idOf), ids, prereqs });

  it('chưa theo dõi nhánh nào → nhánh đầu là mặc định, followedKey null', () => {
    const r = build('backend_developer', ['git'])!;
    expect(r.followedKey).toBeNull();
    expect(r.branches.map((b) => b.label)).toEqual(['Node.js', 'Java', 'Python', 'C#']);
    expect(r.branches[0].stages[0].required).toEqual(['linux', 'git', 'javascript', 'sql'].map(idOf));
    expect(r.branches[1].followTopicId).toBe(idOf('java'));
  });

  it('theo dõi nhiều nhánh → nhánh của topic theo dõi trước', () => {
    expect(build('backend_developer', ['git', 'spring-framework', 'python'])!.followedKey).toBe('java');
    expect(build('backend_developer', ['python', 'java'])!.followedKey).toBe('python');
  });

  it('nghề không chia nhánh → không có gì để theo dõi', () => {
    const r = build('devops_engineer', [])!;
    expect(r.branches).toHaveLength(1);
    expect(r.branches[0].followTopicId).toBeNull();
  });

  it('topic trong khung không còn trong DB thì rơi khỏi lộ trình', () => {
    const r = buildRoadmap({ occupation: 'devops_engineer', followed: [], ids: new Map([['linux', 'x']]), prereqs: new Map() })!;
    expect(r.branches[0].stages.map((s) => s.required)).toEqual([['x'], [], []]);
  });

  it.each(['other', null])('nghề %s → dựng từ topic theo dõi và phần cần biết trước, xếp theo độ sâu', (occupation) => {
    const r = build(occupation, ['nextjs', 'git'])!;
    expect(r.branches[0].stages.map((s) => s.required)).toEqual([['git', 'html'].map(idOf), [idOf('javascript')], ['react', 'nextjs'].map(idOf)]);
    expect(build(occupation, [])).toBeNull();
  });
});
