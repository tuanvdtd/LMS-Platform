import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { type AttemptStatus, Prisma } from '@prisma/client';
import { isGuid } from '../common/zod.pipe.js';
import { PrismaService } from '../infra/prisma.service.js';
import { seededShuffle } from '../quiz/grading.js';
import { courseCandidates } from '../recommendations/course-candidates.js';
import { domainReviews } from './domain-review.js';
import { ancestors, rankGapCourses } from '../recommendations/recommend-rules.js';
import { buildRoadmap, frameSlugs } from './roadmap.js';
import * as elo from './skill-elo.js';
import type { AnswerInput } from './skills.schemas.js';

type Db = Prisma.TransactionClient | PrismaService;

const topicNotFound = () =>
  new NotFoundException({ statusCode: 404, code: 'SKILL_TOPIC_NOT_FOUND', message: 'Topic này chưa có bài đánh giá' });
const attemptNotFound = () =>
  new NotFoundException({ statusCode: 404, code: 'SKILL_ATTEMPT_NOT_FOUND', message: 'Không tìm thấy lượt làm bài' });
const staleQuestion = () =>
  new ConflictException({ statusCode: 409, code: 'SKILL_STALE_QUESTION', message: 'Câu hỏi đã thay đổi, vui lòng tải lại bài' });

type TopicRef = { slug: string; name: string };
export type AttemptState =
  | {
      state: 'question'; attemptId: string; topic: TopicRef; position: number; total: number; deadlineAt: string; now: string;
      question: { id: string; type: 'single_choice' | 'multiple_choice'; stem: string; options: { id: string; content: string }[] };
    }
  | {
      state: 'result'; attemptId: string; topic: TopicRef; status: 'submitted' | 'expired'; startedAt: string; finishedAt: string;
      ratingBefore: number | null; ratingAfter: number; answered: number; correct: number;
      reviewAttempts: number;
      weakDomains: { id: string; name: string; correct: number; answered: number; courses: { slug: string; title: string }[] }[];
      items: { position: number; stem: string; domain: string | null; isCorrect: boolean | null; skipped: boolean }[];
    };

