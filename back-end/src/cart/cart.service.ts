import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { v7 as uuidv7 } from 'uuid';
import { isGuid } from '../common/zod.pipe.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { CourseSimilarityService } from '../catalog/course-similarity.service.js';
import { loadBuyable, loadCartCourses } from '../checkout/buyable.js';
import { priceLines, summarize } from '../checkout/pricing.js';
import { activeCoupons } from '../coupons/active-coupons.js';
import { PrismaService } from '../infra/prisma.service.js';

const ALSO_LIMIT = 4;

@Injectable()
export class CartService {
  private readonly logger = new Logger(CartService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
    private readonly similarity: CourseSimilarityService,
  ) {}

  async get(userId: string, couponCode?: string) {
    const courses = await loadCartCourses(this.prisma, userId);
    const coupons = couponCode ? await activeCoupons(this.prisma, couponCode, courses.map((c) => c.id)) : [];
    const lines = priceLines(courses, coupons);
    let couponError: string | undefined;
    if (couponCode && !lines.some((l) => l.couponId)) {
      couponError = coupons.some((c) => c.type === 'free')
        ? 'Mã miễn phí chỉ áp dụng tại trang khoá học'
        : 'Mã không áp dụng cho khoá nào trong giỏ';
    }
    return {
      items: courses.map((c, i) => ({
        course: { id: c.id, slug: c.slug, title: c.title, thumbnailUrl: c.thumbnailUrl, instructorName: c.instructor.name },
        listPrice: lines[i].listPriceAmount,
        finalPrice: lines[i].unitPriceAmount,
        couponApplied: lines[i].couponId !== null,
      })),
      summary: summarize(lines),
      couponError,
    };
  }

  // Tách khỏi GET /cart: header gọi /cart ở mọi trang chỉ để lấy số khoá.
  async suggestions(userId: string) {
    const [cart, owned] = await Promise.all([
      loadCartCourses(this.prisma, userId),
      this.prisma.course.findMany({
        where: { OR: [{ instructorId: userId }, { enrollments: { some: { userId } } }] },
        select: { id: true },
      }),
    ]);
    if (!cart.length) return [];
    const picks = await this.similarity.similarToEach(cart.map((c) => c.id), owned.map((c) => c.id), ALSO_LIMIT);
    const titles = new Map(cart.map((c) => [c.id, c.title]));
    const from = new Map(picks.map((p) => [p.courseId, titles.get(p.from)!]));
    const cards = await this.catalog.cardsByIds(picks.map((p) => p.courseId));
    return cards.map((c) => ({ ...c, withTitle: from.get(c.id)! }));
  }

  async add(userId: string, courseId: string) {
    const course = await loadBuyable(this.prisma, userId, courseId);
    if (course.priceAmount === 0) {
      throw new BadRequestException({ statusCode: 400, code: 'FREE_COURSE', message: 'Khoá học miễn phí, vui lòng ghi danh trực tiếp' });
    }
    try {
      await this.prisma.cartItem.create({ data: { userId, courseId } });
      // Phễu chuyển đổi: ghi không chờ để nút "Thêm vào giỏ" không chậm thêm một vòng DB.
      void this.prisma.courseEvent
        .create({ data: { id: uuidv7(), courseId, kind: 'cart_add', userId } })
        .catch((e: unknown) => this.logger.warn(`Không ghi được cart_add: ${String(e)}`));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException({ statusCode: 409, code: 'ALREADY_IN_CART', message: 'Khoá đã có trong giỏ' });
      }
      throw e;
    }
  }

  async remove(userId: string, courseId: string) {
    if (!isGuid(courseId)) return;
    await this.prisma.cartItem.deleteMany({ where: { userId, courseId } });
  }

  // Trạng thái nút ở trang chi tiết (catalog là public + cache → không chứa dữ liệu riêng).
  async status(userId: string, courseId: string) {
    if (!isGuid(courseId)) throw new NotFoundException({ statusCode: 404, code: 'COURSE_NOT_FOUND', message: 'Không tìm thấy khoá học' });
    const [course, inCart, enrolled] = await Promise.all([
      this.prisma.course.findUnique({ where: { id: courseId }, select: { instructorId: true } }),
      this.prisma.cartItem.count({ where: { userId, courseId } }),
      this.prisma.enrollment.count({ where: { userId, courseId } }),
    ]);
    if (!course) throw new NotFoundException({ statusCode: 404, code: 'COURSE_NOT_FOUND', message: 'Không tìm thấy khoá học' });
    return { inCart: inCart > 0, enrolled: enrolled > 0, isOwner: course.instructorId === userId };
  }
}
