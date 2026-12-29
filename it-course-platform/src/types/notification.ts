// Khớp NotificationDto của BE (back-end/src/notifications/notifications.service.ts).
// Tên AppNotification để không trùng Notification của DOM.
export type NotificationType = 'verdict' | 'qa_answer' | 'qa_question' | 'course_review' | 'instructor_application' | 'post_comment' | 'course_nudge' | 'payout_account' | 'content_moderation' | 'refund' | 'payout' | 'course_update';

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  link: string | null;
  data: Record<string, unknown>; // verdict: { submissionId, status, score, certificateSerial? }; qa_answer: { questionId, answerId }; qa_question: { questionId }; course_review: { courseId, approvalId, approved }; instructor_application: { applicationId, approved } hoặc kết quả xác minh { identity, approved }; payout_account: {}; post_comment: { postId, commentId, parentId }; course_nudge: { courseId, nudgeId }; content_moderation: { targetType: 'course' | 'post', targetId, action: 'removed' | 'restored' }; refund: { orderItemId, approved? } (giảng viên nhận bản không có approved); payout: { payoutId, paid }; course_update: { courseId, added: itemId[], updated: itemId[] }
  read: boolean;
  createdAt: string;
};

export type NotificationPage = { items: AppNotification[]; nextCursor: string | null; unreadCount: number };
