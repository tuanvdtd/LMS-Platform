import { Controller, Get, Param, Query } from '@nestjs/common';
import { Occupation } from '@prisma/client';
import { z } from 'zod';
import { Public } from '../auth/decorators.js';
import { SearchIndexService } from '../catalog/search-index.js';
import { isGuid, ZodValidationPipe } from '../common/zod.pipe.js';
import { PrismaService } from '../infra/prisma.service.js';

const searchQuery = z.object({
  q: z.string().trim().min(1).max(50),
  limit: z.coerce.number().int().min(1).max(20).default(10),
  // Ô tìm trên header chỉ gợi ý topic có khoá để trang topic không rỗng; ô chọn topic của giảng viên cần đủ.
  withCourses: z.stringbool().default(false),
});

const popularQuery = z.object({ occupation: z.enum(Occupation) });

@Public()
@Controller('topics')
export class TopicsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly search: SearchIndexService,
  ) {}

  @Get()
  find(@Query(new ZodValidationPipe(searchQuery)) query: z.output<typeof searchQuery>) {
    return this.search.topics(query.q, query.limit, query.withCourses);
  }

  // Chip "Phổ biến với học viên như bạn" ở bước 2 onboarding.
  @Get('popular')
  async popular(@Query(new ZodValidationPipe(popularQuery)) { occupation }: z.output<typeof popularQuery>) {
    const rows = await this.prisma.occupationTopic.findMany({
      where: { occupation },
      orderBy: { position: 'asc' },
      select: { topic: { select: { id: true, slug: true, name: true } } },
    });
    return rows.map((r) => r.topic);
  }

  // Các phần kiến thức của topic, để giảng viên đánh dấu khoá dạy phần nào. Topic chưa chia thì rỗng.
  @Get(':id/domains')
  async domains(@Param('id') id: string) {
    if (!isGuid(id)) return [];
    return this.prisma.skillDomain.findMany({ where: { topicId: id }, orderBy: { position: 'asc' }, select: { id: true, name: true } });
  }
}
