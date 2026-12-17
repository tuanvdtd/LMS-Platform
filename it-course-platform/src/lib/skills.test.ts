import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SkillTopic } from '@/types/skills';
import { formatClock, formatDuration, formatWait, layoutSkillGraph, masteryLevel, pickNextSkill, topicTrend } from './skills.ts';

test('masteryLevel theo ngưỡng 40/70', () => {
  assert.equal(masteryLevel(39), 'weak');
  assert.equal(masteryLevel(40), 'mid');
  assert.equal(masteryLevel(69), 'mid');
  assert.equal(masteryLevel(70), 'strong');
});

test('formatClock làm tròn lên, không âm', () => {
  assert.equal(formatClock(15 * 60_000), '15:00');
  assert.equal(formatClock(61_001), '1:02');
  assert.equal(formatClock(-5), '0:00');
});

test('formatWait: dưới 1 giờ ra phút, từ 1 giờ ra giờ (làm tròn lên)', () => {
  assert.equal(formatWait(35 * 60_000), 'Sau 35 phút');
  assert.equal(formatWait(10_000), 'Sau 1 phút');
  assert.equal(formatWait(13 * 3_600_000 + 60_000), 'Sau 14 giờ');
});

test('formatDuration', () => {
  assert.equal(formatDuration(680_000), '11 phút 20 giây');
  assert.equal(formatDuration(45_000), '45 giây');
});

test('layoutSkillGraph xếp lớp theo đường tiên quyết dài nhất, giữ thứ tự đầu vào trong mỗi lớp', () => {
  const ids = ['css', 'html', 'javascript', 'nextjs', 'nodejs', 'react', 'sql', 'typescript'];
  const edges = [
    { topicId: 'css', requiresId: 'html' }, { topicId: 'javascript', requiresId: 'css' },
    { topicId: 'react', requiresId: 'javascript' }, { topicId: 'nextjs', requiresId: 'react' },
    { topicId: 'nodejs', requiresId: 'javascript' }, { topicId: 'typescript', requiresId: 'javascript' },
  ];
  const at = new Map(layoutSkillGraph(ids, edges).map((n) => [n.id, n]));
  assert.deepEqual([at.get('html')!.layer, at.get('sql')!.layer, at.get('css')!.layer, at.get('javascript')!.layer], [0, 0, 1, 2]);
  assert.deepEqual(['nodejs', 'react', 'typescript'].map((id) => [at.get(id)!.layer, at.get(id)!.row]), [[3, 0], [3, 1], [3, 2]]);
  assert.equal(at.get('nextjs')!.layer, 4);
});

test('layoutSkillGraph: topic không nối với ai lấp vào cột ngắn nhất', () => {
  const edges = [{ topicId: 'pg', requiresId: 'sql' }, { topicId: 'pandas', requiresId: 'python' }, { topicId: 'de', requiresId: 'sql' }];
  const at = layoutSkillGraph(['python', 'sql', 'pg', 'de', 'kafka', 'pandas', 'aws', 'docker'], edges);
  assert.deepEqual(at.filter((n) => ['kafka', 'aws', 'docker'].includes(n.id)).map((n) => [n.layer, n.row]), [[0, 2], [0, 3], [1, 3]]);
});

test('layoutSkillGraph không treo khi có vòng', () => {
  assert.equal(layoutSkillGraph(['a', 'b'], [{ topicId: 'a', requiresId: 'b' }, { topicId: 'b', requiresId: 'a' }]).length, 2);
});

const topic = (id: string, pct: number | null, extra: Partial<SkillTopic> = {}): SkillTopic => ({
  id, slug: id, name: id, category: null, pct, answerCount: pct === null ? 0 : 12, nextAvailableAt: null, inProgressAttemptId: null, ...extra,
});
const at = (h: number) => new Date(h * 3_600_000).toISOString();

test('pickNextSkill: bài dở → kỹ năng nghề chưa đo đã đủ tiên quyết → điểm thấp nhất không phải chờ', () => {
  const edges = [{ topicId: 'react', requiresId: 'js' }];
  const base = { edges, suggestedTopicIds: ['react', 'git'] };
  const pick = (topics: SkillTopic[], now = 0) => {
    const n = pickNextSkill({ ...base, topics }, now);
    return n && [n.topic.id, n.reason];
  };
  assert.deepEqual(pick([topic('js', null), topic('react', null), topic('git', null)]), ['git', 'suggested']);
  assert.deepEqual(pick([topic('js', 20), topic('react', null), topic('git', null)]), ['react', 'suggested']);
  assert.deepEqual(pick([topic('js', null), topic('react', null), topic('git', 50)]), ['react', 'suggested']);
  assert.deepEqual(pick([topic('js', 20, { inProgressAttemptId: 'a' }), topic('react', null)]), ['js', 'resume']);
  assert.deepEqual(pick([topic('js', 20, { nextAvailableAt: at(5) }), topic('react', 60), topic('git', 70)]), ['react', 'weakest']);
  assert.equal(pick([topic('js', 20, { nextAvailableAt: at(5) })]), null);
  assert.equal(pick([topic('js', null)]), null);
  assert.equal(pickNextSkill({ ...base, topics: [topic('js', 20), topic('react', null)] }, 0)?.after?.id, 'js');
  assert.equal(pickNextSkill({ ...base, topics: [topic('git', null)] }, 0)?.after, undefined);
});

test('topicTrend so lần cuối với lần liền trước', () => {
  const history = [{ topicId: 'a', at: at(3), pct: 25 }, { topicId: 'a', at: at(1), pct: 21 }, { topicId: 'b', at: at(2), pct: 40 }];
  assert.equal(topicTrend(history, 'a').change, 4);
  assert.equal(topicTrend(history, 'b').change, null);
  assert.deepEqual(topicTrend(history, 'a').points.map((p) => p.pct), [21, 25]);
  assert.deepEqual(topicTrend(history, 'c'), { points: [], change: null });
});
