import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SkillTopic, SkillsOverview } from '@/types/skills';
import { pathFocus, roadmapView } from './roadmap.ts';

const topic = (id: string, rating: number | null, extra: Partial<SkillTopic> = {}): SkillTopic => ({
  id, slug: id, name: id, category: null, courseCount: 1, rating, answerCount: rating === null ? 0 : 12, nextAvailableAt: null, inProgressAttemptId: null, lastAttemptId: null, domains: [], ...extra,
});

// html, js | shell (chưa có bài đo), react | next; tuỳ chọn: css
const overview = (rating: Record<string, number | null>, o: { followed?: string[]; extra?: Record<string, Partial<SkillTopic>> } = {}): SkillsOverview => ({
  profile: { occupation: 'frontend_developer', level: 'beginner' },
  topics: ['html', 'js', 'react', 'next', 'css', 'java'].map((id) => topic(id, rating[id] ?? null, o.extra?.[id])),
  untestedTopics: [{ id: 'shell', slug: 'shell', name: 'shell', courseCount: 0 }],
  followedTopicIds: o.followed ?? [],
  roadmap: {
    followedKey: null,
    branches: [
      { key: 'react', label: 'React', followTopicId: 'react', stages: [{ required: ['html', 'js'], optional: ['css'] }, { required: ['shell', 'react'], optional: [] }, { required: ['next'], optional: [] }] },
      { key: 'java', label: 'Java', followTopicId: 'java', stages: [{ required: ['java'], optional: [] }, { required: [], optional: [] }, { required: [], optional: [] }] },
    ],
  },
  history: [],
  edges: [{ topicId: 'js', requiresId: 'html' }, { topicId: 'react', requiresId: 'js' }, { topicId: 'next', requiresId: 'react' }],
});

test('roadmapView: đếm kỹ năng đã đo trên kỹ năng có bài đo, bỏ qua tuỳ chọn và kỹ năng chưa có bài đo', () => {
  const v = roadmapView(overview({ html: 1420, css: 1600 }), null)!;
  assert.deepEqual(v.stages.map((s) => [s.measured, s.measurable]), [[1, 2], [0, 1], [0, 1]]);
  assert.equal(v.branch.key, 'react');
  assert.deepEqual(v.stages[1].required.map((n) => n.skill?.id ?? null), [null, 'react']);
});

test('roadmapView: topic theo dõi ngoài nhánh đang xem nằm ở phần thêm', () => {
  const o = overview({}, { followed: ['java', 'css', 'react'] });
  assert.deepEqual(roadmapView(o, null)!.extras.map((n) => n.id), ['java']);
  assert.deepEqual(roadmapView(o, 'java')!.extras.map((n) => n.id), ['css', 'react']);
  assert.equal(roadmapView({ ...o, roadmap: null }, null), null);
});

test('pathFocus: ưu tiên kỹ năng cần bù, rồi kỹ năng chưa đo đầu tiên; topic không có bài đánh giá bị bỏ qua', () => {
  const n = (id: string, rating?: number | null) =>
    ({ id, slug: id, name: id, courseCount: 1, skill: rating === undefined ? null : { rating } }) as Parameters<typeof pathFocus>[0][number];
  const nodes = [n('html', 1600), n('a11y'), n('git', null), n('js', 1290)];
  assert.deepEqual(pathFocus(nodes, 'js'), { index: 3, label: 'Nên bù trước' });
  assert.deepEqual(pathFocus(nodes, 'ngoai-lo-trinh'), { index: 2, label: 'Nên đo trước' });
  assert.equal(pathFocus([n('html', 1600), n('a11y')], undefined), null);
});
