import type { PrismaClient } from '@prisma/client';
import { HOUR, addMs, int, minDate, type Rng } from './rng.ts';

// Bài video kế tiếp của người đang học dở khoá → dòng item_progress chưa xong, dừng ở vị trí dở.

const MIN = 60_000;

export type OpenProgress = { enrollmentId: string; itemId: string; lastPositionSec: number; createdAt: Date };

export function planWatching(
  rng: Rng,
  a: {
    now: Date;
    courses: readonly { id: string; items: readonly { id: string; durationSec: number }[] }[];
    enrollments: readonly { id: string; courseId: string; completedAt: Date | null; lastAccessedAt: Date | null }[];
    progress: readonly { enrollmentId: string; itemId: string }[];
  },
): OpenProgress[] {
  const latest = addMs(a.now, -HOUR);
  const itemsOf = new Map(a.courses.map((c) => [c.id, c.items]));
  const done = new Set(a.progress.map((p) => `${p.enrollmentId}|${p.itemId}`));
  return a.enrollments.flatMap((e) => {
    if (e.completedAt || !e.lastAccessedAt) return [];
    const next = itemsOf.get(e.courseId)?.find((x) => !done.has(`${e.id}|${x.id}`));
    if (!next || next.durationSec <= 0) return [];
    return [{
      enrollmentId: e.id,
      itemId: next.id,
      lastPositionSec: Math.max(1, Math.round(next.durationSec * (0.1 + rng() * 0.7))),
      createdAt: minDate(latest, addMs(e.lastAccessedAt, int(rng, 5, 60) * MIN)),
    }];
  });
}

export const writeWatching = (prisma: PrismaClient, open: OpenProgress[]) => prisma.itemProgress.createMany({ data: open });
