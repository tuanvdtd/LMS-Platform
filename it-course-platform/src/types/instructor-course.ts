import { formatVnd } from './revenue';

// Khớp API back-end/src/instructor-courses.
// Khoá của map nhãn = giá trị enum trong DB.
export const COURSE_STATUS_LABEL = {
  draft: 'Bản nháp',
  in_review: 'Chờ duyệt',
  published: 'Đang bán',
  unpublished: 'Đã gỡ',
} as const;
export type CourseStatus = keyof typeof COURSE_STATUS_LABEL;

// Bậc giá khớp BE revenue/price-guard.ts.
export const PRICE_TIERS = [0, 49_000, 99_000, 199_000, 299_000, 499_000, 799_000, 999_000, 1_499_000, 1_999_000] as const;
export const formatPrice = (n: number) => (n === 0 ? 'Miễn phí' : formatVnd(n));

export const APPROVAL_STATUS_LABEL = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Bị từ chối' } as const;
export type ApprovalStatus = keyof typeof APPROVAL_STATUS_LABEL;

export interface LastReview {
  status: ApprovalStatus;
  reason: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export const SKILL_LEVEL_LABEL = {
  all_levels: 'Mọi cấp độ',
  beginner: 'Mới bắt đầu',
  intermediate: 'Trung cấp',
  advanced: 'Nâng cao',
} as const;
export type SkillLevel = keyof typeof SKILL_LEVEL_LABEL;

export const LANGUAGE_LABEL = { vi: 'Tiếng Việt', en: 'Tiếng Anh' } as const;
export type CourseLanguage = keyof typeof LANGUAGE_LABEL;

export interface Ref {
  id: string;
  slug: string;
  name: string;
}

export interface CourseDomain { id: string; name: string; topicId: string }
export type CourseTopic = Ref & { isPrimary: boolean };

export type ChecklistKey = 'goals' | 'curriculum' | 'basics';

export interface ChecklistItem {
  key: ChecklistKey;
  done: boolean;
  missing: { message: string; anchor: string }[];
}

export interface CourseDetail {
  id: string;
  slug: string;
  status: CourseStatus;
  priceAmount: number;
  publishedAt: string | null; // khác null → giá đã khoá
  lastReview: LastReview | null;
  removedReason: string | null;
  removedAt: string | null;
  enrollmentCount: number;
  title: string;
  subtitle: string | null;
  description: string | null;
  language: CourseLanguage;
  level: SkillLevel | null;
  thumbnailUrl: string | null;
  promoVideoUrl: string | null;
  learningObjectives: string[];
  requirements: string[];
  targetAudience: string[];
  category: (Ref & { parent: Ref | null }) | null;
  topics: CourseTopic[]; // chủ đề chính đứng đầu
  domains: CourseDomain[]; // các phần của những chủ đề trên mà khoá có dạy
  updatedAt: string;
  checklist: ChecklistItem[];
}

export interface CourseListItem {
  id: string;
  slug: string;
  title: string;
  status: CourseStatus;
  publishedAt: string | null;
  thumbnailUrl: string | null;
  updatedAt: string;
  progress: { done: number; total: number };
  enrollmentCount: number;
  ratingAvg: number;
  ratingCount: number;
  lastReview: LastReview | null; // lần gửi duyệt gần nhất (draft + rejected = bị từ chối, cần sửa)
}

export interface CoursePage {
  items: CourseListItem[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<CourseStatus, number>;
}

// Ô chọn khoá (lọc Hỏi đáp, khoá liên quan của bài viết).
export interface CourseOption {
  id: string;
  title: string;
  status: CourseStatus;
  publishedAt: string | null;
}

// PATCH: chỉ gửi trường muốn đổi. subtitle/description chuỗi rỗng → BE lưu null.
export interface UpdateCoursePayload {
  title?: string;
  subtitle?: string;
  description?: string;
  language?: CourseLanguage;
  level?: SkillLevel | null;
  categoryId?: string | null;
  topics?: { id: string; isPrimary: boolean }[];
  domainIds?: string[];
  learningObjectives?: string[];
  requirements?: string[];
  targetAudience?: string[];
}
