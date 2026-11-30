import { ModerationModule } from './moderation/moderation.module.js';
import { MessagesModule } from './messages/messages.module.js';
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AssetsModule } from './assets/assets.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { CourseApprovalsModule } from './course-approvals/course-approvals.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { CheckoutModule } from './checkout/checkout.module.js';
import { CartModule } from './cart/cart.module.js';
import { CouponsModule } from './coupons/coupons.module.js';
import { CurriculumModule } from './curriculum/curriculum.module.js';
import { DebugController } from './debug.controller.js';
import { optionalEnv } from './env.js';
import { ExerciseModule } from './exercise/exercise.module.js';
import { LearnModule } from './learn/learn.module.js';
import { InfraModule } from './infra/infra.module.js';
import { RabbitModule } from './infra/rabbit.module.js';
import { InstructorCoursesModule } from './instructor-courses/instructor-courses.module.js';
import { ModeratorsModule } from './moderators/moderators.module.js';
import { PreferencesModule } from './preferences/preferences.module.js';
import { ProfilesModule } from './profiles/profiles.module.js';
import { QuizModule } from './quiz/quiz.module.js';
import { QaModule } from './qa/qa.module.js';
import { RecommendationsModule } from './recommendations/recommendations.module.js';
import { InstructorApplicationsModule } from './instructor-applications/instructor-applications.module.js';
import { CertificatesModule } from './certificates/certificates.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { PostsModule } from './posts/posts.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { RevenueModule } from './revenue/revenue.module.js';
import { TopicsModule } from './topics/topics.module.js';
import { SkillsModule } from './skills/skills.module.js';
import { AnalyticsModule } from './analytics/analytics.module.js';
import { AdminModule } from './admin/admin.module.js';

const isProd = optionalEnv('SENTRY_ENVIRONMENT') === 'production';

@Module({
  // SentryModule đứng đầu theo docs.
  imports: [SentryModule.forRoot(), ScheduleModule.forRoot(), InfraModule, RabbitModule, AuthModule, CategoriesModule, TopicsModule, InstructorCoursesModule, AssetsModule, CurriculumModule, PreferencesModule, RevenueModule, InstructorApplicationsModule, QuizModule, ExerciseModule, LearnModule, QaModule, CourseApprovalsModule, ModeratorsModule, CatalogModule, CouponsModule, CartModule, CheckoutModule, RecommendationsModule, NotificationsModule, SkillsModule, CertificatesModule, ProfilesModule, ReviewsModule, PostsModule, AnalyticsModule, AdminModule, MessagesModule, ModerationModule],
  controllers: [AppController, ...(isProd ? [] : [DebugController])],
  // Chỉ gửi lỗi không phải HttpException; response giữ như BaseExceptionFilter.
  providers: [AppService, { provide: APP_FILTER, useClass: SentryGlobalFilter }],
})
export class AppModule {}
