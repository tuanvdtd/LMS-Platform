// back-end/prisma/seed-learners/plan.spec.ts
import { mulberry32, DAY, HOUR } from '../seed-demo/rng.ts';
import type { CfCatalog } from '../cf-eval/simulate.ts';
import { LEARNER_DOMAIN, planLearners, type LearnerCourse } from './plan.ts';

const now = new Date('2026-11-30T00:00:00Z');
const ago = (d: number) => new Date(now.getTime() - d * DAY);
const TOPICS = ['a', 'b', 'c', 'd'];
const catalog: CfCatalog = {
  courses: TOPICS.flatMap((t) => [1, 2, 3].map((i) => ({ id: `${t}${i}`, topicId: t }))),
  prereqs: new Map([['b', ['a']], ['c', ['b']], ['d', ['c']]]),
  occupations: [TOPICS],
};
// d1 mới xuất bản 3 ngày → nhiều ghi danh bị đẩy lên sau ngày xuất bản.
const courses = new Map<string, LearnerCourse>(
  catalog.courses.map((c) => [
    c.id,
    {
      id: c.id, instructorId: 'teacher', priceAmount: c.topicId === 'a' ? 0 : 99_000,
      publishedAt: c.id === 'd1' ? ago(3) : ago(400), items: [{ id: `${c.id}-i1`, durationSec: 368 }],
    },
  ]),
);
const run = (seed: number) => planLearners({ catalog, occupationNames: ['frontend_developer'], courses, now, n: 200 }, mulberry32(seed));

describe('planLearners', () => {
  const plan = run(7);

  it('cùng seed ra cùng kế hoạch (bỏ uuid)', () => {
    const strip = (p: ReturnType<typeof run>) => ({ users: p.users, enrollments: p.enrollments.map(({ id: _id, ...e }) => e) });
    expect(strip(run(7))).toEqual(strip(plan));
  });

  it('ngày ghi danh sau xuất bản 1h, trước now − 1h, tăng ngặt trong từng học viên', () => {
    const last = new Map<string, number>();
    for (const e of plan.enrollments) {
      const t = e.at.getTime();
      expect(t).toBeGreaterThanOrEqual(courses.get(e.courseId)!.publishedAt.getTime() + HOUR);
      expect(t).toBeLessThanOrEqual(now.getTime() - HOUR);
      if (last.has(e.userId)) expect(t).toBeGreaterThan(last.get(e.userId)!);
      last.set(e.userId, t);
    }
  });

  it('user: tham gia trước ghi danh đầu, email đúng mẫu không trùng, nghề theo lộ trình', () => {
    const firstAt = new Map<string, number>();
    for (const e of plan.enrollments) if (!firstAt.has(e.userId)) firstAt.set(e.userId, e.at.getTime());
    expect(plan.users.length).toBe(firstAt.size);
    expect(new Set(plan.users.map((u) => u.user.email)).size).toBe(plan.users.length);
    for (const { key, user } of plan.users) {
      expect(user.email).toMatch(new RegExp(`^learner-\\d{4}@${LEARNER_DOMAIN.replaceAll('.', '\\.')}$`));
      expect(user.createdAt.getTime()).toBeLessThan(firstAt.get(key)!);
      expect(user.occupation).toBe('frontend_developer');
    }
  });

  it('ghi danh mới chưa có đơn, chưa có tiến độ', () => {
    for (const e of plan.enrollments)
      expect([e.orderId, e.progressPct, e.completedAt, e.lastItemId, e.lastAccessedAt]).toEqual([null, 0, null, null, null]);
  });
});
