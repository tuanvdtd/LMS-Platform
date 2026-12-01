import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module.js';
import { StripeModule } from '../checkout/stripe.module.js';
import { MailModule } from '../mail/mail.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { AdminOrdersService } from './admin-orders.service.js';
import { AdminRefundsController } from './admin-refunds.controller.js';
import { MeRefundsController } from './me-refunds.controller.js';
import { RefundsService } from './refunds.service.js';

@Module({
  imports: [AdminModule, StripeModule, MailModule, NotificationsModule],
  controllers: [MeRefundsController, AdminRefundsController],
  providers: [RefundsService, AdminOrdersService],
  exports: [RefundsService],
})
export class RefundsModule {}