// Học viên làm bài đánh giá kỹ năng. Không @Roles: mọi user đăng nhập (staff bị AuthGuard chặn như route học viên khác).
@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  async overview(userId: string) {
    await this.closeExpired(this.prisma, userId);
    const [counts, user, graph] = await Promise.all([
      this.prisma.skillQuestion.groupBy({ by: ['topicId'], where: { archivedAt: null }, _count: { _all: true } }),
      this.prisma.user.findUniqueOrThrow({
        where: { id: userId },
        select: {
          occupation: true, level: true,
          targetTopics: { orderBy: [{ createdAt: 'asc' }, { topic: { name: 'asc' } }], select: { topicId: true } },
        },
      }),
      // Toàn bộ đồ thị tiên quyết: vài chục cạnh, duyệt trong bộ nhớ.
      this.prisma.topic.findMany({ where: { prerequisites: { some: {} } }, select: { id: true, prerequisites: { select: { id: true } } } }),
    ]);
    const { targetTopics, ...profile } = user;
    const followed = targetTopics.map((t) => t.topicId);
    const open = counts.filter((c) => c._count._all >= elo.MIN_ACTIVE_QUESTIONS).map((c) => c.topicId);
    const isOpen = new Set(open);
    const prereqs = new Map(graph.map((t) => [t.id, t.prerequisites.map((p) => p.id)]));
    const [rows, skills, attempts] = await Promise.all([
      this.prisma.topic.findMany({
        where: {
          OR: [
            { id: { in: [...open, ...followed, ...followed.flatMap((id) => ancestors(id, prereqs))] } },
            { slug: { in: frameSlugs(profile.occupation) } },
          ],
        },
        orderBy: { name: 'asc' },
        select: {
          id: true, slug: true, name: true,
          categories: { orderBy: { position: 'asc' }, take: 1, select: { category: { select: { name: true } } } },
          skillDomains: { orderBy: { position: 'asc' }, select: { name: true } },
          _count: { select: { courses: { where: { course: { status: 'published' } } } } },
        },
      }),
      this.prisma.userTopicSkill.findMany({ where: { userId, topicId: { in: open } } }),
      this.prisma.skillAttempt.findMany({
        where: { userId, topicId: { in: open } },
        orderBy: { startedAt: 'asc' },
        select: {
          id: true, topicId: true, status: true, startedAt: true, finishedAt: true, ratingAfter: true, ratingBefore: true,
          _count: { select: { answers: { where: { answeredAt: { not: null } } } } },
        },
      }),
    ]);
    const known = new Set(rows.map((t) => t.id));
    const now = Date.now();
    const skillOf = new Map(skills.map((s) => [s.topicId, s]));
    return {
      profile,
      followedTopicIds: followed,
      roadmap: buildRoadmap({ occupation: profile.occupation, followed, ids: new Map(rows.map((t) => [t.slug, t.id])), prereqs }),
      // Có trong lộ trình hoặc đang theo dõi nhưng chưa đủ câu hỏi để mở bài đánh giá.
      untestedTopics: rows.filter((t) => !isOpen.has(t.id)).map((t) => ({ id: t.id, slug: t.slug, name: t.name, courseCount: t._count.courses })),
      topics: rows.filter((t) => isOpen.has(t.id)).map((t) => {
        const s = skillOf.get(t.id);
        const next = s ? elo.nextAvailableAt(s.lastStartedAt) : null;
        // Đang làm dở: báo số liệu từ trước lượt này, không lộ đúng/sai từng câu qua điểm đổi theo câu.
        const cur = attempts.find((a) => a.topicId === t.id && a.status === 'in_progress');
        const last = attempts.findLast((a) => a.topicId === t.id && a.status !== 'in_progress' && a._count.answers > 0);
        return {
          id: t.id, slug: t.slug, name: t.name, category: t.categories[0]?.category.name ?? null, courseCount: t._count.courses,
          domains: t.skillDomains.map((d) => d.name),
          rating: s ? elo.visibleRating(s, cur) : null,
          answerCount: s ? s.answerCount - (cur?._count.answers ?? 0) : 0,
          nextAvailableAt: next && next.getTime() > now ? next.toISOString() : null,
          inProgressAttemptId: cur?.id ?? null,
          lastAttemptId: last?.id ?? null,
        };
      }),
      history: attempts
        .filter((a) => a.status !== 'in_progress' && a._count.answers > 0)
        .map((a) => ({ topicId: a.topicId, at: a.finishedAt!.toISOString(), rating: Math.round(a.ratingAfter!) })),
      edges: rows.flatMap((t) => (prereqs.get(t.id) ?? []).filter((p) => known.has(p)).map((p) => ({ topicId: t.id, requiresId: p }))),
    };
  }

  async start(userId: string, topicSlug: string): Promise<AttemptState> {
    const topic = await this.prisma.topic.findUnique({ where: { slug: topicSlug }, select: { id: true } });
    if (!topic) throw topicNotFound();
    const active = await this.prisma.skillQuestion.count({ where: { topicId: topic.id, archivedAt: null } });
    if (active < elo.MIN_ACTIVE_QUESTIONS) throw topicNotFound();
    let attemptId: string;
    try {
      attemptId = await this.prisma.$transaction(async (tx) => {
        await this.closeExpired(tx, userId, topic.id);
        const current = await tx.skillAttempt.findFirst({
          where: { userId, topicId: topic.id, status: 'in_progress' }, select: { id: true },
        });
        if (current) return current.id;
        const key = { userId_topicId: { userId, topicId: topic.id } };
        const skill = await tx.userTopicSkill.findUnique({ where: key });
        if (skill) {
          const next = elo.nextAvailableAt(skill.lastStartedAt);
          if (next.getTime() > Date.now()) {
            throw new ConflictException({
              statusCode: 409, code: 'SKILL_COOLDOWN', message: 'Bạn vừa hoàn thành bài này, vui lòng quay lại sau', nextAvailableAt: next.toISOString(),
            });
          }
        }
        const rating = skill?.rating ?? elo.START_RATING;
        const startedAt = new Date();
        await tx.userTopicSkill.upsert({
          where: key, create: { userId, topicId: topic.id, rating, lastStartedAt: startedAt }, update: { lastStartedAt: startedAt },
        });
        const attempt = await tx.skillAttempt.create({
          data: { userId, topicId: topic.id, ratingBefore: rating, startedAt }, select: { id: true },
        });
        await this.serveNext(tx, attempt.id, userId, topic.id, rating, 1);
        return attempt.id;
      });
    } catch (e) {
      // 2 request song song: uq_skill_attempt_in_progress / PK user_topic_skills chặn request sau → trả lượt của request trước.
      const isRace = e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002';
      const winner = isRace
        ? await this.prisma.skillAttempt.findFirst({ where: { userId, topicId: topic.id, status: 'in_progress' }, select: { id: true } })
        : null;
      if (!winner) throw e;
      attemptId = winner.id;
    }
    return this.state(userId, attemptId);
  }

  async get(userId: string, attemptId: string): Promise<AttemptState> {
    const a = isGuid(attemptId)
      ? await this.prisma.skillAttempt.findFirst({ where: { id: attemptId, userId }, select: { id: true, status: true, startedAt: true } })
      : null;
    if (!a) throw attemptNotFound();
    // Xem sau hạn → đóng ngay (không chờ grace: grace chỉ để nhận câu gửi sát hạn).
    if (a.status === 'in_progress' && Date.now() > elo.deadlineOf(a.startedAt).getTime()) await this.finish(this.prisma, a.id, 'expired');
    return this.state(userId, attemptId);
  }

  async answer(userId: string, attemptId: string, body: AnswerInput): Promise<AttemptState> {
    if (!isGuid(attemptId)) throw attemptNotFound();
    await this.prisma.$transaction(async (tx) => {
      // Khoá dòng lượt trước khi đọc status: GET/overview đóng lượt hết hạn ngoài tx, không khoá thì có thể đóng khi câu
      // trả lời trong grace chưa commit → ratingAfter thiếu câu đó. Có khoá, finish bên ngoài chờ rồi updateMany (lọc status) 0 dòng.
      await tx.$queryRaw`SELECT id FROM skill_attempts WHERE id = ${attemptId}::uuid AND "userId" = ${userId}::uuid FOR UPDATE`;
      const attempt = await tx.skillAttempt.findFirst({
        where: { id: attemptId, userId }, select: { id: true, topicId: true, status: true, startedAt: true },
      });
      if (!attempt) throw attemptNotFound();
      if (attempt.status !== 'in_progress') return; // đã xong → trả kết quả
      const deadline = elo.deadlineOf(attempt.startedAt).getTime();
      if (Date.now() > deadline + elo.GRACE_MS) return this.finish(tx, attempt.id, 'expired'); // câu này không tính

      const current = await tx.skillAnswer.findFirst({
        where: { attemptId, answeredAt: null },
        select: {
          id: true, position: true,
          question: { select: { id: true, rating: true, answerCount: true, options: { select: { id: true, isCorrect: true } } } },
        },
      });
      if (!current || current.question.id !== body.questionId) throw staleQuestion();
      const ids = new Set(current.question.options.map((o) => o.id));
      if (!body.optionIds.every((id) => ids.has(id))) {
        throw new BadRequestException({ statusCode: 400, code: 'SKILL_BAD_OPTION', message: 'Đáp án không hợp lệ' });
      }

      const key = { userId_topicId: { userId, topicId: attempt.topicId } };
      const skill = await tx.userTopicSkill.findUniqueOrThrow({ where: key });
      const q = current.question;
      const correct = elo.isCorrectAnswer(q.options, body.optionIds);
      const r = elo.rate(skill.rating, q.rating, correct, skill.answerCount, q.answerCount);
      // answeredAt IS NULL: gửi đôi → request sau 0 dòng → 409.
      const { count } = await tx.skillAnswer.updateMany({
        where: { id: current.id, answeredAt: null },
        data: {
          answeredAt: new Date(), selectedOptionIds: [...new Set(body.optionIds)], isCorrect: correct, skipped: !body.optionIds.length,
          userRatingBefore: skill.rating, userRatingAfter: r.user, questionRatingBefore: q.rating, questionRatingAfter: r.question,
        },
      });
      if (!count) throw staleQuestion();
      await tx.userTopicSkill.update({ where: key, data: { rating: r.user, answerCount: { increment: 1 } } });
      // ponytail: delta tính từ R vừa đọc; 2 người trả lời cùng câu đúng cùng lúc thì lệch nhỏ — cần chính xác thì SELECT … FOR UPDATE.
      await tx.skillQuestion.update({
        where: { id: q.id },
        data: { rating: { increment: r.question - q.rating }, answerCount: { increment: 1 }, correctCount: { increment: correct ? 1 : 0 } },
      });

      if (Date.now() > deadline) return this.finish(tx, attempt.id, 'expired'); // trả lời trong grace: tính câu này rồi đóng
      const more =
        current.position < elo.QUESTIONS_PER_ATTEMPT &&
        (await this.serveNext(tx, attempt.id, userId, attempt.topicId, r.user, current.position + 1));
      if (!more) await this.finish(tx, attempt.id, 'submitted');
    });
    return this.state(userId, attemptId);
  }

  // Phát câu kế tiếp = tạo dòng skill_answers chưa trả lời. false = hết câu để phát.
  private async serveNext(db: Db, attemptId: string, userId: string, topicId: string, rUser: number, position: number) {
    const [questions, seen, inAttempt] = await Promise.all([
      db.skillQuestion.findMany({ where: { topicId, archivedAt: null }, select: { id: true, rating: true, domainId: true } }),
      db.skillAnswer.groupBy({ by: ['questionId'], where: { attempt: { userId, topicId } }, _max: { servedAt: true } }),
      db.skillAnswer.findMany({ where: { attemptId }, select: { questionId: true, question: { select: { domainId: true } } } }),
    ]);
    const lastSeen = new Map(seen.map((s) => [s.questionId, s._max.servedAt!.getTime()]));
    const used = new Set(inAttempt.map((a) => a.questionId));
    const id = elo.pickNext(
      rUser,
      questions.filter((q) => !used.has(q.id)).map((q) => ({ ...q, lastSeenAt: lastSeen.get(q.id) ?? null })),
      inAttempt.map((a) => a.question.domainId),
      Math.random,
    );
    if (!id) return false;
    await db.skillAnswer.create({ data: { attemptId, questionId: id, position } });
    return true;
  }

  // Đóng lười lượt quá hạn ở mọi lối vào (khỏi cần cron).
  private async closeExpired(db: Db, userId: string, topicId?: string) {
    const stale = await db.skillAttempt.findMany({
      where: { userId, status: 'in_progress', startedAt: { lt: new Date(Date.now() - elo.TIME_LIMIT_MS) }, ...(topicId && { topicId }) },
      select: { id: true },
    });
    for (const a of stale) await this.finish(db, a.id, 'expired');
  }

  // ratingAfter = R sau câu trả lời cuối; chưa trả lời câu nào thì = ratingBefore. Lọc theo status → gọi lặp vô hại.
  private async finish(db: Db, attemptId: string, status: Exclude<AttemptStatus, 'in_progress'>) {
    const [attempt, last] = await Promise.all([
      db.skillAttempt.findUniqueOrThrow({ where: { id: attemptId }, select: { ratingBefore: true, startedAt: true } }),
      db.skillAnswer.findFirst({
        where: { attemptId, answeredAt: { not: null } }, orderBy: { position: 'desc' }, select: { userRatingAfter: true },
      }),
    ]);
    await db.skillAttempt.updateMany({
      where: { id: attemptId, status: 'in_progress' },
      // Hết giờ: ghi mốc hạn chứ không phải lúc đóng lười (khỏi lệch ngày lịch sử / thời lượng).
      data: { status, finishedAt: status === 'expired' ? elo.deadlineOf(attempt.startedAt) : new Date(), ratingAfter: last?.userRatingAfter ?? attempt.ratingBefore },
    });
  }

  private async state(userId: string, attemptId: string): Promise<AttemptState> {
    const a = await this.prisma.skillAttempt.findFirstOrThrow({
      where: { id: attemptId, userId },
      select: {
        id: true, topicId: true, status: true, startedAt: true, finishedAt: true, ratingBefore: true, ratingAfter: true,
        topic: { select: { slug: true, name: true } },
        answers: {
          orderBy: { position: 'asc' },
          select: {
            position: true, answeredAt: true, isCorrect: true, skipped: true,
            question: {
              select: {
                id: true, type: true, stem: true, domain: { select: { name: true } }, options: { orderBy: { position: 'asc' }, select: { id: true, content: true } },
              },
            },
          },
        },
      },
    });
    if (a.status === 'in_progress') {
      const cur = a.answers.find((x) => !x.answeredAt);
      if (!cur) {
        // Không xảy ra (lượt mở luôn có câu đang hiện) — đóng cho khỏi kẹt.
        await this.finish(this.prisma, a.id, 'submitted');
        return this.state(userId, attemptId);
      }
      return {
        state: 'question', attemptId: a.id, topic: a.topic, position: cur.position, total: elo.QUESTIONS_PER_ATTEMPT,
        deadlineAt: elo.deadlineOf(a.startedAt).toISOString(), now: new Date().toISOString(),
        // Xáo đáp án theo seed attemptId + questionId → F5 vẫn cùng thứ tự (như quiz).
        question: {
          id: cur.question.id, type: cur.question.type, stem: cur.question.stem,
          options: seededShuffle(cur.question.options, a.id + cur.question.id),
        },
      };
    }
    const answered = a.answers.filter((x) => x.answeredAt);
    const [prior, reviews] = await Promise.all([
      this.prisma.skillAnswer.count({
        where: { answeredAt: { not: null }, attempt: { userId, topicId: a.topicId, startedAt: { lt: a.startedAt } } },
      }),
      answered.length ? domainReviews(this.prisma, userId, a) : [],
    ]);
    const review = reviews[0];
    const weak = review?.weak ?? [];
    const ids = weak.map((d) => d.domainId);
    const [domains, courses] = await Promise.all([
      ids.length ? this.prisma.skillDomain.findMany({
        where: { id: { in: ids }, topicId: a.topicId }, select: { id: true, name: true },
      }) : [],
      ids.length ? courseCandidates(this.prisma, userId, [a.topicId], ids) : [],
    ]);
    const ratingAfter = Math.round(a.ratingAfter!);
    const ranked = rankGapCourses(courses, a.topicId, ratingAfter, domains);
    return {
      state: 'result', attemptId: a.id, topic: a.topic, status: a.status as 'submitted' | 'expired',
      startedAt: a.startedAt.toISOString(), finishedAt: a.finishedAt!.toISOString(),
      ratingBefore: prior > 0 ? Math.round(a.ratingBefore) : null, ratingAfter, // null = lần đo đầu, điểm xuất phát không phải kết quả
      answered: answered.length, correct: answered.filter((x) => x.isCorrect).length,
      reviewAttempts: review?.attempts ?? 0,
      weakDomains: weak.flatMap(({ domainId, correct, answered: n }) => {
        const d = domains.find((x) => x.id === domainId);
        if (!d) return [];
        const picks = ranked.filter((x) => x.c.domainIds.includes(domainId)).slice(0, 2)
          .map(({ c }) => ({ slug: c.slug, title: c.title }));
        return [{ id: d.id, name: d.name, correct, answered: n, courses: picks }];
      }),
      items: a.answers.map((x) => ({ position: x.position, stem: x.question.stem, domain: x.question.domain?.name ?? null, isCorrect: x.answeredAt ? x.isCorrect : null, skipped: x.skipped })),
    };
  }
}
