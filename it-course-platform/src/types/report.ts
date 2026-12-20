import type { Paged } from '@/types/revenue';

export type ReportTarget = 'course' | 'post';
export type ReportReason = 'inaccurate' | 'copyright' | 'harmful' | 'inappropriate' | 'spam' | 'other';

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'inaccurate', label: 'Nội dung sai hoặc không chính xác' },
  { value: 'copyright', label: 'Vi phạm bản quyền' },
  { value: 'harmful', label: 'Có hại, bạo lực, thù hận hoặc phạm pháp' },
  { value: 'inappropriate', label: 'Nội dung không phù hợp khác' },
  { value: 'spam', label: 'Quảng cáo hoặc spam' },
  { value: 'other', label: 'Khác' },
];
export const REPORT_REASON_LABEL = Object.fromEntries(REPORT_REASONS.map((r) => [r.value, r.label])) as Record<ReportReason, string>;
export const REPORT_DETAIL_MAX = 1000;

export type ReportRow = {
  targetType: ReportTarget;
  targetId: string;
  title: string;
  slug: string | null;
  status: string;
  author: { id: string; name: string } | null;
  reportCount: number;
  topReason: ReportReason | null;
  lastReportedAt: string | null;
  removedReason: string | null;
  removedAt: string | null;
};

export type ReportsPage = Paged<ReportRow> & { openCounts: Record<ReportTarget, number> };

export type AuthorRecord = {
  removed: { course: number; post: number };
  reports: { total: number; reporters: number; open: number; resolved: number; dismissed: number };
  locks: { count: number; lastAt: string | null };
};
export type Removal = { targetType: ReportTarget; targetId: string; title: string; reason: string | null; removedAt: string };
export const REMOVALS_PAGE_SIZE = 10;

export type ReportTargetDetail = {
  target: {
    targetType: ReportTarget;
    targetId: string;
    title: string;
    slug: string | null;
    status: string;
    removedReason: string | null;
    removedAt: string | null;
    approvedBy: { id: string; name: string; at: string } | null; // lần duyệt gần nhất; bài viết luôn null
    author: { id: string; name: string; email: string; locked: boolean; staff: boolean; createdAt: string; record: AuthorRecord | null } | null;
  };
  reports: { id: string; reason: ReportReason; detail: string | null; createdAt: string; reporter: { id: string; name: string } }[];
  history: { id: string; action: string; data: Record<string, unknown>; createdAt: string; actorName: string | null }[];
};

export const REPORT_PAGE_SIZE = 20;

export const REPORT_TARGET_LABEL: Record<ReportTarget, string> = { course: 'Khoá học', post: 'Bài viết' };

export const REPORT_HISTORY_LABEL: Record<string, string> = {
  course_remove: 'Gỡ khoá',
  course_restore: 'Đăng lại khoá',
  post_remove: 'Gỡ bài',
  post_restore: 'Mở lại bài',
  report_dismiss: 'Bỏ qua báo cáo',
};

export const COURSE_REMOVE_PRESETS = [
  'Có dấu hiệu vi phạm bản quyền.',
  'Nội dung sai hoặc gây hiểu lầm nghiêm trọng.',
  'Nội dung không phù hợp với nền tảng học tập.',
  'Quảng cáo hoặc spam.',
];

export const POST_REMOVE_PRESETS = [
  'Quảng cáo hoặc spam.',
  'Nội dung sai sự thật hoặc gây hiểu lầm.',
  'Có dấu hiệu vi phạm bản quyền.',
  'Ngôn từ xúc phạm hoặc gây thù ghét.',
  'Không liên quan tới công nghệ và học tập.',
];
