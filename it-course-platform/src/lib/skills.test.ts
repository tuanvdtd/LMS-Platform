import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatClock, formatDuration, formatWait, masteryLevel, ratingPos, skillSummary, topicTrend } from './skills.ts';

test('masteryLevel theo mốc 1300 và 1500', () => {
  assert.equal(masteryLevel(1299), 'weak');
  assert.equal(masteryLevel(1300), 'mid');
  assert.equal(masteryLevel(1499), 'mid');
  assert.equal(masteryLevel(1500), 'strong');
});

test('ratingPos: 800–1800 trải đều trên thanh, ngoài khoảng thì chạm đầu thanh', () => {
  assert.equal(ratingPos(1300), 50);
  assert.equal(ratingPos(660), 0);
  assert.equal(ratingPos(1900), 100);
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
  const history = [{ topicId: 'a', at: at(3), rating: 1254 }, { topicId: 'a', at: at(1), rating: 1250 }, { topicId: 'b', at: at(2), rating: 1300 }];
  assert.equal(topicTrend(history, 'a').change, 4);
  assert.equal(topicTrend(history, 'b').change, null);
  assert.deepEqual(topicTrend(history, 'a').points.map((p) => p.rating), [1250, 1254]);
  assert.deepEqual(topicTrend(history, 'c'), { points: [], change: null });
});

test('skillSummary: đếm mức, điểm cao nhất, tiến bộ từ lần đầu, lần đo gần nhất', () => {
  const t = (id: string, rating: number | null) => ({ id, slug: id, name: id, category: null, courseCount: 0, rating, answerCount: 0, nextAvailableAt: null, inProgressAttemptId: null });
  const history = [
    { topicId: 'a', at: at(1), rating: 1590 }, { topicId: 'a', at: at(9), rating: 1540 },
    { topicId: 'b', at: at(2), rating: 1110 }, { topicId: 'b', at: at(3), rating: 1385 }, { topicId: 'b', at: at(4), rating: 1350 },
  ];
  assert.deepEqual(skillSummary({ topics: [t('a', 1540), t('b', 1350), t('c', null)], history }), {
    counts: { strong: 1, mid: 1, weak: 0 },
    best: { id: 'a', name: 'a', rating: 1540 },
    improved: { name: 'b', from: 1110, to: 1350, at: at(4) },
    latest: { name: 'a', rating: 1540, at: at(9) },
  });
  assert.equal(skillSummary({ topics: [t('a', 1540)], history: history.slice(0, 2) })!.improved, null);
  assert.equal(skillSummary({ topics: [t('c', null)], history }), null);
});
