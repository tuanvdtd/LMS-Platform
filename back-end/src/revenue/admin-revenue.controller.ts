import { Body, Controller, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import type { AuthSession } from '../auth/auth.js';
import { CurrentUser, Roles } from '../auth/decorators.js';
import { ZodValidationPipe } from '../common/zod.pipe.js';
import { adminPayoutsQuery, closePeriodSchema, markPaidSchema, periodParam, reopenSchema, sharePctSchema } from './revenue.schemas.js';
import type { AdminPayoutsQuery, ClosePeriodInput, MarkPaidInput, ReopenInput, SharePctInput } from './revenue.schemas.js';
import { PayoutsService } from './payouts.service.js';
import { RevenueService } from './revenue.service.js';

type User = AuthSession['user'];

@Roles('admin')
@Controller('admin')
export class AdminRevenueController {
  constructor(
    private readonly revenue: RevenueService,
    private readonly payouts: PayoutsService,
  ) {}

  @Get('settings/revenue-share')
  getShare() {
    return this.revenue.getSharePct();
  }

  @Put('settings/revenue-share')
  setShare(@CurrentUser() user: User, @Body(new ZodValidationPipe(sharePctSchema)) body: SharePctInput) {
    return this.revenue.setSharePct(body.sharePct, user.id);
  }

  @Get('payouts/periods')
  periods() {
    return this.payouts.periods();
  }

  @Get('payouts/periods/:period')
  closedPeriod(@Param('period', new ZodValidationPipe(periodParam)) period: string) {
    return this.payouts.closedPeriod(period);
  }

  @Get('payouts/periods/:period/preview')
  preview(@Param('period', new ZodValidationPipe(periodParam)) period: string) {
    return this.payouts.preview(period);
  }

  @Post('payouts/close-period')
  @HttpCode(200)
  close(@CurrentUser() user: User, @Body(new ZodValidationPipe(closePeriodSchema)) body: ClosePeriodInput) {
    return this.payouts.closePeriod(body.period, user.id);
  }

  @Get('payouts')
  list(@Query(new ZodValidationPipe(adminPayoutsQuery)) q: AdminPayoutsQuery) {
    return this.payouts.list(q);
  }

  @Get('payouts/:id')
  detail(@Param('id') id: string) {
    return this.payouts.detail(id);
  }

  @Post('payouts/:id/mark-paid')
  @HttpCode(200)
  markPaid(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(markPaidSchema)) body: MarkPaidInput,
  ) {
    return this.payouts.markPaid(id, user.id, body);
  }

  @Post('payouts/:id/reopen')
  @HttpCode(200)
  reopen(@CurrentUser() user: User, @Param('id') id: string, @Body(new ZodValidationPipe(reopenSchema)) body: ReopenInput) {
    return this.payouts.reopen(id, user.id, body.reason);
  }
}
