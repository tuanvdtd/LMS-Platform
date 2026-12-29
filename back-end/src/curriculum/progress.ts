import type { Prisma } from '@prisma/client';
import { issueCertificate } from '../certificates/issue.js';

// Hoàn thành item (bài giảng tick tay / hết video, quiz đạt, bài code accepted) + tính lại tiến độ khoá;
// khoá hoàn thành mà chưa có chứng chỉ thì cấp luôn và trả mã số chứng chỉ. Giữ mốc hoàn thành đầu tiên của item.
export async function completeItem(
  tx: Prisma.TransactionClient,
  enrollmentId: string,
  courseId: string,
  itemId: string,
  now: Date,
): Promise<string | null> {
  const courseDoneAt = await lockEnrollment(tx, enrollmentId);
  const key = { enrollmentId, itemId };
  await tx.itemProgress.upsert({ where: { enrollmentId_itemId: key }, create: { ...key, completedAt: now }, update: {} });
  await tx.itemProgress.updateMany({ where: { ...key, completedAt: null }, data: { completedAt: now } });
  const done = await recalcEnrollment(tx, enrollmentId, courseId, courseDoneAt, now, courseDoneAt);
  return done ? issueCertificate(tx, enrollmentId, now) : null;
}

// Bỏ hoàn thành (học viên tự bỏ tick bài giảng). Item chưa xong / chưa có dòng → chỉ tính lại, không lỗi.
// Không cấp chứng chỉ ở đường này dù lần tính lại có làm khoá thành hoàn thành: hàm không trả gì cho nơi gọi
// nên học viên sẽ không được báo; lần hoàn thành bài kế tiếp sẽ cấp.
export async function uncompleteItem(tx: Prisma.TransactionClient, enrollmentId: string, courseId: string, itemId: string) {
  const courseDoneAt = await lockEnrollment(tx, enrollmentId);
  await tx.itemProgress.updateMany({ where: { enrollmentId, itemId }, data: { completedAt: null } });
  await recalcEnrollment(tx, enrollmentId, courseId, courseDoneAt, new Date(), null);
}

// Khoá dòng enrollment: 2 item đổi trạng thái song song không ghi đè progressPct/completedAt của nhau.
async function lockEnrollment(tx: Prisma.TransactionClient, enrollmentId: string) {
  const [row] = await tx.$queryRaw<{ completedAt: Date | null }[]>`
    SELECT "completedAt" FROM enrollments WHERE id = ${enrollmentId}::uuid FOR UPDATE`;
  return row?.completedAt ?? null;
}

// % = item đã xong / item đã xuất bản. Đủ → giữ mốc hoàn thành cũ nếu có; chưa đủ → ghi unfinishedAt:
// xong khoá rồi giảng viên mới thêm bài thì học tiếp vẫn là đã hoàn thành, chỉ tự bỏ tick mới gỡ.
// Trả về khoá có đang hoàn thành không (khoá không có item nào thì không tính là hoàn thành).
async function recalcEnrollment(
  tx: Prisma.TransactionClient,
  enrollmentId: string,
  courseId: string,
  courseDoneAt: Date | null,
  now: Date,
  unfinishedAt: Date | null,
): Promise<boolean> {
  const [done, total] = await Promise.all([
    tx.itemProgress.count({ where: { enrollmentId, completedAt: { not: null }, item: { isPublished: true } } }),
    tx.curriculumItem.count({ where: { courseId, isPublished: true } }),
  ]);
  await tx.enrollment.update({
    where: { id: enrollmentId },
    data: {
      progressPct: total ? Math.round((done / total) * 10_000) / 100 : 0,
      completedAt: done >= total ? (courseDoneAt ?? now) : unfinishedAt,
    },
  });
  return total > 0 && done >= total;
}
