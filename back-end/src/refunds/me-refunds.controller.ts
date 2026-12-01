import { Body, Controller, Param, Post } from '@nestjs/common';
import type { AuthSession } from '../auth/auth.js';
import { CurrentUser } from '../auth/decorators.js';
import { ZodValidationPipe } from '../common/zod.pipe.js';
import { refundRequestSchema, type RefundRequestInput } from './refunds.schemas.js';
import { RefundsService } from './refunds.service.js';

type User = AuthSession['user'];

@Controller('me')
export class MeRefundsController {
  constructor(private readonly refunds: RefundsService) {}

  @Post('order-items/:id/refund-request')
  request(@CurrentUser() me: User, @Param('id') id: string, @Body(new ZodValidationPipe(refundRequestSchema)) b: RefundRequestInput) {
    return this.refunds.request(me.id, id, b);
  }
}
