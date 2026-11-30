// back-end/prisma/seed-learners/plan.ts
// Học viên giả lập ghi danh theo lộ trình nghề + topic tiên quyết, để gợi ý "khoá hay được học cùng" có tín hiệu. Thuần: không DB.
import type { Occupation } from '@prisma/client';
import { v7 as uuidv7 } from 'uuid';
import type { SeedUser } from '../seed-demo/data/types.ts';
import { DEM, HO, TEN } from '../seed-demo/showcase.ts';
import { DAY, HOUR, int, pick, type Rng } from '../seed-demo/rng.ts';
import { type CfCatalog, makeEnrollments } from '../cf-eval/simulate.ts';

export const LEARNER_DOMAIN = 'learners.aolumi.test';
export type LearnerCourse = { id: string; instructorId: string; priceAmount: number; publishedAt: Date; items: { id: string; durationSec: number }[] };

// Ghi danh rải từ 330 ngày trước tới 2 ngày trước; khoảng 2 ngày cuối chừa chỗ cho việc đẩy lùi 1h/khoá bên dưới.
const FROM_DAYS = 330;
const TO_DAYS = 2;

export function planLearners(
  a: { catalog: CfCatalog; occupationNames: readonly Occupation[]; courses: ReadonlyMap<string, LearnerCourse>; now: Date; n: number },
  rng: Rng,
) {
  const raw = makeEnrollments(a.catalog, a.n, rng);
  // Co giãn "ngày thứ N" của bộ sinh vào cửa sổ thật thay vì kẹp từng giá trị: kẹp làm nhiều khoá của một học viên
  // trùng giờ và đảo thứ tự học, trong khi phép đo giữ lại khoá cuối cùng cần đúng thứ tự đó.
  const maxAt = raw.reduce((m, e) => Math.max(m, e.at), 1);
  const from = a.now.getTime() - FROM_DAYS * DAY;
  const span = (FROM_DAYS - TO_DAYS) * DAY;
  const prev = new Map<string, number>();
  const enrollments = raw.map((e) => {
    const course = a.courses.get(e.courseId)!;
    const t = Math.max(from + (e.at / maxAt) * span, course.publishedAt.getTime() + HOUR, (prev.get(e.userId) ?? -Infinity) + HOUR);
    prev.set(e.userId, t);
    return {
      id: uuidv7(), userId: e.userId, courseId: e.courseId, course, at: new Date(t),
      orderId: null as string | null, progressPct: 0, completedAt: null as Date | null,
      lastItemId: null as string | null, lastAccessedAt: null as Date | null,
    };
  });

  // Bộ sinh trả ghi danh theo từng học viên, thứ tự tăng dần → bản ghi đầu tiên là ghi danh sớm nhất.
  const occOf = new Map(raw.map((e) => [e.userId, e.occ]));
  const firstAt = new Map<string, number>();
  for (const e of enrollments) if (!firstAt.has(e.userId)) firstAt.set(e.userId, e.at.getTime());
  const users = [...firstAt].map(([key, t], i) => ({
    key,
    user: {
      name: `${pick(rng, HO)} ${pick(rng, DEM)} ${pick(rng, TEN)}`,
      email: `learner-${String(i + 1).padStart(4, '0')}@${LEARNER_DOMAIN}`,
      occupation: a.occupationNames[occOf.get(key)!],
      level: 'beginner',
      targetTopics: [], // topic quan tâm suy từ nghề
      createdAt: new Date(t - int(rng, 1, 14) * DAY),
    } satisfies SeedUser & { createdAt: Date },
  }));
  return { users, enrollments };
}
