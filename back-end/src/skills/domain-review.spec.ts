import { vi } from 'vitest';
import type { PrismaService } from '../infra/prisma.service.js';
import { domainReviews } from './domain-review.js';
import { SkillsService } from './skills.service.js';

const answer = (isCorrect: boolean, domainId = 'join') => ({
  isCorrect, question: { domainId }, userRatingBefore: 1200, questionRatingBefore: 1200,
});
const attempts = (flags: boolean[]) => flags.map((correct) => ({ answers: [answer(correct)] }));
const id = '032b14ce-416a-4dfc-a7f7-0e6b665f4b63';
const startedAt = new Date('2026-12-01T10:00:00Z');
const course = (slug: string, level: string, ratingAvg: number, domainId = 'join') => ({
  id: slug, slug, title: slug, level, ratingAvg, priceAmount: 0,
  topics: [{ topicId: 'sql', isPrimary: true }], domains: [{ domainId }],
});

describe('gợi ý ôn tập', () => {
  it('trang chủ giới hạn ba lượt đã kết thúc có trả lời cho từng topic của đúng học viên', async () => {
    const findMany = vi.fn().mockResolvedValue([
      { id: 'sql', skillAttempts: attempts([true, false, false]) },
      { id: 'js', skillAttempts: attempts([true]) },
    ]);
    const result = await domainReviews({ topic: { findMany } } as unknown as PrismaService, 'student');
    const query = findMany.mock.calls[0][0].select.skillAttempts;
    expect(query).toMatchObject({
      take: 3, orderBy: [{ startedAt: 'desc' }, { id: 'desc' }],
      where: { userId: 'student', status: { in: ['submitted', 'expired'] }, answers: { some: { answeredAt: { not: null } } } },
      select: { answers: { where: { answeredAt: { not: null } } } },
    });
    expect(query.where.OR).toBeUndefined();
    expect(result).toEqual([
      { topicId: 'sql', attempts: 3, weak: [{ domainId: 'join', answered: 3, correct: 1 }] },
      { topicId: 'js', attempts: 1, weak: [] },
    ]);
  });

  function fixture(empty = false) {
    const attempt = {
      id, topicId: 'sql', topic: { slug: 'sql', name: 'SQL' }, startedAt, finishedAt: startedAt,
      status: 'expired', ratingBefore: 1100, ratingAfter: 1120,
      answers: empty ? [] : [{ position: 1, isCorrect: true, answeredAt: startedAt, skipped: false, question: { stem: 'A', domain: { name: 'Join' } } }],
    };
    const topic = { findMany: vi.fn().mockResolvedValue([{ id: 'sql', skillAttempts: attempts([true, false, false]) }]) };
    const courses = { findMany: vi.fn().mockResolvedValue([
      course('khac', 'beginner', 5, 'tx'), course('nang-cao', 'advanced', 5),
      course('co-ban', 'beginner', 3), course('moi-muc', 'all_levels', 4),
    ]) };
    const service = new SkillsService({
      skillAttempt: { findFirst: async () => attempt, findFirstOrThrow: async () => attempt },
      skillAnswer: { count: async () => 2 }, topic, course: courses,
      skillDomain: { findMany: async () => [{ id: 'join', name: 'Join' }] },
    } as unknown as PrismaService);
    return { service, topic, courses };
  }

  it('xem bài cũ không lấy lượt sau, chỉ cộng số câu theo phần và chọn hai khoá phù hợp', async () => {
    const { service, topic, courses } = fixture();
    const result = await service.get('student', id);
    expect(topic.findMany.mock.calls[0][0]).toMatchObject({
      where: { id: 'sql' },
      select: { skillAttempts: { where: { OR: [
        { startedAt: { lt: startedAt } }, { startedAt, id: { lte: id } },
      ] } } },
    });
    expect(courses.findMany.mock.calls[0][0].where).toMatchObject({
      status: 'published', instructorId: { not: 'student' }, enrollments: { none: { userId: 'student' } },
      topics: { some: { topicId: { in: ['sql'] } } },
    });
    expect(result).toMatchObject({
      state: 'result', correct: 1, answered: 1, reviewAttempts: 3, items: [{ stem: 'A', domain: 'Join' }],
      weakDomains: [{ id: 'join', correct: 1, answered: 3, courses: [{ slug: 'moi-muc' }, { slug: 'co-ban' }] }],
    });
  });

  it('lượt hết giờ chưa trả lời không hiển thị gợi ý từ các lượt cũ', async () => {
    const { service, topic, courses } = fixture(true);
    expect(await service.get('student', id)).toMatchObject({ answered: 0, reviewAttempts: 0, weakDomains: [] });
    expect(topic.findMany).not.toHaveBeenCalled();
    expect(courses.findMany).not.toHaveBeenCalled();
  });
});
