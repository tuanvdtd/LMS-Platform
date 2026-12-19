import type { Prisma } from '@prisma/client';
import type { PrismaService } from '../infra/prisma.service.js';

// Chủ khoá xem trước khoá của mình như học viên: chưa có ghi danh thì tạo một bản.
// Không qua thanh toán → enrollmentCount (số học viên) không đổi.
// Gọi SAU khi tra ghi danh thường không thấy và bài/khoá đã chắc tồn tại (404 trước 403, bài sai không sinh ghi danh).
// Trả null khi người gọi không phải chủ khoá.
export async function ownerEnrollment<S extends Prisma.EnrollmentSelect>(
  prisma: PrismaService,
  slug: string,
  userId: string,
  select?: S,
) {
  const course = await prisma.course.findUnique({ where: { slug }, select: { id: true, instructorId: true } });
  if (!course || course.instructorId !== userId) return null;
  // skipDuplicates: 2 request đầu tiên song song không đụng unique (userId, courseId).
  await prisma.enrollment.createMany({ data: [{ userId, courseId: course.id }], skipDuplicates: true });
  return prisma.enrollment.findFirst({
    where: { userId, courseId: course.id },
    select: { id: true, ...select } as S & { id: true },
  });
}

// Gọi trong cùng transaction, sau khi thêm / xoá ghi danh. Bỏ qua ghi danh xem trước của chủ khoá.
// Khoá dòng ở lệnh riêng: lệnh đếm phía sau mới thấy ghi danh của transaction vừa nhả khoá.
// NO KEY UPDATE vì INSERT ghi danh đã giữ KEY SHARE trên courses; FOR UPDATE sẽ deadlock khi 2 người cùng mua.
export async function recountStudents(tx: Prisma.TransactionClient, courseIds: string[]) {
  await tx.$queryRaw`SELECT id::text AS id FROM courses WHERE id = ANY(${courseIds}::uuid[]) ORDER BY id FOR NO KEY UPDATE`;
  await tx.$executeRaw`
    UPDATE courses c SET "enrollmentCount" =
      (SELECT COUNT(*) FROM enrollments e WHERE e."courseId" = c.id AND e."userId" <> c."instructorId")
    WHERE c.id = ANY(${courseIds}::uuid[])`;
}
