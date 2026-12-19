import { Injectable } from '@nestjs/common';
import { PrismaService } from '../infra/prisma.service.js';
import { AnalyticsCoursesService } from './analytics-courses.service.js';
import { activeCounts, activeWeekly } from './activity.js';
import { isVideo, publishedItems } from './course-items.js';
import { itemCompletion, PROGRESS } from './course-progress.js';
import { groupBy, r3 } from './helpers.js';
import { vnWeekStart, vnWeeks, vnWindow } from './vn-time.js';

// Hành vi học của một khoá. Tính khi đọc.
@Injectable()
export class EngagementAnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly courses: AnalyticsCoursesService,
  ) {}

  async engagement(courseId: string, instructorId: string) {
    const course = await this.courses.owned(courseId, instructorId);
    const now = new Date();
    const w7 = vnWindow(7, now);
    const w30 = vnWindow(30, now);
    const weeks = vnWeeks(now, 12);
    const weeksFrom = new Date(Date.parse(`${weeks[0]}T00:00:00Z`) - 7 * 3_600_000);
    const [items, enrollments, completions, active, weekly] = await Promise.all([
      publishedItems(this.prisma, course.id),
      this.prisma.$queryRaw<{ id: string; createdAt: Date; completedAt: Date | null }[]>`
        SELECT e.id, e."createdAt", e."completedAt" FROM enrollments e JOIN courses c ON c.id = e."courseId"
        WHERE e."courseId" = ${course.id}::uuid AND e."userId" <> c."instructorId"`,
      this.prisma.$queryRaw<{ enrollmentId: string; itemId: string; completedAt: Date }[]>`
        SELECT p."enrollmentId", p."itemId", p."completedAt" FROM item_progress p
        JOIN enrollments e ON e.id = p."enrollmentId" JOIN courses c ON c.id = e."courseId"
        WHERE e."courseId" = ${course.id}::uuid AND e."userId" <> c."instructorId" AND p."completedAt" IS NOT NULL`,
      activeCounts(this.prisma, [course.id], w7),
      activeWeekly(this.prisma, [course.id], weeksFrom),
    ]);
    const enrolled = enrollments.length;

    const doneIn = (from: Date, to: Date) => completions.filter((c) => c.completedAt >= from && c.completedAt < to).length;

    const done = groupBy(completions, (c) => c.enrollmentId);
    const completion = itemCompletion(
      items,
      enrollments.map((e) => ({ enrolledAt: e.createdAt.getTime(), completed: new Set((done.get(e.id) ?? []).map((c) => c.itemId)) })),
      now.getTime(),
    );
    const newByWeek = groupBy(enrollments, (e) => vnWeekStart(e.createdAt));

    return {
      enrolled,
      kpis: {
        active7d: active.total,
        active7dPrev: active.totalPrev,
        itemsDone30d: doneIn(w30.from, now),
        itemsDone30dPrev: doneIn(w30.prevFrom, w30.from),
        completed: enrollments.filter((e) => e.completedAt).length,
      },
      weekly: weeks.map((weekStart, i) => ({
        weekStart, active: weekly.get(weekStart) ?? 0, newEnrollments: newByWeek.get(weekStart)?.length ?? 0, current: i === weeks.length - 1,
      })),
      progress: {
        n: completion.n, minLearners: PROGRESS.minLearners, minAgeDays: PROGRESS.minAgeDays,
        items: items.map((it, i) => ({ itemId: it.id, type: it.type, isVideo: isVideo(it), title: it.title, label: it.label, completed: r3(completion.rows[i].completed) })),
        bottleneck: completion.bottleneck && { ...completion.bottleneck, completed: r3(completion.bottleneck.completed)!, drop: r3(completion.bottleneck.drop)! },
      },
    };
  }
}
