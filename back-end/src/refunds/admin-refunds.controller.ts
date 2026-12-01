import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import type { AuthSession } from '../auth/auth.js';
import { CurrentUser, Roles } from '../auth/decorators.js';
import { ZodValidationPipe } from '../common/zod.pipe.js';
import { AdminOrdersService } from './admin-orders.service.js';
import {
  adminOrdersQuery,
  refundReasonSchema,
  refundRequestsQuery,
  type AdminOrdersQuery,
  type RefundReasonInput,
  type RefundRequestsQuery,
} from './refunds.schemas.js';
import { RefundsService } from './refunds.service.js';

type User = AuthSession['user'];

@Roles('admin')
@Controller('admin')
export class AdminRefundsController {
  constructor(
    private readonly refunds: RefundsService,
    private readonly orders: AdminOrdersService,
  ) {}

  @Get('orders')
  list(@Query(new ZodValidationPipe(adminOrdersQuery)) q: AdminOrdersQuery) {
    return this.orders.list(q);
  }

  @Get('orders/:id')
  detail(@Param('id') id: string) {
    return this.orders.detail(id);
  }

  @Get('refund-requests')
  requests(@Query(new ZodValidationPipe(refundRequestsQuery)) q: RefundRequestsQuery) {
    return this.orders.requests(q);
  }

  @Post('refund-requests/:id/approve')
  @HttpCode(200)
  approve(@CurrentUser() me: User, @Param('id') id: string) {
    return this.refunds.approve(id, me.id);
  }

  @Post('refund-requests/:id/reject')
  @HttpCode(200)
  reject(@CurrentUser() me: User, @Param('id') id: string, @Body(new ZodValidationPipe(refundReasonSchema)) b: RefundReasonInput) {
    return this.refunds.reject(id, me.id, b.reason);
  }

  @Post('order-items/:id/refund')
  @HttpCode(200)
  refund(@CurrentUser() me: User, @Param('id') id: string, @Body(new ZodValidationPipe(refundReasonSchema)) b: RefundReasonInput) {
    return this.refunds.issue(id, me.id, { reason: b.reason });
  }

  @Post('refunds/:id/retry')
  @HttpCode(200)
  retry(@CurrentUser() me: User, @Param('id') id: string) {
    return this.refunds.retry(id, me.id);
  }
}
