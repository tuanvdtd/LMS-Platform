// Import tương đối kèm .ts (không dùng alias @/) để `node --test` chạy được file test.
import type { MyEnrollment } from '../types/checkout.ts';
import type { Reason } from '../types/recommendations.ts';
import { topicShortName } from './category-links.ts';

// Tên các kỹ năng nền chưa làm bài đánh giá của một nhóm gợi ý, để mời học viên đo thêm.
export function unmeasuredTopics(courses: readonly { reason: Reason }[]): string[] {
  return [
    ...new Set(
      courses.flatMap((c) => (c.reason.type === 'gap' ? c.reason.unmeasuredPrereqs.map((t) => topicShortName(t.name)) : [])),
    ),
  ];
}

// Khoá chưa xong cho "Tiếp tục học": khoá đã có tiến độ trước, giữ nguyên thứ tự học gần nhất của API trong mỗi nhóm.
export function continueLearning<T extends Pick<MyEnrollment, 'completedAt' | 'progressPct'>>(enrollments: readonly T[]): T[] {
  const open = enrollments.filter((e) => !e.completedAt);
  const started = (e: T) => Number(e.progressPct) > 0;
  return [...open.filter(started), ...open.filter((e) => !started(e))];
}

export function withoutSeen<T extends { id: string }>(courses: readonly T[], seenIds: readonly string[]): T[] {
  const seen = new Set(seenIds);
  return courses.filter((c) => !seen.has(c.id));
}
