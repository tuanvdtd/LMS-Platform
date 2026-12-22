import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { AuditLogService } from '../admin/audit-log.service.js';
import { isGuid } from '../common/zod.pipe.js';
import { courseInScope, type ReviewScope } from '../course-approvals/review-scope.js';
import { PrismaService } from '../infra/prisma.service.js';
import { TX_OPTIONS } from '../instructor-courses/instructor-courses.service.js';
import { MailService } from '../mail/mail.service.js';
import { NotificationsGateway } from '../notifications/notifications.gateway.js';
import type { ModerationTarget } from './moderation.schemas.js';

const notFound = () => new NotFoundException({ statusCode: 404, code: 'TARGET_NOT_FOUND', message: 'Không tìm thấy nội dung' });
const wrongState = (message: string) => new ConflictException({ statusCode: 409, code: 'WRONG_STATE', message });

const LINK: Record<ModerationTarget, (id: string) => string> = {
  course: (id) => `/instructor/courses/${id}/manage/goals`,
  post: () => '/posts',
};
const TITLE = {
  course: { removed: 'Khoá học đã bị gỡ', restored: 'Khoá học đã được đăng lại' },
  post: { removed: 'Bài viết đã bị gỡ', restored: 'Bài viết đã được mở lại' },
} as const;

// Nơi duy nhất đổi trạng thái nội dung vì kiểm duyệt: mọi lối vào (hàng đợi, nút trên trang) đều đóng báo cáo + báo tác giả + ghi nhật ký như nhau.
@Injectable()
export class ModerationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogService,
    private readonly mail: MailService,
    private readonly notifications: NotificationsGateway,
  ) {}

  async removeCourse(id: string, reason: string, actorId: string, scope: ReviewScope) {
    if (!isGuid(id)) throw notFound();
    const now = new Date();
    const r = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.course.updateMany({
        where: { ...courseInScope(scope), id, status: 'published' },
        data: { status: 'unpublished', removedReason: reason, removedAt: now, updatedAt: now },
      });
      const c = await tx.course.findFirst({ where: { ...courseInScope(scope), id }, select: { title: true, instructorId: true, instructor: { select: { email: true } } } });
      if (!c) throw notFound();
      if (count === 0) throw wrongState('Chỉ gỡ được khoá đang bán');
      const resolved = await this.resolveReports(tx, 'course', id, actorId, now);
      const n = await this.notify(tx, 'course', id, c.instructorId, 'removed', `"${c.title}": ${reason}`);
      return { c, n, resolved };
    }, TX_OPTIONS);
    this.notifications.push(r.n);
    void this.mail.sendContentRemoved(r.c.instructor.email, { kind: 'course', title: r.c.title, reason, courseId: id });
    await this.audit.record({ actorId, action: 'course_remove', targetId: id, data: { reason, reportCount: r.resolved } });
    return { id, status: 'unpublished' as const };
  }

  async restoreCourse(id: string, actorId: string) {
    if (!isGuid(id)) throw notFound();
    const r = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.course.updateMany({
        where: { id, status: 'unpublished', removedAt: { not: null } },
        data: { status: 'published', removedReason: null, removedAt: null, updatedAt: new Date() },
      });
      const c = await tx.course.findUnique({ where: { id }, select: { title: true, instructorId: true } });
      if (!c) throw notFound();
      if (count === 0) throw wrongState('Khoá không ở trạng thái bị gỡ');
      return this.notify(tx, 'course', id, c.instructorId, 'restored', `"${c.title}" đã hiển thị lại trên Aolumi.`);
    }, TX_OPTIONS);
    this.notifications.push(r);
    await this.audit.record({ actorId, action: 'course_restore', targetId: id });
    return { id, status: 'published' as const };
  }

  async removePost(id: string, reason: string, actorId: string) {
    if (!isGuid(id)) throw notFound();
    const now = new Date();
    const r = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.post.updateMany({ where: { id, status: 'published' }, data: { status: 'removed', removedReason: reason, removedAt: now } });
      const p = await tx.post.findUnique({ where: { id }, select: { title: true, authorId: true, author: { select: { email: true } } } });
      if (!p) throw notFound();
      if (count === 0) throw wrongState('Chỉ có thể gỡ bài viết đang xuất bản');
      const resolved = await this.resolveReports(tx, 'post', id, actorId, now);
      const n = await this.notify(tx, 'post', id, p.authorId, 'removed', `"${p.title}": ${reason}`);
      return { p, n, resolved };
    }, TX_OPTIONS);
    this.notifications.push(r.n);
    void this.mail.sendContentRemoved(r.p.author.email, { kind: 'post', title: r.p.title, reason });
    await this.audit.record({ actorId, action: 'post_remove', targetId: id, data: { reason, reportCount: r.resolved } });
    return { id, status: 'removed' as const };
  }

  // Mở lại về nháp: tác giả tự xem lại rồi xuất bản.
  async restorePost(id: string, actorId: string) {
    if (!isGuid(id)) throw notFound();
    const r = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.post.updateMany({ where: { id, status: 'removed' }, data: { status: 'draft', removedReason: null, removedAt: null } });
      const p = await tx.post.findUnique({ where: { id }, select: { title: true, authorId: true } });
      if (!p) throw notFound();
      if (count === 0) throw wrongState('Bài không ở trạng thái bị gỡ');
      return this.notify(tx, 'post', id, p.authorId, 'restored', `"${p.title}" đã được chuyển về bản nháp. Bạn có thể xuất bản lại.`);
    }, TX_OPTIONS);
    this.notifications.push(r);
    await this.audit.record({ actorId, action: 'post_restore', targetId: id });
    return { id, status: 'draft' as const };
  }

  async dismiss(type: ModerationTarget, targetId: string, actorId: string, scope: ReviewScope) {
    if (!isGuid(targetId)) throw notFound();
    if (type === 'course' && scope && !(await this.prisma.course.findFirst({ where: { ...courseInScope(scope), id: targetId }, select: { id: true } }))) throw notFound();
    const { count } = await this.prisma.contentReport.updateMany({
      where: { targetType: type, targetId, status: 'open' },
      data: { status: 'dismissed', handledById: actorId, handledAt: new Date(), actionTaken: 'dismissed' },
    });
    if (count === 0) throw wrongState('Không còn báo cáo nào đang mở');
    await this.audit.record({ actorId, action: 'report_dismiss', targetId, data: { reportCount: count } });
    return { dismissed: count };
  }

  private async resolveReports(tx: Prisma.TransactionClient, type: ModerationTarget, targetId: string, actorId: string, now: Date) {
    const { count } = await tx.contentReport.updateMany({
      where: { targetType: type, targetId, status: 'open' },
      data: { status: 'resolved', handledById: actorId, handledAt: now, actionTaken: 'removed' },
    });
    return count;
  }

  private notify(tx: Prisma.TransactionClient, type: ModerationTarget, id: string, userId: string, action: 'removed' | 'restored', body: string) {
    return tx.notification.create({
      data: { userId, type: 'content_moderation', title: TITLE[type][action], body, link: LINK[type](id), data: { targetType: type, targetId: id, action } },
    });
  }
}
