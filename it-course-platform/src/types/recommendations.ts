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
// Khớp back-end/src/recommendations/recommend-rules.ts.
export type Reason =
  | { type: 'gap'; topic: TopicRef; pct: number; domains: { id: string; name: string }[]; blockedTopic?: TopicRef; unmeasuredPrereqs: TopicRef[] }
  | { type: 'next'; topic: TopicRef; after: TopicRef; pct: number }
  | { type: 'similar_content'; course: CourseRef }
  | { type: 'goal'; topic: TopicRef }
  | { type: 'occupation'; occupation: Occupation; topics: TopicRef[] };
export type RecommendedCourse = CourseCard & { reason: Reason };
export interface RecommendationGroup {
  type: Reason['type'];
  courses: RecommendedCourse[];
}
