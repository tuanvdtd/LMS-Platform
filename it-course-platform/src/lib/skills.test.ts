import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatClock, formatDuration, formatWait, masteryLevel, skillSummary, topicTrend } from './skills.ts';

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

const at = (h: number) => new Date(h * 3_600_000).toISOString();

test('topicTrend so lần cuối với lần liền trước', () => {
  const history = [{ topicId: 'a', at: at(3), pct: 25 }, { topicId: 'a', at: at(1), pct: 21 }, { topicId: 'b', at: at(2), pct: 40 }];
  assert.equal(topicTrend(history, 'a').change, 4);
  assert.equal(topicTrend(history, 'b').change, null);
  assert.deepEqual(topicTrend(history, 'a').points.map((p) => p.pct), [21, 25]);
  assert.deepEqual(topicTrend(history, 'c'), { points: [], change: null });
});

test('skillSummary: đếm mức, điểm cao nhất, tiến bộ từ lần đầu, lần đo gần nhất', () => {
  const t = (id: string, pct: number | null) => ({ id, slug: id, name: id, category: null, courseCount: 0, pct, answerCount: 0, nextAvailableAt: null, inProgressAttemptId: null });
  const history = [
    { topicId: 'a', at: at(1), pct: 80 }, { topicId: 'a', at: at(9), pct: 75 },
    { topicId: 'b', at: at(2), pct: 20 }, { topicId: 'b', at: at(3), pct: 55 }, { topicId: 'b', at: at(4), pct: 50 },
  ];
  assert.deepEqual(skillSummary({ topics: [t('a', 75), t('b', 50), t('c', null)], history }), {
    counts: { strong: 1, mid: 1, weak: 0 },
    best: { id: 'a', name: 'a', pct: 75 },
    improved: { name: 'b', from: 20, to: 50, at: at(4) },
    latest: { name: 'a', pct: 75, at: at(9) },
  });
  assert.equal(skillSummary({ topics: [t('a', 75)], history: history.slice(0, 2) })!.improved, null);
  assert.equal(skillSummary({ topics: [t('c', null)], history }), null);
});
