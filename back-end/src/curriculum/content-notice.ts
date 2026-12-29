import type { Notification, Prisma } from '@prisma/client';
import { groupBy } from '../analytics/helpers.js';

type Course = { id: string; slug: string; title: string };
type Item = { id: string; title: string };
type Change = { added: string[]; updated: string[] }; // id bài giảng

export function mergeChange({ added, updated }: Change, itemId: string, kind: keyof Change): Change {
  if (added.includes(itemId) || (kind === 'updated' && updated.includes(itemId))) return { added, updated };
  return kind === 'added' ? { added: [...added, itemId], updated } : { added, updated: [...updated, itemId] };
}

// item = bài vừa đổi, chỉ dùng khi thông báo mới gồm đúng một bài.
export function noticeOf(course: Omit<Course, 'id'>, item: Item, { added, updated }: Change) {
  const title = `Khoá học ${course.title} có nội dung mới`;
  if (added.length + updated.length === 1) {
    return {
      title,
      body: added.length ? `Bài giảng mới: "${item.title}"` : `Bài "${item.title}" vừa được cập nhật nội dung`,
      link: `/learn/${course.slug}/lecture/${item.id}`,
    };
  }
  const parts = [
    added.length && `${added.length} bài giảng mới`,
    updated.length && `${updated.length} bài được cập nhật nội dung`,
  ];
  return { title, body: parts.filter(Boolean).join(', '), link: `/learn/${course.slug}` };
}

// Bài mới → mọi học viên của khoá; thay nội dung → chỉ người đã học bài đó. Ai còn thông báo chưa đọc của khoá thì
// cộng dồn vào đó. Trả về các thông báo vừa tạo để nơi gọi đẩy realtime sau commit.
export async function notifyContentChange(
  tx: Prisma.TransactionClient,
  course: Course,
  instructorId: string,
  item: Item,
  kind: keyof Change,
): Promise<Notification[]> {
  const learners = await tx.enrollment.findMany({
    where: {
      courseId: course.id,
      userId: { not: instructorId },
      ...(kind === 'updated' && { progress: { some: { itemId: item.id } } }),
    },
    select: { userId: true },
  });
  if (!learners.length) return [];
  const userIds = learners.map((l) => l.userId);
  const unread = await tx.notification.findMany({
    where: { userId: { in: userIds }, type: 'course_update', readAt: null, data: { path: ['courseId'], equals: course.id } },
    select: { id: true, userId: true, data: true },
  });
  const payload = (change: Change) => ({ ...noticeOf(course, item, change), data: { courseId: course.id, ...change } });

  // Phần lớn học viên có cùng nội dung chưa đọc → một câu cho mỗi nhóm.
  for (const same of groupBy(unread, (n) => JSON.stringify(n.data)).values()) {
    await tx.notification.updateMany({
      where: { id: { in: same.map((n) => n.id) } },
      data: { ...payload(mergeChange(same[0].data as Change, item.id, kind)), createdAt: new Date() },
    });
  }
  const merged = new Set(unread.map((n) => n.userId));
  const fresh = payload(mergeChange({ added: [], updated: [] }, item.id, kind));
  return tx.notification.createManyAndReturn({
    data: userIds.filter((id) => !merged.has(id)).map((userId) => ({ userId, type: 'course_update' as const, ...fresh })),
  });
}
