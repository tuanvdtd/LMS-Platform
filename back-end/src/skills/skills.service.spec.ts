import { vi } from 'vitest';
import type { PrismaService } from '../infra/prisma.service.js';
import { SkillsService } from './skills.service.js';

const at = (day: number) => new Date(Date.UTC(2026, 11, day));
const attempt = (id: string, topicId: string, day: number, status: string, answers: number) => ({
  id, topicId, status, startedAt: at(day), finishedAt: status === 'in_progress' ? null : at(day),
  ratingBefore: 1200, ratingAfter: status === 'in_progress' ? null : 1250, _count: { answers },
});

function overview(attempts: ReturnType<typeof attempt>[]) {
  const topic = (id: string, domains: string[]) => ({
    id, slug: id, name: id, categories: [], _count: { courses: 1 }, skillDomains: domains.map((name) => ({ name })),
  });
  const prisma = {
    skillQuestion: { groupBy: async () => ['js', 'git'].map((topicId) => ({ topicId, _count: { _all: 60 } })) },
    user: { findUniqueOrThrow: async () => ({ occupation: null, level: null, targetTopics: [] }) },
    topic: { findMany: vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([topic('js', ['Types', 'Async']), topic('git', [])]) },
    userTopicSkill: { findMany: async () => [] },
    skillAttempt: { findMany: vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce(attempts) },
  };
  return new SkillsService(prisma as unknown as PrismaService).overview('student');
}

describe('hồ sơ năng lực', () => {
  it('kèm tên các phần của topic; topic chưa chia phần thì rỗng', async () => {
    const { topics } = await overview([]);
    expect(topics.map((t) => [t.id, t.domains])).toEqual([['js', ['Types', 'Async']], ['git', []]]);
  });

  it('lastAttemptId là lượt có kết quả gần nhất: bỏ lượt đang làm và lượt hết giờ chưa trả lời câu nào', async () => {
    const { topics } = await overview([
      attempt('cu', 'js', 1, 'submitted', 20),
      attempt('moi', 'js', 3, 'expired', 4),
      attempt('trong', 'js', 5, 'expired', 0),
      attempt('dang-lam', 'js', 7, 'in_progress', 2),
    ]);
    expect(topics.map((t) => [t.id, t.lastAttemptId])).toEqual([['js', 'moi'], ['git', null]]);
  });
});
