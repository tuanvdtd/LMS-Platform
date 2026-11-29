import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import type { AuthSession } from '../auth/auth.js';
import { CurrentUser, Roles } from '../auth/decorators.js';
import { ZodValidationPipe } from '../common/zod.pipe.js';
import { removePostSchema, type RemovePostInput } from '../posts/posts.schemas.js';
import { removalsPage, removalsQuery, type RemovalsQuery } from './author-record.js';
import { reportsQuery, targetTypeSchema, type ModerationTarget, type ReportsQuery } from './moderation.schemas.js';
import { ModerationService } from './moderation.service.js';
import { ReportQueueService } from './report-queue.service.js';

type User = AuthSession['user'];

@Roles('admin')
@Controller('admin')
export class ModerationAdminController {
  constructor(
    private readonly moderation: ModerationService,
    private readonly queue: ReportQueueService,
  ) {}

  @Get('reports')
  list(@Query(new ZodValidationPipe(reportsQuery)) q: ReportsQuery) {
    return this.queue.list(q);
  }

  @Get('reports/:type/:id')
  detail(@Param('type', new ZodValidationPipe(targetTypeSchema)) type: ModerationTarget, @Param('id') id: string) {
    return this.queue.detail(type, id);
  }

  @Get('users/:id/removals')
  removals(@Param('id') id: string, @Query(new ZodValidationPipe(removalsQuery)) q: RemovalsQuery) {
    return this.queue.removals(id, q.page);
  }

  @Post('courses/:id/remove')
  @HttpCode(200)
  removeCourse(@CurrentUser() me: User, @Param('id') id: string, @Body(new ZodValidationPipe(removePostSchema)) b: RemovePostInput) {
    return this.moderation.removeCourse(id, b.reason, me.id);
  }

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

  @Post('posts/:id/restore')
  @HttpCode(200)
  restorePost(@CurrentUser() me: User, @Param('id') id: string) {
    return this.moderation.restorePost(id, me.id);
  }

  @Post('reports/:type/:id/dismiss')
  @HttpCode(200)
  dismiss(@CurrentUser() me: User, @Param('type', new ZodValidationPipe(targetTypeSchema)) type: ModerationTarget, @Param('id') id: string) {
    return this.moderation.dismiss(type, id, me.id);
  }
}
