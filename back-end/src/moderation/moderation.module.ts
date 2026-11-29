import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module.js';
import { MailModule } from '../mail/mail.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { ModerationAdminController } from './moderation-admin.controller.js';
import { ModerationService } from './moderation.service.js';
import { ReportQueueService } from './report-queue.service.js';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';

@Module({
  imports: [AdminModule, MailModule, NotificationsModule],
  controllers: [ReportsController, ModerationAdminController],
  providers: [ReportsService, ModerationService, ReportQueueService],
})
export class ModerationModule {}
