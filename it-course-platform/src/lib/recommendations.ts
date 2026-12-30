// Import tương đối kèm .ts (không dùng alias @/) để `node --test` chạy được file test.
import type { MyEnrollment } from '../types/checkout.ts';
import type { Reason, TopicRef } from '../types/recommendations.ts';
import { topicShortName } from './category-links.ts';

// Tên các kỹ năng nền chưa làm bài đánh giá của một nhóm gợi ý, để mời học viên đo thêm.
export function unmeasuredTopics(courses: readonly { reason: Reason }[]): string[] {
  return [
    ...new Set(
      courses.flatMap((c) => (c.reason.type === 'gap' ? c.reason.unmeasuredPrereqs.map((t) => topicShortName(t.name)) : [])),
    ),
  ];
}

// Tên các topic học tiếp được sau cùng một topic nền với khoá đầu nhóm.
export function nextTopics(courses: readonly { reason: Reason }[]): string[] {
  const first = courses[0]?.reason;
  if (first?.type !== 'next') return [];
  return [
    ...new Set(courses.flatMap(({ reason: r }) => (r.type === 'next' && r.after.id === first.after.id ? [topicShortName(r.topic.name)] : []))),
  ];
}

// Khoá theo mục tiêu gom theo topic, giữ thứ tự topic và thứ tự khoá của API.
export function goalTabs<T extends { reason: Reason }>(courses: readonly T[]): { topic: TopicRef; courses: T[] }[] {
  const tabs = new Map<string, { topic: TopicRef; courses: T[] }>();
  for (const c of courses) {
    if (c.reason.type !== 'goal') continue;
    const { topic } = c.reason;
    const tab = tabs.get(topic.id) ?? { topic, courses: [] };
    tab.courses.push(c);
    tabs.set(topic.id, tab);
  }
  return [...tabs.values()];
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
