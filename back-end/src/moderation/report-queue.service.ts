import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type ReportReason } from '@prisma/client';
import { AuditLogService } from '../admin/audit-log.service.js';
import { lockState } from '../admin/user-rules.js';
import { isStaff } from '../auth/auth.js';
import { isGuid } from '../common/zod.pipe.js';
import { courseInScope, type ReviewScope } from '../course-approvals/review-scope.js';
import { PrismaService } from '../infra/prisma.service.js';
import { authorRecord, removalsPage } from './author-record.js';
import { REPORTS_PAGE_SIZE, type ModerationTarget, type ReportsQuery } from './moderation.schemas.js';
import { topReason } from './report-rules.js';

type Summary = { title: string; slug: string | null; status: string; author: { id: string; name: string } | null; removedReason: string | null; removedAt: Date | null };
const notFound = () => new NotFoundException({ statusCode: 404, code: 'TARGET_NOT_FOUND', message: 'Không tìm thấy nội dung' });
const AUTHOR = { select: { id: true, name: true } } as const;
// Bài viết không có danh mục nên moderator nào cũng thấy.
const reportsInScope = (scope: ReviewScope) =>
  scope ? Prisma.sql`AND ("targetType" <> 'course' OR "targetId" IN (SELECT id FROM courses WHERE "categoryId" = ANY(${scope}::uuid[])))` : Prisma.empty;

