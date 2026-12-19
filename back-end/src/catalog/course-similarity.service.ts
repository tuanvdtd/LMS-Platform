// back-end/src/catalog/course-similarity.service.ts
import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../infra/prisma.service.js';
import { aggregate, computeSimilarity, perSource, SIM_DEFAULTS, strongRows } from './course-similarity.js';

@Injectable()
export class CourseSimilarityService implements OnApplicationBootstrap {
  private readonly logger = new Logger(CourseSimilarityService.name);
  constructor(private readonly prisma: PrismaService) {}

  // Máy chủ hay tắt ban đêm nên cron có thể lỡ lịch → tính lại mỗi lần khởi động, không chặn khởi động.
  onApplicationBootstrap() {
    // Test boot app nhiều lần: refresh chạy nền sẽ ghi log/query sau khi test đã đóng kết nối.
    if (process.env.NODE_ENV === 'test') return;
    void this.refresh().catch((e: unknown) => this.logger.error(`Không tính được độ giống khoá: ${String(e)}`));
  }

  @Cron('0 3 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async refresh() {
    const started = Date.now();
    const { pairs, enrollments } = await this.prisma.$transaction(
      async (tx) => {
        // Máy dev và máy chủ dùng chung DB: hai lần refresh cùng lúc phải xếp hàng, nếu không lần sau đụng khoá chính.
        // Đọc ghi danh sau khi có khoá để lần chạy sau không ghi đè bằng dữ liệu cũ hơn.
        // Số khoá advisory là hằng tuỳ chọn, chỉ cần không trùng chỗ khác. $executeRaw vì $queryRaw không đọc được kiểu void.
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(20261130)`;
        const enrollments = await tx.enrollment.findMany({
          where: { course: { status: 'published' } },
          select: { userId: true, courseId: true },
        });
        const rows = computeSimilarity(enrollments, SIM_DEFAULTS);
        await tx.courseSimilarity.deleteMany();
        if (rows.length) await tx.courseSimilarity.createMany({ data: rows });
        return { pairs: rows.length, enrollments: enrollments.length };
      },
      // Mặc định 5s gồm cả thời gian chờ khoá khi lần refresh khác đang chạy.
      { timeout: 30_000 },
    );
    this.logger.log(`Độ giống khoá: ${pairs} cặp từ ${enrollments} ghi danh, ${Date.now() - started}ms`);
  }

  // Khoá hay được học cùng một khoá.
  async similarTo(courseId: string, limit = 8) {
    return aggregate(await this.rowsOf([courseId]), [courseId], [], limit);
  }

  // Khoá hay được học cùng từng khoá nguồn, kèm khoá nguồn đó.
  async similarToEach(sourceIds: string[], excludeIds: Iterable<string>, limit: number) {
    return perSource(await this.rowsOf(sourceIds), sourceIds, excludeIds, limit);
  }

  private async rowsOf(sourceIds: string[]) {
    const rows = await this.prisma.courseSimilarity.findMany({
      // Khoá có thể bị gỡ sau lần tính gần nhất → lọc published lúc đọc.
      where: { courseId: { in: sourceIds }, similar: { status: 'published' } },
      select: { courseId: true, similarId: true, score: true },
    });
    return strongRows(rows);
  }
}
