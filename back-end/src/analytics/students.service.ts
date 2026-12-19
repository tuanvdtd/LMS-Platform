import { Injectable } from '@nestjs/common';
import type { Notification } from '@prisma/client';
import { fold } from '../catalog/search-index.js';
import { tooManyRequests } from '../common/http.js';
import { isGuid } from '../common/zod.pipe.js';
import { PrismaService } from '../infra/prisma.service.js';
import { RedisService, rateLimit } from '../infra/redis.js';
import { TX_OPTIONS } from '../instructor-courses/instructor-courses.service.js';
import { MailService } from '../mail/mail.service.js';
import { NotificationsGateway } from '../notifications/notifications.gateway.js';
import { AnalyticsCoursesService, studentNotFound } from './analytics-courses.service.js';
import { STUDENT_PAGE_SIZE, type NudgeInput, type StudentsQuery } from './analytics.schemas.js';
import { VERDICTS } from './exercise-stats.js';
import { activeCounts, activeDaysWeekly } from './activity.js';
import { groupBy, r1 } from './helpers.js';
import { assessRisk, lastSeen } from './risk.js';
import { vnWeeks, vnWindow } from './vn-time.js';

export const NUDGE_COOLDOWN_DAYS = 7;
const DAY = 86_400_000;
const TIMELINE_LIMIT = 8;
const CHART_WEEKS = 12;
const LEVEL_ORDER = { high: 0, watch: 1, ok: 2, new: 3, done: 4 } as const;

type CourseRow = {
  courseId: string;
  courseTitle: string;
  enrolledAt: Date;
  progressPct: number;
  lastActiveAt: Date | null;
  completedAt: Date | null;
  lastItem: { id: string; title: string } | null;
  quiz: { attempted: number; avgFirstPct: number | null };
  code: { passed: number; total: number };
  items: { done: number; total: number };
};
// courses[0] là khoá học gần nhất: danh sách hiện và sắp xếp theo khoá này.
type SortRow = { courses: CourseRow[]; risk: { level: keyof typeof LEVEL_ORDER; inactiveDays: number } };
const newestEnrollment = (s: SortRow) => Math.max(...s.courses.map((c) => c.enrolledAt.getTime()));
const STUDENT_ORDER: Record<StudentsQuery['sort'], (a: SortRow, b: SortRow) => number> = {
  priority: (a, b) => LEVEL_ORDER[a.risk.level] - LEVEL_ORDER[b.risk.level] || a.risk.inactiveDays - b.risk.inactiveDays,
  inactive: (a, b) => b.risk.inactiveDays - a.risk.inactiveDays,
  progress: (a, b) => a.courses[0].progressPct - b.courses[0].progressPct,
  quiz: (a, b) => (a.courses[0].quiz.avgFirstPct ?? Infinity) - (b.courses[0].quiz.avgFirstPct ?? Infinity),
  recent: (a, b) => newestEnrollment(b) - newestEnrollment(a),
};

// Tên gọi = từ cuối của họ tên ("Nguyễn Thị Mai" → "Mai"); {ten} trong lời nhắn thay theo từng học viên.
export const givenName = (name: string) => name.trim().split(/\s+/).at(-1) ?? name;
export const personalize = (message: string, name: string) => message.replaceAll('{ten}', givenName(name));

type TimelineEvent = { at: Date; courseTitle: string } & (
  | { kind: 'enrolled' }
  | { kind: 'lecture_completed'; title: string }
  | { kind: 'quiz'; title: string; scorePct: number; passed: boolean; attemptNo: number }
  | { kind: 'submission'; title: string; status: string; score: number }
  | { kind: 'nudge'; nudgeKind: 'reminder' | 'encourage' }
);

