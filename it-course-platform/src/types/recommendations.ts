import type { CourseCard } from './catalog';
import type { Occupation } from './preferences';

export interface TopicRef {
  id: string;
  slug: string;
  name: string;
}
export interface CourseRef {
  id: string;
  slug: string;
  title: string;
}
// Danh mục cấp 1 (parentSlug null) hoặc cấp 2.
export interface FieldRef {
  slug: string;
  name: string;
  parentSlug: string | null;
}
// Khớp back-end/src/recommendations/recommend-rules.ts.
export type Reason =
  | { type: 'gap'; topic: TopicRef; rating: number; domains: { id: string; name: string }[]; unlocks: TopicRef[]; unmeasuredPrereqs: TopicRef[] }
  | { type: 'next'; topic: TopicRef; after: TopicRef; rating: number }
  | { type: 'similar_content'; course: CourseRef }
  | { type: 'goal'; topic: TopicRef }
  | { type: 'occupation'; occupation: Occupation; topics: TopicRef[] }
  | { type: 'field'; field: FieldRef };
export type RecommendedCourse = CourseCard & { reason: Reason };
export interface RecommendationGroup {
  type: Reason['type'];
  courses: RecommendedCourse[];
}
