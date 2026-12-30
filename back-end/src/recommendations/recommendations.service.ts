// back-end/src/recommendations/recommendations.service.ts
import { Injectable } from '@nestjs/common';
import { CatalogService, type CourseCard } from '../catalog/catalog.service.js';
import { CourseEmbeddingService } from '../catalog/course-embedding.service.js';
import { PrismaService } from '../infra/prisma.service.js';
import { MIN_ACTIVE_QUESTIONS, visibleRating } from '../skills/skill-elo.js';
import { domainReviews } from '../skills/domain-review.js';
import { courseCandidates } from './course-candidates.js';
import {
  FIELD_SLUGS, type FieldCourse, fieldPicks, type FieldRef, GROUP_LIMIT, type GroupType, needsFields, nextTopics, type PickGroup, type Reason,
  recommend, similarPaidFirst,
} from './recommend-rules.js';

const REF = { select: { id: true, slug: true, name: true } } as const;
export type RecommendedCourse = CourseCard & { reason: Reason };
export type RecommendationGroup = { type: GroupType; courses: RecommendedCourse[] };

// Gợi ý theo lỗ hổng kỹ năng đo được + topic học tiếp được + khoá gần nội dung khoá học gần nhất + topic học viên theo dõi
// + topic phổ biến của nghề. Chưa đủ hai nhóm thì thêm khoá phổ biến theo lĩnh vực.
// Tính mỗi lần gọi: vài query nhỏ.
@Injectable()
export class RecommendationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
    private readonly embedding: CourseEmbeddingService,
  ) {}

  async groups(userId: string): Promise<RecommendationGroup[]> {
    const [user, targetRows, skillRows, openAttempts, questionCounts, attemptRows, edgeRows, enrolledRows, ownRows, occupationRows] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { occupation: true, level: true } }),
      // Dữ liệu cũ có nhiều dòng cùng createdAt → thêm tên topic cho thứ tự ổn định, như PreferencesService.get.
      this.prisma.userTargetTopic.findMany({
        where: { userId },
        orderBy: [{ createdAt: 'asc' }, { topic: { name: 'asc' } }],
        select: { topicId: true },
      }),
      this.prisma.userTopicSkill.findMany({
        where: { userId },
        select: { topicId: true, rating: true, answerCount: true, lastStartedAt: true },
      }),
      this.prisma.skillAttempt.findMany({
        where: { userId, status: 'in_progress' },
        select: { topicId: true, ratingBefore: true, _count: { select: { answers: { where: { answeredAt: { not: null } } } } } },
      }),
      this.prisma.skillQuestion.groupBy({ by: ['topicId'], where: { archivedAt: null }, _count: { _all: true } }),
      domainReviews(this.prisma, userId),
      // Toàn bộ đồ thị tiên quyết: vài chục cạnh, duyệt trong bộ nhớ.
      this.prisma.topic.findMany({
        where: { prerequisites: { some: {} } },
        select: { id: true, prerequisites: { select: { id: true } } },
      }),
      // Học gần nhất trước: khoá đầu tiên đã có tiến độ là nguồn của nhóm "gần giống".
      this.prisma.enrollment.findMany({
        where: { userId },
        orderBy: [{ lastAccessedAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
        select: { progressPct: true, course: { select: { id: true, slug: true, title: true } } },
      }),
      this.prisma.course.findMany({ where: { instructorId: userId }, select: { id: true } }),
      // Cả bảng chỉ vài trăm dòng: lấy hết rồi lọc theo nghề, khỏi chờ đọc user xong mới hỏi thêm một lượt.
      this.prisma.occupationTopic.findMany({ orderBy: { position: 'asc' }, select: { occupation: true, topicId: true } }),
    ]);
    const open = new Map(openAttempts.map((a) => [a.topicId, a]));
    const skills = new Map(
      skillRows.flatMap((r) => {
        const rating = visibleRating(r, open.get(r.topicId));
        return rating === null ? [] : [[r.topicId, rating] as const];
      }),
    );
    const prereqs = new Map(edgeRows.map((t) => [t.id, t.prerequisites.map((p) => p.id)]));
    const occupationTopics = occupationRows.filter((r) => r.occupation === user.occupation).map((r) => r.topicId);
    const targets = targetRows.map((r) => r.topicId);
    const testable = new Set(questionCounts.filter((c) => c._count._all >= MIN_ACTIVE_QUESTIONS).map((c) => c.topicId));
    const next = nextTopics(skills, prereqs, [...targets, ...occupationTopics], testable);
    const related = [...new Set([...targets, ...occupationTopics, ...skills.keys(), ...next.map((n) => n.topicId)])];
    // Lý do của nhóm theo lỗ hổng nhắc cả topic tiên quyết trực tiếp chưa đo → cần tên của chúng.
    const refIds = [...new Set([...related, ...[...skills.keys()].flatMap((id) => prereqs.get(id) ?? [])])];

    const weakIds = attemptRows.flatMap((a) => a.weak.map((d) => d.domainId));

    const enrolled = new Map(enrolledRows.map((r) => [r.course.id, r.course]));
    // Chủ khoá được ghi danh thật khi xem trước khoá của mình → không lấy khoá tự dạy làm nguồn.
    const ownIds = ownRows.map((c) => c.id);
    // Khoá 0% chưa nói gì về điều học viên quan tâm, không dùng làm lý do gợi ý.
    const latest = enrolledRows.find((r) => Number(r.progressPct) > 0 && !ownIds.includes(r.course.id))?.course;

    // Chưa có topic nào vẫn phải chạy phần hành vi: học viên chỉ cần đã học khoá là có gợi ý.
    const [topics, domains, courses, sameContent] = await Promise.all([
      related.length ? this.prisma.topic.findMany({ where: { id: { in: refIds } }, ...REF }) : [],
      weakIds.length ? this.prisma.skillDomain.findMany({ where: { id: { in: weakIds } }, select: { id: true, name: true } }) : [],
      courseCandidates(this.prisma, userId, related, weakIds),
      // Lấy dư: nhóm lỗ hổng đứng trước có thể đã giữ một số khoá.
      latest ? this.embedding.similarTo(latest.id, [...enrolled.keys(), ...ownIds], GROUP_LIMIT * 2) : [],
    ]);
    const picked = recommend({
      topics: new Map(topics.map((t) => [t.id, t])),
      targets,
      occupation: user.occupation ? { value: user.occupation, topicIds: occupationTopics } : null,
      userLevel: user.level,
      courses,
      skills,
      testable,
      lastMeasured: new Map(skillRows.map((r) => [r.topicId, r.lastStartedAt.getTime()])),
      weakDomains: new Map(attemptRows.map((w) => [w.topicId, w.weak.flatMap(({ domainId }) => domains.find((d) => d.id === domainId) ?? [])])),
      prereqs,
      contentPicks: similarPaidFirst(sameContent).map((s) => ({ courseId: s.courseId, reason: { type: 'similar_content' as const, course: latest! } })),
    });
    const fields = needsFields(picked) ? fieldPicks(await this.fieldCourses(userId), picked) : [];
    return this.attachCards(fields.length ? [...picked, { type: 'field', picks: fields }] : picked);
  }

  private async fieldCourses(userId: string): Promise<{ field: FieldRef; courses: FieldCourse[] }[]> {
    const rows = await this.prisma.course.findMany({
      where: {
        status: 'published',
        instructorId: { not: userId },
        enrollments: { none: { userId } },
        category: { OR: [{ slug: { in: FIELD_SLUGS } }, { parent: { slug: { in: FIELD_SLUGS } } }] },
      },
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true, enrollmentCount: true, priceAmount: true,
        category: { select: { slug: true, name: true, parent: { select: { slug: true, name: true } } } },
      },
    });
    return FIELD_SLUGS.flatMap((slug) => {
      const own = rows.filter((r) => r.category?.slug === slug || r.category?.parent?.slug === slug);
      const category = own[0]?.category;
      if (!category) return [];
      const field = category.slug === slug
        ? { slug, name: category.name, parentSlug: category.parent?.slug ?? null }
        : { slug, name: category.parent!.name, parentSlug: null };
      return [{ field, courses: own.map((c) => ({ id: c.id, enrollmentCount: c.enrollmentCount, paid: c.priceAmount > 0 })) }];
    });
  }

  private async attachCards(groups: PickGroup[]): Promise<RecommendationGroup[]> {
    const ids = groups.flatMap((g) => g.picks.map((p) => p.courseId));
    if (!ids.length) return [];
    const cards = new Map((await this.catalog.cardsByIds(ids)).map((c) => [c.id, c]));
    // Khoá có thể bị gỡ giữa hai query → bỏ qua thay vì trả card rỗng.
    return groups
      .map((g) => ({
        type: g.type,
        courses: g.picks.flatMap((p) => {
          const card = cards.get(p.courseId);
          return card ? [{ ...card, reason: p.reason }] : [];
        }),
      }))
      .filter((g) => g.courses.length);
  }
}
