// back-end/src/catalog/catalog.service.ts
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { activeCoupons } from '../coupons/active-coupons.js';
import { videoUrl } from '../assets/assets.service.js';
import { isGuid } from '../common/zod.pipe.js';
import { StorageService } from '../infra/storage.service.js';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../infra/prisma.service.js';
import type { ListCoursesQuery } from './catalog.schemas.js';
import { CourseEmbeddingService } from './course-embedding.service.js';
import { CourseSimilarityService } from './course-similarity.service.js';
import { SearchIndexService } from './search-index.js';

// Xem thử được ngay = lecture video có asset ready; dùng chung cho curriculum() và preview() để không lệch nhau.
const canPreview = (i: {
  isPreview: boolean;
  type: string;
  lectureKind: string | null;
  videoAsset: { status: string } | null;
}) => i.isPreview && i.type === 'lecture' && i.lectureKind === 'video' && i.videoAsset?.status === 'ready';

// Card khoá public. Chỉ liệt kê trường được phép lộ ra ngoài.
export const CARD_SELECT = {
  id: true,
  slug: true,
  title: true,
  subtitle: true,
  thumbnailUrl: true,
  priceAmount: true,
  currency: true,
  level: true,
  ratingAvg: true,
  ratingCount: true,
  enrollmentCount: true,
  instructor: { select: { id: true, name: true } },
} satisfies Prisma.CourseSelect;
type CardRow = Prisma.CourseGetPayload<{ select: typeof CARD_SELECT }>;
export type CourseCard = Omit<CardRow, 'ratingAvg'> & {
  ratingAvg: number;
  lectureCount: number;
  totalDurationSec: number;
  exerciseCount: number;
  quizCount: number;
};

const ORDER: Record<Exclude<ListCoursesQuery['sort'], 'relevance' | undefined>, Prisma.CourseOrderByWithRelationInput[]> = {
  newest: [{ publishedAt: 'desc' }, { id: 'desc' }],
  popular: [{ enrollmentCount: 'desc' }, { publishedAt: 'desc' }, { id: 'desc' }],
  price_asc: [{ priceAmount: 'asc' }, { publishedAt: 'desc' }, { id: 'desc' }],
  price_desc: [{ priceAmount: 'desc' }, { publishedAt: 'desc' }, { id: 'desc' }],
};

const courseNotFound = () =>
  new NotFoundException({ statusCode: 404, code: 'COURSE_NOT_FOUND', message: 'Không tìm thấy khoá học' });

// Điều kiện của từng nhóm lọc, tách riêng để đếm số khoá cho một nhóm thì bỏ được chính nhóm đó.
const filterWhere = (q: ListCoursesQuery) =>
  ({
    level: q.level ? { level: { in: q.level } } : {},
    price: q.price ? { priceAmount: q.price === 'free' ? 0 : { gt: 0 } } : {},
    lang: q.lang ? { language: q.lang } : {},
  }) satisfies Record<string, Prisma.CourseWhereInput>;

