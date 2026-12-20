import { ConflictException, ForbiddenException, HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../infra/prisma.service.js';
import type { CreateReportInput, ModerationTarget } from './moderation.schemas.js';
import { REPORT_DAILY_LIMIT } from './report-rules.js';

const DAY_MS = 86_400_000;

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(reporterId: string, input: CreateReportInput, now = new Date()) {
    const ownerId = await this.publicOwner(input.targetType, input.targetId);
    if (ownerId === null) throw new NotFoundException({ statusCode: 404, code: 'TARGET_NOT_FOUND', message: 'Không tìm thấy nội dung' });
    if (ownerId === reporterId) {
      throw new ForbiddenException({ statusCode: 403, code: 'OWN_CONTENT', message: 'Không thể báo cáo nội dung của chính bạn' });
    }
    // ponytail: đếm rồi mới ghi nên hai request song song có thể vượt giới hạn 1 lần; đủ để chặn spam.
    const recent = await this.prisma.contentReport.count({ where: { reporterId, createdAt: { gte: new Date(now.getTime() - DAY_MS) } } });
    if (recent >= REPORT_DAILY_LIMIT) {
      throw new HttpException(
        { statusCode: 429, code: 'REPORT_LIMIT', message: 'Bạn đã gửi quá nhiều báo cáo hôm nay, vui lòng thử lại sau' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    try {
      return await this.prisma.contentReport.create({
        data: { reporterId, targetType: input.targetType, targetId: input.targetId, reason: input.reason, detail: input.detail ?? null },
        select: { id: true },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException({ statusCode: 409, code: 'ALREADY_REPORTED', message: 'Bạn đã báo cáo nội dung này, đội ngũ đang xem xét' });
      }
      throw e;
    }
  }

  // null = không có hoặc không công khai.
  private async publicOwner(type: ModerationTarget, id: string): Promise<string | null> {
    if (type === 'course') {
      const c = await this.prisma.course.findFirst({ where: { id, status: 'published' }, select: { instructorId: true } });
      return c?.instructorId ?? null;
    }
    const p = await this.prisma.post.findFirst({ where: { id, status: 'published' }, select: { authorId: true } });
    return p?.authorId ?? null;
  }
}
