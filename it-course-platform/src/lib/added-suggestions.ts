import { useCartStore } from '@/lib/cart-store';
import { useEnrollmentStore } from '@/lib/enrollment-store';
import { withoutSeen } from '@/lib/recommendations';
import type { CourseCard } from '@/types/catalog';

// Header tải giỏ ngay khi vào trang nên store thường đã có, chỉ phải chờ khi vừa đăng nhập xong.
// load() dùng lại request đang chạy (kể cả request add() vừa gọi) thay vì gọi thêm.
async function cartIds() {
  if (!useCartStore.getState().cart) await useCartStore.getState().load().catch(() => {});
  return useCartStore.getState().cart?.items.map((i) => i.course.id);
}

async function enrolledIds() {
  if (!useEnrollmentStore.getState().enrollments) await useEnrollmentStore.getState().load().catch(() => {});
  return useEnrollmentStore.getState().enrollments?.map((e) => e.course.id);
}

// Khoá hay được học cùng khoá vừa thêm vào giỏ, bỏ khoá người mua đã có hoặc tự dạy.
export async function addedSuggestions(courseId: string, alsoEnrolled: readonly CourseCard[], userId?: string): Promise<CourseCard[]> {
  const [inCart, enrolled] = await Promise.all([cartIds(), enrolledIds()]);
  // Không biết chắc khoá nào đã có thì thà không gợi ý còn hơn gợi ý trùng.
  if (!inCart || !enrolled) return [];
  return withoutSeen(alsoEnrolled, [courseId, ...inCart, ...enrolled]).filter((c) => c.instructor.id !== userId).slice(0, 2);
}
