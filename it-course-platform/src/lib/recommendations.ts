// Import tương đối kèm .ts (không dùng alias @/) để `node --test` chạy được file test.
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
