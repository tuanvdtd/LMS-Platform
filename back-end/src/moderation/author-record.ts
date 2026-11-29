import type { PrismaClient } from '@prisma/client';
import { z } from 'zod';

export const REMOVALS_PAGE_SIZE = 10;
export const removalsQuery = z.object({ page: z.coerce.number().int().min(1).default(1) }).strict();
export type RemovalsQuery = z.output<typeof removalsQuery>;

export type Removal = { targetType: 'course' | 'post'; targetId: string; title: string; reason: string | null; removedAt: Date };

type Db = Pick<PrismaClient, 'course' | 'post' | 'auditLog' | 'contentReport'>;

export async function loadRemovals(db: Db, userId: string) {
  const [courses, posts] = await Promise.all([
    db.course.findMany({ where: { instructorId: userId }, select: { id: true, title: true } }),
    db.post.findMany({ where: { authorId: userId }, select: { id: true, title: true } }),
  ]);
  const meta = new Map<string, { type: 'course' | 'post'; title: string }>([
    ...courses.map((c) => [c.id, { type: 'course' as const, title: c.title }] as const),
    ...posts.map((p) => [p.id, { type: 'post' as const, title: p.title }] as const),
  ]);
  const logs = await db.auditLog.findMany({
    where: { action: { in: ['course_remove', 'post_remove'] }, targetId: { in: [...meta.keys()] } },
    orderBy: { createdAt: 'desc' },
    select: { targetId: true, data: true, createdAt: true },
  });
  // ponytail: gộp trong bộ nhớ, đủ khi một tác giả có vài chục lần gỡ; nhiều hơn thì DISTINCT ON ("targetId") + LIMIT/OFFSET ở SQL.
  const latest = new Map<string, Removal>();
  for (const l of logs) {
    if (latest.has(l.targetId)) continue;
    const m = meta.get(l.targetId)!;
    const reason = (l.data as { reason?: unknown } | null)?.reason;
    latest.set(l.targetId, { targetType: m.type, targetId: l.targetId, title: m.title, reason: typeof reason === 'string' ? reason : null, removedAt: l.createdAt });
  }
  return { removals: [...latest.values()], ids: [...meta.keys()] };
}

export async function removalsPage(db: Db, userId: string, page: number) {
  const { removals: all } = await loadRemovals(db, userId);
  const skip = (page - 1) * REMOVALS_PAGE_SIZE;
  return { items: all.slice(skip, skip + REMOVALS_PAGE_SIZE), total: all.length, page, pageSize: REMOVALS_PAGE_SIZE };
}

export async function authorRecord(db: Db, userId: string) {
  const [{ removals: all, ids }, locks] = await Promise.all([
    loadRemovals(db, userId),
    db.auditLog.aggregate({ where: { action: 'user_lock', targetId: userId }, _count: { _all: true }, _max: { createdAt: true } }),
  ]);
  const reports = await db.contentReport.findMany({ where: { targetId: { in: ids } }, select: { reporterId: true, status: true } });
  const by = (s: string) => reports.filter((r) => r.status === s).length;
  return {
    removed: { course: all.filter((r) => r.targetType === 'course').length, post: all.filter((r) => r.targetType === 'post').length },
    reports: { total: reports.length, reporters: new Set(reports.map((r) => r.reporterId)).size, open: by('open'), resolved: by('resolved'), dismissed: by('dismissed') },
    locks: { count: locks._count._all, lastAt: locks._max.createdAt },
  };
}
