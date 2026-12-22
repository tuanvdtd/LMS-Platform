import type { Prisma } from '@prisma/client';
import type { PrismaService } from '../infra/prisma.service.js';

type Reviewer = { id: string; role?: string | null };

// null = admin, thấy tất cả. Mảng = id danh mục cấp 2 của moderator, cùng cấp với danh mục của khoá.
// Mảng rỗng → `in: []` → không thấy gì.
export type ReviewScope = string[] | null;

// User vừa admin vừa moderator → coi là admin.
export async function reviewScopeOf(prisma: PrismaService, user: Reviewer): Promise<ReviewScope> {
  if (user.role?.split(',').includes('admin')) return null;
  const rows = await prisma.moderatorCategory.findMany({ where: { userId: user.id }, select: { categoryId: true } });
  return rows.map((r) => r.categoryId);
}

export const courseInScope = (scope: ReviewScope): Prisma.CourseWhereInput => (scope ? { categoryId: { in: scope } } : {});
