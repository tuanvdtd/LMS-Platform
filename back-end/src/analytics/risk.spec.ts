import { assessRisk, needsNudge, type EnrollmentActivity } from './risk.js';

const DAY = 86_400_000;
const now = new Date('2026-11-21T12:00:00Z');
const ago = (d: number) => new Date(now.getTime() - d * DAY);
const en = (o: Partial<EnrollmentActivity> = {}): EnrollmentActivity => ({ enrolledAt: ago(60), lastActiveAt: ago(1), completedAt: null, ...o });
const levelAfter = (days: number) => assessRisk(now, [en({ lastActiveAt: ago(days) })]).level;

describe('assessRisk', () => {
  it('dưới 7 ngày → ok, 7–21 → watch, trên 21 → high', () => {
    expect([0, 6, 7, 21, 22, 211].map(levelAfter)).toEqual(['ok', 'ok', 'watch', 'watch', 'high', 'high']);
  });
  it('đã hoàn thành → done; ghi danh dưới 7 ngày → new', () => {
    expect(assessRisk(now, [en({ completedAt: ago(40), lastActiveAt: ago(40) })]).level).toBe('done');
    expect(assessRisk(now, [en({ enrolledAt: ago(3), lastActiveAt: null })]).level).toBe('new');
  });
  it('chưa từng vào học thì tính từ ngày ghi danh', () => {
    expect(assessRisk(now, [en({ enrolledAt: ago(25), lastActiveAt: null })])).toEqual({ level: 'high', inactiveDays: 25 });
  });
  it('nhiều khoá: lấy lần học gần nhất ở bất kỳ khoá nào', () => {
    expect(assessRisk(now, [en({ lastActiveAt: ago(90) }), en({ lastActiveAt: ago(2) })])).toEqual({ level: 'ok', inactiveDays: 2 });
  });
  it('nhiều khoá: vừa ghi danh thêm khoá thì không còn tính là vắng', () => {
    expect(assessRisk(now, [en({ lastActiveAt: ago(40) }), en({ enrolledAt: ago(1), lastActiveAt: null })])).toEqual({ level: 'ok', inactiveDays: 1 });
  });
  it('nhiều khoá: chỉ done khi xong hết', () => {
    const done = en({ completedAt: ago(30), lastActiveAt: ago(30) });
    expect(assessRisk(now, [done, done]).level).toBe('done');
    expect(assessRisk(now, [done, en({ lastActiveAt: ago(50) })]).level).toBe('high');
  });
});

describe('needsNudge', () => {
  const active = new Date('2026-12-01T00:00:00Z');
  it('chỉ đếm trong 7 ngày đầu sau mốc 21 ngày', () => {
    expect([21, 22, 28, 29, 211].map((d) => needsNudge(d, null, active))).toEqual([false, true, true, false, false]);
  });
  it('đã nhắc sau lần vào học cuối → không đếm; nhắc từ trước lần vào học cuối → vẫn đếm', () => {
    expect(needsNudge(23, new Date('2026-12-10T00:00:00Z'), active)).toBe(false);
    expect(needsNudge(23, new Date('2026-11-20T00:00:00Z'), active)).toBe(true);
    expect(needsNudge(23, new Date('2026-11-20T00:00:00Z'), null)).toBe(false);
  });
});
