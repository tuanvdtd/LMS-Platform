// back-end/src/recommendations/recommendations.service.ts
import { Injectable } from '@nestjs/common';
import { CatalogService, type CourseCard } from '../catalog/catalog.service.js';
import { CourseEmbeddingService } from '../catalog/course-embedding.service.js';
import { CourseSimilarityService } from '../catalog/course-similarity.service.js';
import { PrismaService } from '../infra/prisma.service.js';
import { masteryPct } from '../skills/skill-elo.js';
import { GROUP_LIMIT, type GroupType, type Reason, type RecPick, recommend } from './recommend-rules.js';

const REF = { select: { id: true, slug: true, name: true } } as const;
export type RecommendedCourse = CourseCard & { reason: Reason };
export type RecommendationGroup = { type: GroupType; courses: RecommendedCourse[] };

// Gợi ý theo lỗ hổng kỹ năng đo được + khoá hay được học cùng + khoá gần nội dung khoá vừa học + topic học viên theo dõi
// + topic phổ biến của nghề. Tính mỗi lần gọi: vài query nhỏ.
@Injectable()
export class RecommendationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
    private readonly similarity: CourseSimilarityService,
    private readonly embedding: CourseEmbeddingService,
  ) {}

  async groups(userId: string): Promise<RecommendationGroup[]> {
    const [user, targetRows, skillRows, edgeRows, enrolledRows, ownRows, occupationRows] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { occupation: true, level: true } }),
      // Lưu preferences tạo lại mọi dòng cùng lúc (cùng createdAt) → thêm tên topic cho thứ tự ổn định, như PreferencesService.get.
      this.prisma.userTargetTopic.findMany({
        where: { userId },
        orderBy: [{ createdAt: 'asc' }, { topic: { name: 'asc' } }],
        select: { topicId: true },
      }),
      // answerCount = 0 là "chưa đo": rating khởi tạo không nói gì về năng lực.
      this.prisma.userTopicSkill.findMany({
        where: { userId, answerCount: { gt: 0 } },
        select: { topicId: true, rating: true },
      }),
      // Toàn bộ đồ thị tiên quyết: vài chục cạnh, duyệt trong bộ nhớ.
      this.prisma.topic.findMany({
        where: { prerequisites: { some: {} } },
        select: { id: true, prerequisites: { select: { id: true } } },
      }),
      // Khoá học gần nhất trước: phần tử đầu (không phải khoá của chính mình) là nguồn của nhóm "gần giống".
      // Khoá chưa mở bài nào (lastAccessedAt null) xếp sau, giữa chúng thì ghi danh mới trước.
      this.prisma.enrollment.findMany({
        where: { userId },
        orderBy: [{ lastAccessedAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
        select: { course: { select: { id: true, slug: true, title: true } } },
      }),
      this.prisma.course.findMany({ where: { instructorId: userId }, select: { id: true } }),
      // Cả bảng chỉ vài trăm dòng: lấy hết rồi lọc theo nghề, khỏi chờ đọc user xong mới hỏi thêm một lượt.
      this.prisma.occupationTopic.findMany({ orderBy: { position: 'asc' }, select: { occupation: true, topicId: true } }),
    ]);
    const skills = new Map(skillRows.map((r) => [r.topicId, masteryPct(r.rating)]));
    const prereqs = new Map(edgeRows.map((t) => [t.id, t.prerequisites.map((p) => p.id)]));
    const occupationTopics = occupationRows.filter((r) => r.occupation === user.occupation).map((r) => r.topicId);
    const targets = targetRows.map((r) => r.topicId);
    const related = [...new Set([...targets, ...occupationTopics, ...skills.keys()])];
    // Lý do của nhóm theo lỗ hổng nhắc cả topic tiên quyết trực tiếp chưa đo → cần tên của chúng.
    const refIds = [...new Set([...related, ...[...skills.keys()].flatMap((id) => prereqs.get(id) ?? [])])];

    const enrolled = new Map(enrolledRows.map((r) => [r.course.id, r.course]));
    // Chủ khoá được ghi danh thật khi xem trước khoá của mình → không lấy khoá tự dạy làm nguồn.
    const ownIds = ownRows.map((c) => c.id);
    const latest = enrolledRows.find((r) => !ownIds.includes(r.course.id))?.course;

    // Chưa có topic nào vẫn phải chạy phần hành vi: học viên chỉ cần đã học khoá là có gợi ý.
    const [topics, courses, similar, sameContent] = await Promise.all([
      related.length ? this.prisma.topic.findMany({ where: { id: { in: refIds } }, ...REF }) : [],
      related.length
        ? this.prisma.course.findMany({
            where: {
              status: 'published',
              instructorId: { not: userId },
              enrollments: { none: { userId } },
              topics: { some: { topicId: { in: related } } },
            },
            // ratingAvg hay hoà (mặc định 0): cố định thứ tự đầu vào để khoá ở ranh giới 8/nhóm không đổi giữa các lần tải.
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              level: true,
              ratingAvg: true,
              topics: { where: { topicId: { in: related } }, select: { topicId: true, isPrimary: true } },
            },
          })
        : [],
      // Lấy dư: nhóm lỗ hổng đứng trước có thể đã giữ một số khoá.
      this.similarity.similarTo([...enrolled.keys()], ownIds, GROUP_LIMIT * 2),
      latest ? this.embedding.similarTo(latest.id, [...enrolled.keys(), ...ownIds], GROUP_LIMIT * 2) : [],
    ]);
    const picked = recommend({
      topics: new Map(topics.map((t) => [t.id, t])),
      targets,
      occupation: user.occupation ? { value: user.occupation, topicIds: occupationTopics } : null,
      userLevel: user.level,
      courses: courses.map((c) => ({ ...c, ratingAvg: Number(c.ratingAvg) })),
      skills,
      prereqs,
      behaviorPicks: similar.map((s) => ({
        courseId: s.courseId,
        reason: { type: 'because_enrolled' as const, course: enrolled.get(s.from)! },
      })),
      contentPicks: sameContent.map((s) => ({ courseId: s.courseId, reason: { type: 'similar_content' as const, course: latest! } })),
    });
    return this.attachCards(picked);
  }

  private async attachCards(groups: { type: GroupType; picks: RecPick[] }[]): Promise<RecommendationGroup[]> {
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
