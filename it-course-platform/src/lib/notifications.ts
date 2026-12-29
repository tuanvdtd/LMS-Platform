import type { AppNotification, NotificationType } from '@/types/notification';

export type Audience = 'student' | 'instructor';
type Meta = { label: string; audience: Audience };

// Thêm loại thông báo ở BE → khai ở đây: label = chip lọc trang Thông báo, audience = tab của chuông.
export const NOTIF_META: Record<NotificationType, Meta> = {
  verdict: { label: 'Chấm bài', audience: 'student' },
  qa_answer: { label: 'Hỏi đáp', audience: 'student' },
  qa_question: { label: 'Câu hỏi mới', audience: 'instructor' },
  course_review: { label: 'Duyệt khoá', audience: 'instructor' },
  instructor_application: { label: 'Giảng viên cao cấp', audience: 'instructor' },
  // Người nhận có thể là học viên bất kỳ (tác giả bài, người được trả lời).
  post_comment: { label: 'Bình luận bài viết', audience: 'student' },
  // Giảng viên nhắc học viên quay lại học (dashboard Học viên).
  course_nudge: { label: 'Nhắc học', audience: 'student' },
  course_update: { label: 'Cập nhật khoá học', audience: 'student' },
  // Báo đổi tài khoản nhận doanh thu, phòng bị chiếm phiên đăng nhập.
  payout_account: { label: 'Tài khoản nhận tiền', audience: 'instructor' },
  // Người nhận là giảng viên hoặc tác giả blog — hiện chỉ giảng viên thật được đăng bài.
  content_moderation: { label: 'Kiểm duyệt nội dung', audience: 'instructor' },
  // Học viên nhận kết quả yêu cầu; giảng viên nhận báo khấu trừ cùng loại.
  refund: { label: 'Hoàn tiền', audience: 'student' },
  payout: { label: 'Chi trả doanh thu', audience: 'instructor' },
};

// Chip trang Thông báo: học viên thường không bao giờ nhận loại của giảng viên → không hiện chip đó.
export const typesFor = (instructor: boolean) =>
  (Object.keys(NOTIF_META) as NotificationType[]).filter((t) => instructor || NOTIF_META[t].audience === 'student');

const FALLBACK: Meta = { label: 'Thông báo', audience: 'student' };

// BE thêm loại mới trước FE → vẫn hiện được, không crash.
export const metaOf = (type: string): Meta =>
  Object.hasOwn(NOTIF_META, type) ? NOTIF_META[type as NotificationType] : FALLBACK;

export function toastKind(n: Pick<AppNotification, 'type' | 'data'>): 'success' | 'error' | 'info' {
  if (n.type === 'verdict') return n.data.status === 'accepted' ? 'success' : 'error';
  if (n.type === 'course_review' || n.type === 'instructor_application') return n.data.approved ? 'success' : 'error';
  if (n.type === 'content_moderation') return n.data.action === 'removed' ? 'error' : 'success';
  if (n.type === 'refund') return n.data.approved === true ? 'success' : n.data.approved === false ? 'error' : 'info';
  if (n.type === 'payout') return n.data.paid ? 'success' : 'error';
  return 'info';
}

// Đang đứng đúng trang của link (bỏ query) → trang đó tự hiện kết quả, không cần toast.
export const isOnPage = (link: string | null, pathname: string) =>
  link !== null && new URL(link, 'http://x').pathname === pathname;
