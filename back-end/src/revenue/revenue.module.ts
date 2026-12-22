import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module.js';
import { MailModule } from '../mail/mail.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { AdminRevenueController } from './admin-revenue.controller.js';
import { InstructorRevenueController } from './instructor-revenue.controller.js';
import { PayoutsService } from './payouts.service.js';
import { PublicRevenueController } from './public-revenue.controller.js';
import { RevenueService } from './revenue.service.js';

@Module({
  imports: [AdminModule, MailModule, NotificationsModule],
  controllers: [InstructorRevenueController, AdminRevenueController, PublicRevenueController],
  providers: [RevenueService, PayoutsService],
  exports: [RevenueService],
})
export class RevenueModule {}
