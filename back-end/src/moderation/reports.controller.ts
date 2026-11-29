import { Body, Controller, Post } from '@nestjs/common';
import type { AuthSession } from '../auth/auth.js';
import { CurrentUser } from '../auth/decorators.js';
import { ZodValidationPipe } from '../common/zod.pipe.js';
import { createReportSchema, type CreateReportInput } from './moderation.schemas.js';
import { ReportsService } from './reports.service.js';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Post()
  create(@CurrentUser() me: AuthSession['user'], @Body(new ZodValidationPipe(createReportSchema)) body: CreateReportInput) {
    return this.reports.create(me.id, body);
  }
}
