import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module.js';
import { RefundsModule } from '../refunds/refunds.module.js';
import { RevenueModule } from '../revenue/revenue.module.js';
import { CheckoutController } from './checkout.controller.js';
import { CheckoutService } from './checkout.service.js';
import { MeCheckoutController } from './me-checkout.controller.js';
import { StripeWebhookController } from './stripe-webhook.controller.js';
import { StripeModule } from './stripe.module.js';

@Module({
  imports: [RevenueModule, StripeModule, RefundsModule, MailModule],
  controllers: [CheckoutController, StripeWebhookController, MeCheckoutController],
  providers: [CheckoutService],
})
export class CheckoutModule {}
