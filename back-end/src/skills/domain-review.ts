import type { Prisma } from '@prisma/client';
import { weakDomains } from './skill-elo.js';

const REVIEW_ATTEMPTS = 3;

// Giới hạn theo từng topic ở DB. Khi xem lịch sử, chỉ dùng dữ liệu đến lượt đang xem.
export async function domainReviews(
  db: Prisma.TransactionClient,
  userId: string,
  through?: { topicId: string; startedAt: Date; id: string },
) {
  const where: Prisma.SkillAttemptWhereInput = {
    userId,
    status: { in: ['submitted', 'expired'] },
    answers: { some: { answeredAt: { not: null } } },
    ...(through && {
      OR: [
        { startedAt: { lt: through.startedAt } },
        { startedAt: through.startedAt, id: { lte: through.id } },
      ],
    }),
  };
  const topics = await db.topic.findMany({
    where: { id: through?.topicId, skillAttempts: { some: where } },
    select: {
      id: true,
      skillAttempts: {
        where,
        orderBy: [{ startedAt: 'desc' }, { id: 'desc' }],
        take: REVIEW_ATTEMPTS,
        select: {
          answers: {
            where: { answeredAt: { not: null } },
            orderBy: { position: 'asc' },
            select: { isCorrect: true, userRatingBefore: true, questionRatingBefore: true, question: { select: { domainId: true } } },
          },
        },
      },
    },
  });
  return topics.map(({ id, skillAttempts }) => ({
    topicId: id,
    attempts: skillAttempts.length,
    weak: weakDomains(skillAttempts.flatMap(({ answers }) => answers.flatMap((a) => {
      if (a.isCorrect === null || a.userRatingBefore === null || a.questionRatingBefore === null) return [];
      return [{ domainId: a.question.domainId, correct: a.isCorrect, userRating: a.userRatingBefore, questionRating: a.questionRatingBefore }];
    }))),
  }));
}
