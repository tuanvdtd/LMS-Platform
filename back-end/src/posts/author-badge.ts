import type { Prisma } from '@prisma/client';
import { isStaff } from '../auth/auth.js';

// Huy hiệu cạnh tên người viết. premium: giảng viên cao cấp (đã duyệt hồ sơ + xác minh danh tính).
export type AuthorBadge = 'admin' | 'premium' | 'instructor';

export function authorBadge(u: { role?: string | null; hasInstructorProfile: boolean; teaches: boolean }): AuthorBadge | null {
  if (isStaff(u.role)) return 'admin';
  if (u.hasInstructorProfile) return 'premium';
  return u.teaches ? 'instructor' : null;
}

// Người bình luận có thể là học viên → phải tra khoá đang xuất bản (cùng điều kiện với canWriteFrom).
export const COMMENTER_SELECT = {
  id: true,
  name: true,
  image: true,
  role: true,
  instructorProfile: { select: { userId: true } },
  courses: { where: { status: 'published' }, select: { id: true }, take: 1 },
} satisfies Prisma.UserSelect;

export const commenterBadge = (u: Prisma.UserGetPayload<{ select: typeof COMMENTER_SELECT }>) =>
  authorBadge({ role: u.role, hasInstructorProfile: !!u.instructorProfile, teaches: u.courses.length > 0 });