@Injectable()
export class CatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly search: SearchIndexService,
    private readonly similarity: CourseSimilarityService,
    private readonly embedding: CourseEmbeddingService,
  ) {}

  async list(q: ListCoursesQuery) {
    const empty = { items: [] as CourseCard[], total: 0, page: q.page, limit: q.limit, topic: null };
    const where: Prisma.CourseWhereInput = { status: 'published' };
    if (q.category) {
      // Taxonomy 2 cấp: category cấp 1 gồm chính nó + các con.
      const c = await this.prisma.category.findUnique({
        where: { slug: q.category },
        select: { id: true, children: { select: { id: true } } },
      });
      if (!c) return empty;
      where.categoryId = { in: [c.id, ...c.children.map((x) => x.id)] };
    }
    let topic: { slug: string; name: string } | null = null;
    if (q.topic) {
      const t = await this.prisma.topic.findUnique({ where: { slug: q.topic }, select: { id: true, slug: true, name: true } });
      if (!t) return empty;
      topic = { slug: t.slug, name: t.name };
      where.topics = { some: { topicId: t.id } };
    }
    const skip = (q.page - 1) * q.limit;
    const sort = q.sort ?? (q.q ? 'relevance' : 'newest');
    const ranked = q.q ? await this.search.courseIds(q.q) : undefined;
    if (ranked) where.id = { in: ranked };
    const filters = filterWhere(q);
    const meta = { page: q.page, limit: q.limit, topic, ...(q.facets && { facets: await this.facets(where, filters) }) };
    Object.assign(where, ...Object.values(filters));

    if (sort !== 'relevance' || !ranked) {
      const [total, rows] = await Promise.all([
        this.prisma.course.count({ where }),
        this.prisma.course.findMany({
          where,
          select: CARD_SELECT,
          orderBy: ORDER[sort === 'relevance' ? 'newest' : sort],
          skip,
          take: q.limit,
        }),
      ]);
      return { items: await this.toCards(rows), total, ...meta };
    }

    // Thứ hạng nằm ở chỉ mục, không ở DB. Chỉ mục chỉ chứa khoá published nên không lọc thêm thì dùng thẳng,
    // đỡ một lượt hỏi DB; có lọc thì hỏi DB khoá nào qua lọc rồi giữ thứ tự hạng.
    const rank = new Map(ranked.map((id, i) => [id, i]));
    const byRank = (a: string, b: string) => rank.get(a)! - rank.get(b)!;
    const ids = q.level || q.price || q.lang || q.category || q.topic
      ? (await this.prisma.course.findMany({ where, select: { id: true } })).map((r) => r.id).sort(byRank)
      : ranked;
    return { items: await this.cardsByIds(ids.slice(skip, skip + q.limit)), total: ids.length, ...meta };
  }

  // Mỗi nhóm bỏ chính bộ lọc của nó và giữ các nhóm còn lại, để số của một lựa chọn đúng bằng số khoá sau khi bấm.
  private async facets(scope: Prisma.CourseWhereInput, { level, price, lang }: ReturnType<typeof filterWhere>) {
    const _count = { _all: true } as const;
    const [levels, prices, langs] = await Promise.all([
      this.prisma.course.groupBy({ by: ['level'], where: { ...scope, ...price, ...lang }, _count }),
      this.prisma.course.groupBy({ by: ['priceAmount'], where: { ...scope, ...level, ...lang }, _count }),
      this.prisma.course.groupBy({ by: ['language'], where: { ...scope, ...level, ...price }, _count }),
    ]);
    const byPrice = { free: 0, paid: 0 };
    for (const p of prices) byPrice[p.priceAmount === 0 ? 'free' : 'paid'] += p._count._all;
    return {
      level: Object.fromEntries(levels.filter((l) => l.level).map((l) => [l.level, l._count._all])),
      price: byPrice,
      lang: { vi: 0, en: 0, ...Object.fromEntries(langs.map((l) => [l.language, l._count._all])) },
    };
  }

  // Card theo danh sách id, giữ đúng thứ tự truyền vào; khoá không còn published thì bỏ.
  async cardsByIds(ids: string[]): Promise<CourseCard[]> {
    if (!ids.length) return [];
    // Thống kê chỉ cần id → hỏi song song với card, đỡ một lượt qua mạng tới DB.
    const [rows, stats] = await Promise.all([
      this.prisma.course.findMany({ where: { status: 'published', id: { in: ids } }, select: CARD_SELECT }),
      this.cardStats(ids),
    ]);
    const rank = new Map(ids.map((id, i) => [id, i]));
    rows.sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
    return this.withStats(rows, stats);
  }

  async toCards(rows: CardRow[]): Promise<CourseCard[]> {
    if (!rows.length) return [];
    return this.withStats(rows, await this.cardStats(rows.map((r) => r.id)));
  }

  // lectureCount/totalDurationSec trên bảng courses chưa ai ghi → tính lúc đọc.
  private cardStats(ids: string[]) {
    return this.prisma.curriculumItem.groupBy({
      by: ['courseId', 'type'],
      where: { courseId: { in: ids }, isPublished: true },
      _count: { _all: true },
      _sum: { durationSec: true },
    });
  }

  // quizCount gộp quiz + practice_test: cả hai đều chấm tự động.
  private withStats(rows: CardRow[], stats: Awaited<ReturnType<CatalogService['cardStats']>>): CourseCard[] {
    const count = (id: string, ...types: string[]) =>
      stats.filter((s) => s.courseId === id && types.includes(s.type)).reduce((n, s) => n + s._count._all, 0);
    return rows.map((r) => ({
      ...r,
      ratingAvg: Number(r.ratingAvg),
      lectureCount: count(r.id, 'lecture'),
      totalDurationSec: stats.find((s) => s.courseId === r.id && s.type === 'lecture')?._sum.durationSec ?? 0,
      exerciseCount: count(r.id, 'coding_exercise'),
      quizCount: count(r.id, 'quiz', 'practice_test'),
    }));
  }

  async detail(slug: string) {
    const c = await this.prisma.course.findFirst({
      where: { slug, status: 'published' },
      select: {
        ...CARD_SELECT,
        description: true,
        language: true,
        learningObjectives: true,
        requirements: true,
        targetAudience: true,
        promoVideoUrl: true,
        publishedAt: true,
        updatedAt: true,
        category: { select: { slug: true, name: true, parent: { select: { slug: true, name: true } } } },
        topics: { select: { topic: { select: { slug: true, name: true } } }, orderBy: { isPrimary: 'desc' } },
        instructor: {
          select: { id: true, name: true, image: true, profile: { select: { headline: true } } },
        },
      },
    });
    if (!c) throw courseNotFound();
    const { topics, instructor, ...rest } = c;
    // Response public, cache chung cho mọi người → không lọc khoá người xem đã có.
    const [[card], related] = await Promise.all([
      this.toCards([{ ...rest, instructor: { id: instructor.id, name: instructor.name } }]),
      this.related(c.id),
    ]);
    return {
      ...rest,
      ...card,
      ...related,
      topics: topics.map((t) => t.topic),
      instructor: {
        id: instructor.id,
        name: instructor.name,
        image: instructor.image,
        headline: instructor.profile?.headline ?? null,
      },
    };
  }

  // Hai mục gợi ý ở trang khoá. Tuần tự vì mục nội dung phải loại khoá đã có ở "học viên cũng học".
  private async related(courseId: string) {
    const cfIds = (await this.similarity.similarTo(courseId)).map((p) => p.courseId);
    const contentIds = (await this.embedding.similarTo(courseId, cfIds)).map((p) => p.courseId);
    const [alsoEnrolled, similarContent] = await Promise.all([this.cardsByIds(cfIds), this.cardsByIds(contentIds)]);
    return { alsoEnrolled, similarContent };
  }

  async curriculum(slug: string) {
    const course = await this.prisma.course.findFirst({ where: { slug, status: 'published' }, select: { id: true } });
    if (!course) throw courseNotFound();
    const sections = await this.prisma.section.findMany({
      where: { courseId: course.id },
      orderBy: { position: 'asc' },
      select: {
        id: true,
        title: true,
        items: {
          where: { isPublished: true },
          orderBy: { position: 'asc' },
          select: {
            id: true,
            type: true,
            title: true,
            durationSec: true,
            isPreview: true,
            lectureKind: true,
            videoAsset: { select: { status: true } },
          },
        },
      },
    });
    // isPreview công khai = "xem thử được ngay"; map lại để không lộ trạng thái video.
    return {
      sections: sections
        .filter((s) => s.items.length)
        .map((s) => ({
          ...s,
          items: s.items.map((i) => ({
            id: i.id,
            type: i.type,
            title: i.title,
            durationSec: i.durationSec,
            lectureKind: i.lectureKind,
            isPreview: canPreview(i),
          })),
        })),
    };
  }

  // Xem thử không cần mua. Có HLS → playlist ký CloudFront wildcard, chưa có → MP4 ký như admin xem lúc duyệt.
  async preview(slug: string, itemId: string) {
    const item = isGuid(itemId)
      ? await this.prisma.curriculumItem.findFirst({
          where: { id: itemId, isPublished: true, course: { slug, status: 'published' } },
          select: {
            type: true,
            isPreview: true,
            lectureKind: true,
            videoAsset: { select: { id: true, kind: true, storageKey: true, status: true, hlsKey: true } },
          },
        })
      : null;
    if (!item) throw new NotFoundException({ statusCode: 404, code: 'ITEM_NOT_FOUND', message: 'Không tìm thấy bài học' });
    const v = item.videoAsset;
    if (!canPreview(item) || !v) {
      throw new ForbiddenException({ statusCode: 403, code: 'PREVIEW_NOT_ALLOWED', message: 'Bài này không cho xem thử' });
    }
    return { url: await videoUrl(this.storage, v) };
  }

  // Trang chi tiết đọc ?couponCode= từ client — không nhét vào detail vì detail được cache theo slug.
  async coupon(slug: string, code: string) {
    const course = await this.prisma.course.findFirst({ where: { slug, status: 'published' }, select: { id: true } });
    if (!course) throw courseNotFound();
    const [c] = await activeCoupons(this.prisma, code, [course.id]);
    if (!c) throw new NotFoundException({ statusCode: 404, code: 'COUPON_NOT_FOUND', message: 'Mã không hợp lệ hoặc đã hết hạn' });
    return { type: c.type, priceAmount: c.priceAmount };
  }
}
