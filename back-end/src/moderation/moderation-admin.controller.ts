import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import type { AuthSession } from '../auth/auth.js';
import { CurrentUser, Roles } from '../auth/decorators.js';
import { ZodValidationPipe } from '../common/zod.pipe.js';
import { reviewScopeOf } from '../course-approvals/review-scope.js';
import { PrismaService } from '../infra/prisma.service.js';
import { removePostSchema, type RemovePostInput } from '../posts/posts.schemas.js';
import { removalsPage, removalsQuery, type RemovalsQuery } from './author-record.js';
import { reportsQuery, targetTypeSchema, type ModerationTarget, type ReportsQuery } from './moderation.schemas.js';
import { ModerationService } from './moderation.service.js';
import { ReportQueueService } from './report-queue.service.js';

type User = AuthSession['user'];

// Moderator xử lý báo cáo khoá thuộc danh mục được gán và mọi bài viết.
// Khôi phục nội dung và lịch sử gỡ của tác giả chỉ dành cho admin.
@Roles('admin', 'moderator')
@Controller('admin')
export class ModerationAdminController {
  constructor(
    private readonly moderation: ModerationService,
    private readonly queue: ReportQueueService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('reports')
  async list(@CurrentUser() me: User, @Query(new ZodValidationPipe(reportsQuery)) q: ReportsQuery) {
    return this.queue.list(q, await reviewScopeOf(this.prisma, me));
  }

  @Get('reports/:type/:id')
  async detail(@CurrentUser() me: User, @Param('type', new ZodValidationPipe(targetTypeSchema)) type: ModerationTarget, @Param('id') id: string) {
    return this.queue.detail(type, id, await reviewScopeOf(this.prisma, me));
  }

  @Roles('admin')
  @Get('users/:id/removals')
  removals(@Param('id') id: string, @Query(new ZodValidationPipe(removalsQuery)) q: RemovalsQuery) {
    return this.queue.removals(id, q.page);
  }

  @Post('courses/:id/remove')
  @HttpCode(200)
  async removeCourse(@CurrentUser() me: User, @Param('id') id: string, @Body(new ZodValidationPipe(removePostSchema)) b: RemovePostInput) {
    return this.moderation.removeCourse(id, b.reason, me.id, await reviewScopeOf(this.prisma, me));
  }

  @Roles('admin')
  @Post('courses/:id/restore')
  @HttpCode(200)
  restoreCourse(@CurrentUser() me: User, @Param('id') id: string) {
    return this.moderation.restoreCourse(id, me.id);
  }

  @Post('posts/:id/remove')
  @HttpCode(200)
  removePost(@CurrentUser() me: User, @Param('id') id: string, @Body(new ZodValidationPipe(removePostSchema)) b: RemovePostInput) {
    return this.moderation.removePost(id, b.reason, me.id);
  }

  @Roles('admin')
  @Post('posts/:id/restore')
  @HttpCode(200)
  restorePost(@CurrentUser() me: User, @Param('id') id: string) {
    return this.moderation.restorePost(id, me.id);
  }

  @Post('reports/:type/:id/dismiss')
  @HttpCode(200)
  async dismiss(@CurrentUser() me: User, @Param('type', new ZodValidationPipe(targetTypeSchema)) type: ModerationTarget, @Param('id') id: string) {
    return this.moderation.dismiss(type, id, me.id, await reviewScopeOf(this.prisma, me));
  }
}
