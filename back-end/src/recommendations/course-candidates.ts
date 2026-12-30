import type { Prisma } from '@prisma/client';

// Trang chủ và trang kết quả dùng cùng điều kiện hiển thị và thứ tự khi bằng điểm.
export async function courseCandidates(db: Prisma.TransactionClient, userId: string, topicIds: string[], weakIds: string[]) {
  if (!topicIds.length) return [];
  const courses = await db.course.findMany({
    where: {
      status: 'published',
      instructorId: { not: userId },
      enrollments: { none: { userId } },
      topics: { some: { topicId: { in: topicIds } } },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    select: {
      id: true, slug: true, title: true, level: true, ratingAvg: true, priceAmount: true,
      topics: { where: { topicId: { in: topicIds } }, select: { topicId: true, isPrimary: true } },
      domains: { where: { domainId: { in: weakIds } }, select: { domainId: true } },
    },
  });
  return courses.map(({ priceAmount, domains, ratingAvg, ...c }) => ({
    ...c, ratingAvg: Number(ratingAvg), paid: priceAmount > 0, domainIds: domains.map((d) => d.domainId),
  }));
}