// Học viên của một khoá hoặc của mọi khoá (courseId bỏ trống). Không có email, không có điểm kỹ năng Elo từng người.
// ponytail: trả từng trang nhưng gom và xếp cả danh sách mỗi lần gọi; vài nghìn người trở lên thì đưa phần gom vào SQL.
@Injectable()
export class StudentsAnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly courses: AnalyticsCoursesService,
    private readonly redis: RedisService,
    private readonly mail: MailService,
    private readonly notifications: NotificationsGateway,
  ) {}

  async list(courseId: string | undefined, instructorId: string, { level, sort, page, q }: StudentsQuery) {
    const courses = await this.courses.scope(courseId, instructorId);
    const ids = courses.map((c) => c.id);
    const [everyone, active] = await Promise.all([this.people(courses, instructorId), activeCounts(this.prisma, ids, vnWindow(7, new Date()))]);
    const term = fold(q);
    const students = term ? everyone.filter((s) => fold(s.name).includes(term)) : everyone;
    const enrollments = everyone.flatMap((s) => s.courses);
    const count = (l: keyof typeof LEVEL_ORDER) => everyone.filter((s) => s.risk.level === l).length;
    const counts = { all: students.length, high: 0, watch: 0, ok: 0, new: 0, done: 0 };
    for (const s of students) counts[s.risk.level]++;
    const filtered = (level === 'all' ? students : students.filter((s) => s.risk.level === level)).sort(STUDENT_ORDER[sort]);
    const pageCount = Math.max(1, Math.ceil(filtered.length / STUDENT_PAGE_SIZE));
    const current = Math.min(page, pageCount);
    return {
      summary: {
        enrolled: everyone.length,
        active7d: active.total,
        high: count('high'),
        watch: count('watch'),
        enrollments: { done: enrollments.filter((e) => e.completedAt).length, total: enrollments.length },
      },
      counts,
      page: current,
      pageSize: STUDENT_PAGE_SIZE,
      total: filtered.length,
      students: filtered.slice((current - 1) * STUDENT_PAGE_SIZE, current * STUDENT_PAGE_SIZE),
    };
  }

  async detail(courseId: string | undefined, userId: string, instructorId: string) {
    const courses = await this.courses.scope(courseId, instructorId);
    if (!isGuid(userId) || userId === instructorId) throw studentNotFound();
    const ids = courses.map((c) => c.id);
    const inScope = { in: ids };
    const weeks = vnWeeks(new Date(), CHART_WEEKS);
    const title = new Map(courses.map((c) => [c.id, c.title]));
    const [enrollments, attempts, submissions, nudges, activeDays] = await Promise.all([
      this.prisma.enrollment.findMany({
        where: { userId, courseId: inScope },
        select: {
          courseId: true,
          createdAt: true,
          progress: {
            where: { completedAt: { not: null }, item: { type: 'lecture' } },
            select: { completedAt: true, item: { select: { title: true } } },
          },
        },
      }),
      this.prisma.quizAttempt.findMany({
        where: { userId, status: 'submitted', quiz: { courseId: inScope } },
        select: { submittedAt: true, scorePct: true, passed: true, attemptNo: true, quiz: { select: { courseId: true, item: { select: { title: true } } } } },
      }),
      this.prisma.submission.findMany({
        where: { userId, status: { in: [...VERDICTS] }, exercise: { courseId: inScope } },
        select: { submittedAt: true, status: true, score: true, exercise: { select: { courseId: true, item: { select: { title: true } } } } },
      }),
      this.prisma.courseNudge.findMany({ where: { courseId: inScope, userId }, select: { courseId: true, createdAt: true, kind: true } }),
      activeDaysWeekly(this.prisma, ids, userId, new Date(`${weeks[0]}T00:00:00+07:00`)),
    ]);
    if (!enrollments.length) throw studentNotFound();
    const of = (id: string) => title.get(id)!;
    const timeline: TimelineEvent[] = [
      ...enrollments.map((e) => ({ at: e.createdAt, courseTitle: of(e.courseId), kind: 'enrolled' as const })),
      ...enrollments.flatMap((e) =>
        e.progress.map((p) => ({ at: p.completedAt!, courseTitle: of(e.courseId), kind: 'lecture_completed' as const, title: p.item.title })),
      ),
      ...attempts.map((a) => ({
        at: a.submittedAt!,
        courseTitle: of(a.quiz.courseId),
        kind: 'quiz' as const,
        title: a.quiz.item.title,
        scorePct: Number(a.scorePct ?? 0),
        passed: a.passed ?? false,
        attemptNo: a.attemptNo,
      })),
      ...submissions.map((s) => ({
        at: s.submittedAt,
        courseTitle: of(s.exercise.courseId),
        kind: 'submission' as const,
        title: s.exercise.item.title,
        status: s.status,
        score: s.score,
      })),
      ...nudges.map((n) => ({ at: n.createdAt, courseTitle: of(n.courseId), kind: 'nudge' as const, nudgeKind: n.kind })),
    ]
      .sort((a, b) => b.at.getTime() - a.at.getTime())
      .slice(0, TIMELINE_LIMIT);
    return { timeline, weekly: weeks.map((weekStart) => ({ weekStart, days: activeDays.get(weekStart) ?? 0 })) };
  }

  // Nhắc học viên: thông báo trong app + email. Mỗi học viên ≤ 1 lần / 7 ngày trong phạm vi đang xem; người đã xong / ngoài khoá bị bỏ qua.
  // Phạm vi nhiều khoá thì nhắc về khoá chưa xong mà học viên học gần nhất.
  async nudge(courseId: string | undefined, instructor: { id: string; name: string }, { userIds, kind, message }: NudgeInput) {
    if (!(await rateLimit(this.redis, `rl:nudge:${instructor.id}`, 20, 3600))) throw tooManyRequests();
    const courses = await this.courses.scope(courseId, instructor.id);
    const inScope = { in: courses.map((c) => c.id) };
    const since = new Date(Date.now() - NUDGE_COOLDOWN_DAYS * DAY);
    const [enrollments, recent] = await Promise.all([
      this.prisma.enrollment.findMany({
        where: { courseId: inScope, userId: { in: userIds.filter((id) => id !== instructor.id) } },
        select: { userId: true, courseId: true, createdAt: true, lastAccessedAt: true, completedAt: true, user: { select: { name: true, email: true } } },
      }),
      this.prisma.courseNudge.findMany({
        where: { courseId: inScope, userId: { in: userIds }, createdAt: { gte: since } },
        select: { userId: true },
      }),
    ]);
    const courseOf = new Map(courses.map((c) => [c.id, c]));
    const byUser = groupBy(enrollments, (e) => e.userId);
    const recentIds = new Set(recent.map((r) => r.userId));
    const skipped: { userId: string; reason: 'not_enrolled' | 'completed' | 'recent' }[] = [];
    const targets: typeof enrollments = [];
    const seen = (e: (typeof enrollments)[number]) => lastSeen({ enrolledAt: e.createdAt, lastActiveAt: e.lastAccessedAt, completedAt: null });
    for (const id of userIds) {
      const mine = byUser.get(id);
      const open = mine?.filter((e) => !e.completedAt).sort((a, b) => seen(b) - seen(a))[0];
      if (!mine) skipped.push({ userId: id, reason: 'not_enrolled' });
      else if (!open) skipped.push({ userId: id, reason: 'completed' });
      else if (recentIds.has(id)) skipped.push({ userId: id, reason: 'recent' });
      else targets.push(open);
    }
    // ponytail: hai yêu cầu song song có thể cùng qua kiểm 7 ngày (nhắc trùng 1 lần); cần chặn tuyệt đối thì khoá theo (khoá, học viên).
    const sent = await this.prisma.$transaction(async (tx) => {
      const out: { userId: string; email: string; text: string; course: (typeof courses)[number]; notification: Notification }[] = [];
      for (const t of targets) {
        const course = courseOf.get(t.courseId)!;
        const text = personalize(message, t.user.name);
        const nudge = await tx.courseNudge.create({ data: { courseId: course.id, instructorId: instructor.id, userId: t.userId, kind, message: text } });
        const notification = await tx.notification.create({
          data: {
            userId: t.userId,
            type: 'course_nudge',
            title: `${instructor.name} nhắn bạn về khoá ${course.title}`,
            body: text,
            link: `/learn/${course.slug}`,
            data: { courseId: course.id, nudgeId: nudge.id },
          },
        });
        out.push({ userId: t.userId, email: t.user.email, text, course, notification });
      }
      return out;
    }, TX_OPTIONS);
    // Đẩy sau commit (như QaService). sendCourseNudge không bao giờ throw.
    for (const s of sent) {
      this.notifications.push(s.notification);
      void this.mail.sendCourseNudge(s.email, { instructorName: instructor.name, courseTitle: s.course.title, courseSlug: s.course.slug, kind, message: s.text });
    }
    return { sent: sent.map((s) => s.userId), skipped };
  }

  // Mỗi học viên một dòng, gồm mọi khoá trong phạm vi (học gần nhất lên đầu); giảng viên không tính là học viên.
  async people(courses: { id: string; title: string }[], instructorId: string) {
    if (!courses.length) return [];
    const now = new Date();
    const ids = courses.map((c) => c.id);
    const title = new Map(courses.map((c) => [c.id, c.title]));
    const [enrollments, quizRows, passedRows, exerciseCounts, itemCounts, doneRows, nudgeRows] = await Promise.all([
      this.prisma.enrollment.findMany({
        where: { courseId: { in: ids }, userId: { not: instructorId } },
        select: {
          id: true,
          courseId: true,
          userId: true,
          createdAt: true,
          progressPct: true,
          lastAccessedAt: true,
          completedAt: true,
          lastItem: { select: { id: true, title: true } },
          user: { select: { name: true, image: true } },
          orderId: true,
        },
      }),
      // Điểm trung bình các lượt nộp sớm nhất của mỗi (học viên, quiz).
      this.prisma.$queryRaw<{ courseId: string; userId: string; attempted: number; avgFirstPct: number | null }[]>`
        SELECT f."courseId", f."userId", COUNT(*)::int AS attempted, AVG(f."scorePct")::float8 AS "avgFirstPct"
        FROM (
          SELECT DISTINCT ON (a."userId", a."quizId") q."courseId", a."userId", a."scorePct"
          FROM quiz_attempts a JOIN quizzes q ON q.id = a."quizId"
          WHERE q."courseId" = ANY(${ids}::uuid[]) AND a.status = 'submitted'
          ORDER BY a."userId", a."quizId", a."attemptNo"
        ) f
        GROUP BY f."courseId", f."userId"`,
      this.prisma.$queryRaw<{ courseId: string; userId: string; passed: number }[]>`
        SELECT e."courseId", s."userId", COUNT(DISTINCT s."exerciseId")::int AS passed
        FROM submissions s JOIN exercises e ON e.id = s."exerciseId"
        WHERE e."courseId" = ANY(${ids}::uuid[]) AND s.status = 'accepted'
        GROUP BY e."courseId", s."userId"`,
      this.prisma.exercise.groupBy({ by: ['courseId'], where: { courseId: { in: ids }, item: { isPublished: true } }, _count: { _all: true } }),
      this.prisma.curriculumItem.groupBy({ by: ['courseId'], where: { courseId: { in: ids }, isPublished: true }, _count: { _all: true } }),
      this.prisma.$queryRaw<{ enrollmentId: string; done: number }[]>`
        SELECT p."enrollmentId", COUNT(*)::int AS done
        FROM item_progress p JOIN curriculum_items i ON i.id = p."itemId"
        WHERE i."courseId" = ANY(${ids}::uuid[]) AND i."isPublished" AND p."completedAt" IS NOT NULL
        GROUP BY p."enrollmentId"`,
      this.prisma.$queryRaw<{ userId: string; kind: 'reminder' | 'encourage'; createdAt: Date }[]>`
        SELECT DISTINCT ON ("userId") "userId", kind::text AS kind, "createdAt"
        FROM course_nudges WHERE "courseId" = ANY(${ids}::uuid[])
        ORDER BY "userId", "createdAt" DESC`,
    ]);
    const key = (r: { courseId: string; userId: string }) => `${r.courseId}/${r.userId}`;
    const quizzes = new Map(quizRows.map((q) => [key(q), q]));
    const passed = new Map(passedRows.map((p) => [key(p), p.passed]));
    const exercises = new Map(exerciseCounts.map((c) => [c.courseId, c._count._all]));
    const items = new Map(itemCounts.map((c) => [c.courseId, c._count._all]));
    const done = new Map(doneRows.map((d) => [d.enrollmentId, d.done]));
    const nudges = new Map(nudgeRows.map((n) => [n.userId, n]));
    return [...groupBy(enrollments, (e) => e.userId)].map(([userId, mine]) => {
      const rows: CourseRow[] = mine
        .map((e) => ({
          courseId: e.courseId,
          courseTitle: title.get(e.courseId)!,
          enrolledAt: e.createdAt,
          progressPct: Number(e.progressPct),
          lastActiveAt: e.lastAccessedAt,
          completedAt: e.completedAt,
          lastItem: e.lastItem,
          quiz: { attempted: quizzes.get(key(e))?.attempted ?? 0, avgFirstPct: r1(quizzes.get(key(e))?.avgFirstPct ?? null) },
          code: { passed: passed.get(key(e)) ?? 0, total: exercises.get(e.courseId) ?? 0 },
          items: { done: done.get(e.id) ?? 0, total: items.get(e.courseId) ?? 0 },
        }))
        .sort((a, b) => lastSeen(b) - lastSeen(a));
      const nudge = nudges.get(userId);
      return {
        userId,
        name: mine[0].user.name,
        image: mine[0].user.image,
        canMessage: mine.some((e) => e.orderId !== null),
        lastActiveAt: rows[0].lastActiveAt,
        risk: assessRisk(now, rows),
        lastNudge: nudge
          ? { at: nudge.createdAt, kind: nudge.kind, returned: rows.some((r) => !!r.lastActiveAt && r.lastActiveAt > nudge.createdAt) }
          : null,
        courses: rows,
      };
    });
  }
}
