import { mulberry32 } from './rng.ts';
import { planWatching } from './watching.ts';

const now = new Date('2026-11-21T00:00:00Z');
const items = [{ id: 'v1', durationSec: 600 }, { id: 'q', durationSec: 0 }, { id: 'v2', durationSec: 600 }];
const enrollment = (id: string, over = {}) => ({ id, courseId: 'c', completedAt: null as Date | null, lastAccessedAt: now as Date | null, ...over });

it('planWatching: chỉ người đang học dở và bài kế tiếp là video mới có vị trí dở', () => {
  const open = planWatching(mulberry32(7), {
    now,
    courses: [{ id: 'c', items }],
    enrollments: [enrollment('mới-học'), enrollment('kế-là-quiz'), enrollment('dở-v2'), enrollment('xong', { completedAt: now }), enrollment('chưa-vào', { lastAccessedAt: null })],
    progress: [['kế-là-quiz', 'v1'], ['dở-v2', 'v1'], ['dở-v2', 'q']].map(([enrollmentId, itemId]) => ({ enrollmentId, itemId })),
  });
  expect(open.map((o) => [o.enrollmentId, o.itemId])).toEqual([['mới-học', 'v1'], ['dở-v2', 'v2']]);
  for (const o of open) {
    expect(o.lastPositionSec).toBeGreaterThanOrEqual(1);
    expect(o.lastPositionSec).toBeLessThan(600);
    expect(o.createdAt.getTime()).toBeLessThan(now.getTime());
  }
});
