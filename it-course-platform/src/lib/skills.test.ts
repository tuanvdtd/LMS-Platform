import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  byDomain, formatClock, formatDuration, formatWait, hasCode, levelChange, masteryLevel, nextMark, ratingPos, retryAt, shortOptions, skillSummary, topicTrend, trailPoint,
} from './skills.ts';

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
  assert.equal(formatDuration(1_500_000), '25 phút');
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
  const t = (id: string, rating: number | null) => ({ id, slug: id, name: id, category: null, courseCount: 0, rating, answerCount: 0, nextAvailableAt: null, inProgressAttemptId: null, lastAttemptId: null, domains: [] });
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

test('nextMark: khoảng cách tới mức kế tiếp, mức cao nhất thì không còn mốc', () => {
  assert.deepEqual(nextMark(1285), { at: 1300, level: 'mid', left: 15 });
  assert.deepEqual(nextMark(1300), { at: 1500, level: 'strong', left: 200 });
  assert.deepEqual(nextMark(1499), { at: 1500, level: 'strong', left: 1 });
  assert.equal(nextMark(1500), null);
});

test('levelChange: lần đầu, lên mức, xuống mức, giữ mức', () => {
  assert.equal(levelChange(null, 1360), 'first');
  assert.equal(levelChange(1285, 1360), 'up');
  assert.equal(levelChange(1310, 1280), 'down');
  assert.equal(levelChange(1360, 1310), 'same');
});

test('byDomain: gom câu theo phần, giữ thứ tự câu; câu chưa gắn phần vào nhóm riêng', () => {
  const it = (position: number, domain: string | null) => ({ position, domain });
  assert.deepEqual(
    byDomain([it(1, 'A'), it(2, 'B'), it(3, 'A'), it(4, null)]).map((g) => [g.name, g.items.map((x) => x.position)]),
    [['A', [1, 3]], ['B', [2]], [null, [4]]],
  );
  assert.deepEqual(byDomain([]), []);
});

test('shortOptions: chỉ xếp hai cột khi mọi đáp án đều ngắn và một dòng', () => {
  const o = (...c: string[]) => c.map((content) => ({ content }));
  assert.equal(shortOptions(o('`3 1`', '`2 0`', '`3 4`', '`2 1`')), true);
  assert.equal(shortOptions(o('`3 1`', 'Khoảng 300 ms: 100 + 100 nối tiếp, rồi p1/p2 song song')), false);
  assert.equal(shortOptions(o('```js\na\n```', 'b')), false);
});

test('retryAt: đúng 24 giờ sau lúc bắt đầu, không tính từ lúc nộp', () => {
  assert.equal(retryAt('2026-12-31T03:45:13.318Z').toISOString(), '2027-01-01T03:45:13.318Z');
});

test('hasCode: chỉ khối code mới cần chia đôi, code trong dòng thì không', () => {
  assert.equal(hasCode('Đoạn sau in gì?\n\n```js\n1\n```'), true);
  assert.equal(hasCode('`Object.keys({})` trả gì?'), false);
});

test('trailPoint: đi từ trái sang phải, điểm cuối cao nhất, không vượt khung', () => {
  const pts = Array.from({ length: 20 }, (_, i) => trailPoint(i, 20));
  for (let i = 1; i < 20; i++) assert.ok(pts[i].x > pts[i - 1].x);
  assert.ok(pts.every((p) => p.x > 0 && p.x < 100 && p.y >= 0 && p.y <= 100));
  assert.equal(Math.max(...pts.map((p) => p.y)), pts[19].y);
});
