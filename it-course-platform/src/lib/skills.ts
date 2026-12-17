// Helper thuần cho bài đánh giá kỹ năng. Chỉ import tương đối → test bằng node:test.
import type { SkillEdge, SkillTopic, SkillsOverview } from '@/types/skills';

export type MasteryLevel = 'weak' | 'mid' | 'strong';
export const masteryLevel = (pct: number): MasteryLevel => (pct < 40 ? 'weak' : pct < 70 ? 'mid' : 'strong');
export const MASTERY_LABEL: Record<MasteryLevel, string> = { weak: 'Yếu', mid: 'Trung bình', strong: 'Vững' };
export const MASTERY_COLOR: Record<MasteryLevel, string> = {
  weak: 'var(--skill-weak)', mid: 'var(--skill-mid)', strong: 'var(--skill-strong)',
};
export const DIFFICULTY_LABEL = { easy: 'Dễ', medium: 'Vừa', hard: 'Khó' } as const;

export function formatClock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function formatWait(ms: number): string {
  const min = Math.max(1, Math.ceil(ms / 60_000));
  return min < 60 ? `Sau ${min} phút` : `Sau ${Math.ceil(min / 60)} giờ`;
}

export function formatDuration(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  return m ? `${m} phút ${s % 60} giây` : `${s} giây`;
}

// Lớp = độ dài đường tiên quyết dài nhất tới gốc; trong lớp giữ thứ tự `ids` (caller tự sắp). Vòng → cắt.
// Topic không nối với topic nào lấp vào cột đang ngắn nhất, để sơ đồ không dồn thành một cột dài.
export function layoutSkillGraph(ids: string[], edges: { topicId: string; requiresId: string }[]) {
  const reqs = new Map<string, string[]>();
  for (const e of edges) reqs.set(e.topicId, [...(reqs.get(e.topicId) ?? []), e.requiresId]);
  const memo = new Map<string, number>();
  const visiting = new Set<string>();
  const layer = (id: string): number => {
    if (memo.has(id)) return memo.get(id)!;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const l = Math.max(-1, ...(reqs.get(id) ?? []).filter((r) => ids.includes(r)).map(layer)) + 1;
    visiting.delete(id);
    memo.set(id, l);
    return l;
  };
  const linked = new Set(edges.filter((e) => ids.includes(e.topicId) && ids.includes(e.requiresId)).flatMap((e) => [e.topicId, e.requiresId]));
  const heights: number[] = Array(Math.max(0, ...ids.map(layer)) + 1).fill(0);
  const placed = new Map<string, { id: string; layer: number; row: number }>();
  for (const id of [...ids.filter((i) => linked.has(i)), ...ids.filter((i) => !linked.has(i))]) {
    const l = linked.has(id) ? layer(id) : heights.indexOf(Math.min(...heights));
    placed.set(id, { id, layer: l, row: heights[l]++ });
  }
  return ids.map((id) => placed.get(id)!);
}

export const isWaiting = (t: SkillTopic, now: number) =>
  !t.inProgressAttemptId && !!t.nextAvailableAt && new Date(t.nextAvailableAt).getTime() > now;

// after: kỹ năng cần biết trước đã đo, dùng để nói lý do gợi ý.
export type NextSkill = { topic: SkillTopic; reason: 'resume' | 'suggested' | 'weakest'; after?: SkillTopic };

// Bài đang dở → kỹ năng trong nghề chưa đo mà đã đo đủ phần cần biết trước → kỹ năng điểm thấp nhất làm lại được.
export function pickNextSkill(
  { topics, edges, suggestedTopicIds }: { topics: SkillTopic[]; edges: SkillEdge[]; suggestedTopicIds: string[] },
  now: number,
): NextSkill | null {
  const resume = topics.find((t) => t.inProgressAttemptId);
  if (resume) return { topic: resume, reason: 'resume' };
  const byId = new Map(topics.map((t) => [t.id, t]));
  const todo = suggestedTopicIds.map((id) => byId.get(id)).filter((t): t is SkillTopic => !!t && t.pct === null && !isWaiting(t, now));
  const ready = (t: SkillTopic) =>
    edges.every((e) => e.topicId !== t.id || !byId.has(e.requiresId) || byId.get(e.requiresId)!.pct !== null);
  const suggested = todo.find(ready) ?? todo[0];
  if (suggested) {
    const after = edges
      .filter((e) => e.topicId === suggested.id)
      .map((e) => byId.get(e.requiresId))
      .find((t) => t && t.pct !== null);
    return { topic: suggested, reason: 'suggested', ...(after && { after }) };
  }
  const weakest = topics.filter((t) => t.pct !== null && !isWaiting(t, now)).sort((a, b) => a.pct! - b.pct!)[0];
  return weakest ? { topic: weakest, reason: 'weakest' } : null;
}

// Các lần đo của một topic, cũ → mới, và mức thay đổi của lần cuối so với lần liền trước.
export function topicTrend(history: SkillsOverview['history'], topicId: string) {
  const points = history.filter((h) => h.topicId === topicId).sort((a, b) => a.at.localeCompare(b.at));
  return { points, change: points.length > 1 ? points.at(-1)!.pct - points.at(-2)!.pct : null };
}