@Injectable()
export class ReportQueueService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogService,
  ) {}

  private async openCounts(filter: Prisma.Sql) {
    const rows = await this.prisma.$queryRaw<{ type: ModerationTarget; n: number }[]>`
      SELECT "targetType"::text AS type, COUNT(DISTINCT "targetId")::int AS n
      FROM content_reports WHERE status = 'open' AND "targetType" IN ('course', 'post') ${filter} GROUP BY "targetType"`;
    const out = { course: 0, post: 0 };
    for (const r of rows) out[r.type] = r.n;
    return out;
  }

  async list(q: ReportsQuery, scope: ReviewScope) {
    const skip = (q.page - 1) * REPORTS_PAGE_SIZE;
    const filter = reportsInScope(scope);
    const openCounts = await this.openCounts(filter);
    const page = q.tab === 'open' ? await this.openPage(q.type, skip, openCounts[q.type], filter) : await this.removedPage(q.type, skip, scope);
    return { ...page, page: q.page, pageSize: REPORTS_PAGE_SIZE, openCounts };
  }

  private async openPage(type: ModerationTarget, skip: number, total: number, filter: Prisma.Sql) {
    const where = { status: 'open' as const, targetType: type };
    // Nội dung có báo cáo "có hại" lên đầu, sau đó mới xếp theo số báo cáo và lần gần nhất.
    const groups = await this.prisma.$queryRaw<{ targetId: string; n: number; lastAt: Date }[]>`
      SELECT "targetId", COUNT(*)::int AS n, MAX("createdAt") AS "lastAt"
      FROM content_reports
      WHERE status = 'open' AND "targetType" = ${type}::"ReportTargetType" ${filter}
      GROUP BY "targetId"
      ORDER BY bool_or(reason = 'harmful') DESC, n DESC, "lastAt" DESC, "targetId"
      OFFSET ${skip} LIMIT ${REPORTS_PAGE_SIZE}`;
    const ids = groups.map((g) => g.targetId);
    const [summaries, reasons] = await Promise.all([
      this.summaries(type, ids),
      this.prisma.contentReport.findMany({ where: { ...where, targetId: { in: ids } }, select: { targetId: true, reason: true } }),
    ]);
    // ponytail: báo cáo mồ côi (đối tượng đã xoá hẳn) bị bỏ khỏi trang nên trang có thể ngắn hơn 20 dòng.
    const items = groups.flatMap((g) => {
      const s = summaries.get(g.targetId);
      if (!s) return [];
      const rs: ReportReason[] = reasons.filter((r) => r.targetId === g.targetId).map((r) => r.reason);
      return [{ targetType: type, targetId: g.targetId, ...s, reportCount: g.n, topReason: topReason(rs), lastReportedAt: g.lastAt }];
    });
    return { items, total };
  }

  private async removedPage(type: ModerationTarget, skip: number, scope: ReviewScope) {
    const args = { orderBy: { removedAt: { sort: 'desc' as const, nulls: 'last' as const } }, skip, take: REPORTS_PAGE_SIZE };
    if (type === 'course') {
      const where = { ...courseInScope(scope), status: 'unpublished' as const, removedAt: { not: null } };
      const [rows, total] = await Promise.all([
        this.prisma.course.findMany({ where, ...args, select: { id: true, title: true, slug: true, status: true, removedReason: true, removedAt: true, instructor: AUTHOR } }),
        this.prisma.course.count({ where }),
      ]);
      return { total, items: rows.map(({ id, instructor, ...s }) => this.removedRow('course', id, { ...s, author: instructor })) };
    }
    const where = { status: 'removed' as const };
    const [rows, total] = await Promise.all([
      this.prisma.post.findMany({ where, ...args, select: { id: true, title: true, slug: true, status: true, removedReason: true, removedAt: true, author: AUTHOR } }),
      this.prisma.post.count({ where }),
    ]);
    return { total, items: rows.map(({ id, ...s }) => this.removedRow('post', id, s)) };
  }

  private removedRow(type: ModerationTarget, id: string, s: Summary) {
    return { targetType: type, targetId: id, ...s, reportCount: 0, topReason: null, lastReportedAt: null };
  }

  private async summaries(type: ModerationTarget, ids: string[]): Promise<Map<string, Summary>> {
    const sel = { id: true, title: true, slug: true, status: true, removedReason: true, removedAt: true } as const;
    if (type === 'course') {
      const rows = await this.prisma.course.findMany({ where: { id: { in: ids } }, select: { ...sel, instructor: AUTHOR } });
      return new Map(rows.map(({ id, instructor, ...s }) => [id, { ...s, author: instructor }]));
    }
    const rows = await this.prisma.post.findMany({ where: { id: { in: ids } }, select: { ...sel, author: AUTHOR } });
    return new Map(rows.map(({ id, ...s }) => [id, s]));
  }

  async removals(userId: string, page: number) {
    if (!isGuid(userId)) throw notFound();
    return removalsPage(this.prisma, userId, page);
  }

  async detail(type: ModerationTarget, id: string, scope: ReviewScope) {
    if (!isGuid(id)) throw notFound();
    const AUTHOR_FULL = { select: { id: true, name: true, email: true, role: true, createdAt: true, banned: true, banReason: true, banExpires: true } } as const;
    const sel = { title: true, slug: true, status: true, removedReason: true, removedAt: true } as const;
    const t =
      type === 'course'
        ? await this.prisma.course.findFirst({ where: { ...courseInScope(scope), id }, select: { ...sel, instructor: AUTHOR_FULL } }).then((c) => c && { ...c, author: c.instructor })
        : await this.prisma.post.findUnique({ where: { id }, select: { ...sel, author: AUTHOR_FULL } });
    if (!t) throw notFound();
    const [reports, history, approval] = await Promise.all([
      this.prisma.contentReport.findMany({
        where: { targetType: type, targetId: id, status: 'open' },
        orderBy: { createdAt: 'desc' },
        take: 100,
        select: { id: true, reason: true, detail: true, createdAt: true, reporter: AUTHOR },
      }),
      this.audit.forTarget(id),
      type === 'course'
        ? this.prisma.courseApproval.findFirst({
            where: { courseId: id, status: 'approved' },
            orderBy: { reviewedAt: 'desc' },
            select: { reviewedAt: true, reviewedBy: { select: { id: true, name: true } } },
          })
        : null,
    ]);
    const a = t.author;
    const record = a && !isStaff(a.role) ? await authorRecord(this.prisma, a.id) : null;
    return {
      target: {
        targetType: type,
        targetId: id,
        title: t.title,
        slug: t.slug,
        status: t.status,
        removedReason: t.removedReason,
        removedAt: t.removedAt,
        approvedBy: approval?.reviewedBy ? { ...approval.reviewedBy, at: approval.reviewedAt } : null,
        author: a && { id: a.id, name: a.name, email: a.email, locked: lockState(a).status === 'locked', staff: isStaff(a.role), createdAt: a.createdAt, record },
      },
      reports,
      history,
    };
  }
}
