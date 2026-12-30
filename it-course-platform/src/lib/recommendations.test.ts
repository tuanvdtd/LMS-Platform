import assert from 'node:assert/strict';
import { test } from 'node:test';
import { topicShortName } from './category-links.ts';
import { continueLearning, fieldRows, goalTabs, nextTopics, unmeasuredTopics, withoutSeen } from './recommendations.ts';

const t = (name: string) => ({ id: name, slug: name, name });

test('unmeasuredTopics: gom tên không trùng, bỏ qua lý do khác gap', () => {
  assert.deepEqual(
    unmeasuredTopics([
      { reason: { type: 'gap', topic: t('React JS'), pct: 35, domains: [], unmeasuredPrereqs: [t('JavaScript')] } },
      { reason: { type: 'gap', topic: t('React JS'), pct: 35, domains: [], unmeasuredPrereqs: [t('JavaScript')] } },
      { reason: { type: 'gap', topic: t('CSS'), pct: 20, domains: [], unmeasuredPrereqs: [t('HTML')] } },
      { reason: { type: 'goal', topic: t('Docker') } },
    ]),
    ['JavaScript', 'HTML'],
  );
});

test('goalTabs: mỗi topic một tab theo thứ tự API, khoá dạy hai topic nằm ở cả hai', () => {
  const goal = (id: string, topic: string) => ({ id, reason: { type: 'goal' as const, topic: t(topic) } });
  assert.deepEqual(
    goalTabs([goal('a', 'Python'), goal('b', 'Python'), goal('b', 'Docker')]).map((x) => [x.topic.name, x.courses.map((c) => c.id)]),
    [['Python', ['a', 'b']], ['Docker', ['b']]],
  );
});

test('fieldRows: mỗi lĩnh vực một hàng theo thứ tự API, bỏ lý do khác', () => {
  const of = (id: string, slug: string) => ({ id, reason: { type: 'field' as const, field: { slug, name: slug, parentSlug: null } } });
  assert.deepEqual(
    fieldRows([of('a', 'web'), { id: 'x', reason: { type: 'goal', topic: t('Docker') } }, of('b', 'ai'), of('c', 'web')]).map((r) => [r.field.slug, r.courses.map((c) => c.id)]),
    [['web', ['a', 'c']], ['ai', ['b']]],
  );
});

test('continueLearning: bỏ khoá đã xong, khoá có tiến độ đứng trước khoá 0%, giữ thứ tự API', () => {
  const e = (id: string, progressPct: string, completedAt: string | null = null) => ({ id, progressPct, completedAt });
  assert.deepEqual(
    continueLearning([e('a', '58.33'), e('b', '0'), e('c', '30'), e('d', '100', '2026-08-02'), e('e', '0.00'), e('f', '0.4')]).map((x) => x.id),
    ['a', 'c', 'f', 'b', 'e'],
  );
});

test('withoutSeen: bỏ khoá đã ghi danh hoặc đã gợi ý, giữ thứ tự', () => {
  assert.deepEqual(withoutSeen([{ id: 'a' }, { id: 'b' }, { id: 'c' }], ['b', 'x']), [{ id: 'a' }, { id: 'c' }]);
});

test('nextTopics: gom topic học tiếp cùng một topic nền với khoá đầu, bỏ nhóm khác', () => {
  const next = (topic: string, after: string) => ({ reason: { type: 'next' as const, topic: t(topic), after: t(after), pct: 70 } });
  assert.deepEqual(nextTopics([next('React JS', 'JavaScript'), next('Pandas', 'Python'), next('Vue JS', 'JavaScript'), next('React JS', 'JavaScript')]), ['React JS', 'Vue JS'].map(topicShortName));
  assert.deepEqual(nextTopics([{ reason: { type: 'goal', topic: t('Docker') } }]), []);
});
