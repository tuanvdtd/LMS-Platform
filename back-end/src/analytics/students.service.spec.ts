import { StudentsAnalyticsService } from './students.service.js';

const DAY = 86_400_000;
const ago = (d: number) => new Date(Date.now() - d * DAY);
const GV = 'gv';
const courses = ['a', 'b', 'c'].map((id) => ({ id, slug: `khoa-${id}`, title: `Khoá ${id.toUpperCase()}` }));
const en = (userId: string, courseId: string, lastActive: number | null, done = false) => ({
  id: `${userId}-${courseId}`, userId, courseId, createdAt: ago(90), lastAccessedAt: lastActive === null ? null : ago(lastActive), completedAt: done ? ago(30) : null,
  progressPct: 50, lastItem: null, orderId: null, user: { name: `Học viên ${userId}`, image: null, email: `${userId}@example.com` },
});
const enrollments = [en('u1', 'a', 40), en('u1', 'b', 25), en('u1', 'c', 2, true), en('u2', 'a', 5, true), en('u3', 'b', 30)];

function setup(recent: { userId: string }[] = []) {
  const links: string[] = [];
  const tx = {
    courseNudge: { create: async () => ({ id: 'n' }) },
    notification: { create: async ({ data }: { data: { link: string } }) => (links.push(data.link), data) },
  };
  const prisma = {
    enrollment: { findMany: async () => enrollments },
    courseNudge: { findMany: async () => recent },
    exercise: { groupBy: async () => [] },
    curriculumItem: { groupBy: async () => [] },
    $queryRaw: async () => [],
    $transaction: (fn: (t: typeof tx) => unknown) => fn(tx),
  };
  const multi = { set: () => multi, incr: () => multi, exec: async () => [[null, 'OK'], [null, 1]] };
  const redis = { multi: () => multi };
  const service = new StudentsAnalyticsService(
    prisma as never, { scope: async () => courses } as never, redis as never, { sendCourseNudge: async () => undefined } as never, { push: () => undefined } as never,
  );
  return { service, links };
}
const body = (userIds: string[]) => ({ userIds, kind: 'reminder' as const, message: 'Chào {ten}' });

describe('StudentsAnalyticsService: xem gộp mọi khoá', () => {
  it('mỗi học viên một dòng, khoá học gần nhất lên đầu', async () => {
    const people = await setup().service.people(courses, GV);
    expect(people.map((p) => [p.userId, p.risk.level, p.courses.map((c) => c.courseId)])).toEqual([
      ['u1', 'ok', ['c', 'b', 'a']], ['u2', 'done', ['a']], ['u3', 'high', ['b']],
    ]);
  });
  it('tìm theo tên không dấu: bộ đếm theo kết quả tìm, dải số vẫn tính cả danh sách', async () => {
    const r = await setup().service.list(undefined, GV, { level: 'all', sort: 'priority', page: 1, q: 'hoc vien U3' });
    expect(r.students.map((s) => s.userId)).toEqual(['u3']);
    expect(r.counts).toMatchObject({ all: 1, high: 1, done: 0 });
    expect(r.summary).toMatchObject({ enrolled: 3, high: 1, enrollments: { done: 2, total: 5 } });
  });
  it('nhắc về khoá chưa xong học gần nhất; bỏ qua người đã xong hết và người ngoài khoá', async () => {
    const { service, links } = setup();
    const r = await service.nudge(undefined, { id: GV, name: 'GV' }, body(['u1', 'u2', 'x']));
    expect(links).toEqual(['/learn/khoa-b']);
    expect(r).toEqual({ sent: ['u1'], skipped: [{ userId: 'u2', reason: 'completed' }, { userId: 'x', reason: 'not_enrolled' }] });
  });
  it('đã nhắc trong 7 ngày ở bất kỳ khoá nào → bỏ qua', async () => {
    const r = await setup([{ userId: 'u1' }]).service.nudge(undefined, { id: GV, name: 'GV' }, body(['u1']));
    expect(r).toEqual({ sent: [], skipped: [{ userId: 'u1', reason: 'recent' }] });
  });
});
