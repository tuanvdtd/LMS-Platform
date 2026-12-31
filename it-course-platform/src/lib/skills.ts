// Helper thuần cho bài đánh giá kỹ năng. Chỉ import tương đối → test bằng node:test.
import type { SkillTopic, SkillsOverview } from '@/types/skills';

export type MasteryLevel = 'weak' | 'mid' | 'strong';
export const masteryLevel = (rating: number): MasteryLevel => (rating < 1300 ? 'weak' : rating < 1500 ? 'mid' : 'strong');
export const MASTERY_LABEL: Record<MasteryLevel, string> = { weak: 'Yếu', mid: 'Trung bình', strong: 'Vững' };
export const MASTERY_COLOR: Record<MasteryLevel, string> = {
  weak: 'var(--skill-weak)', mid: 'var(--skill-mid)', strong: 'var(--skill-strong)',
};
export const MASTERY_RANGE: Record<MasteryLevel, string> = { weak: 'dưới 1300', mid: '1300–1499', strong: 'từ 1500' };

// Vị trí 0–100 trên thanh đo. Elo không có trần nên thanh trải từ điểm sau một lượt sai hết tới điểm sau nhiều lượt đúng hết.
export const RATING_MIN = 800;
export const RATING_MAX = 1800;
export const ratingPos = (rating: number) => Math.min(100, Math.max(0, ((rating - RATING_MIN) / (RATING_MAX - RATING_MIN)) * 100));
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
  if (!m) return `${s} giây`;
  return s % 60 ? `${m} phút ${s % 60} giây` : `${m} phút`;
}

export const isWaiting = (t: SkillTopic, now: number) =>
  !t.inProgressAttemptId && !!t.nextAvailableAt && new Date(t.nextAvailableAt).getTime() > now;

const LEVELS: MasteryLevel[] = ['weak', 'mid', 'strong'];
const MARKS = [{ at: 1300, level: 'mid' }, { at: 1500, level: 'strong' }] as const;

// Mức kế tiếp và số điểm còn thiếu; null = đã ở mức cao nhất.
export function nextMark(rating: number) {
  const mark = MARKS.find((m) => rating < m.at);
  return mark ? { ...mark, left: mark.at - rating } : null;
}

export function levelChange(before: number | null, after: number): 'first' | 'up' | 'down' | 'same' {
  if (before === null) return 'first';
  const step = LEVELS.indexOf(masteryLevel(after)) - LEVELS.indexOf(masteryLevel(before));
  return step > 0 ? 'up' : step < 0 ? 'down' : 'same';
}

export function byDomain<T extends { domain: string | null }>(items: T[]): { name: string | null; items: T[] }[] {
  const groups = new Map<string | null, T[]>();
  for (const it of items) groups.set(it.domain, [...(groups.get(it.domain) ?? []), it]);
  return [...groups].map(([name, list]) => ({ name, items: list }));
}

export const retryAt = (startedAt: string) => new Date(Date.parse(startedAt) + 24 * 3_600_000);

export const hasCode = (stem: string) => stem.includes('```');

const SHORT_OPTION = 26;
export const shortOptions = (options: { content: string }[]) =>
  options.every((o) => !o.content.includes('\n') && o.content.replace(/`/g, '').length <= SHORT_OPTION);

// Toạ độ % trên đường mòn tiến độ: x cách đều, y vừa lên dốc vừa gợn để nhìn ra con đường.
export function trailPoint(i: number, total: number) {
  const t = total > 1 ? i / (total - 1) : 1;
  return { x: 3 + t * 94, y: 12 + t * 66 + Math.sin(t * Math.PI * 5) * 9 * (1 - t) };
}

// Các lần đo của một topic, cũ → mới, và mức thay đổi của lần cuối so với lần liền trước.
export function topicTrend(history: SkillsOverview['history'], topicId: string) {
  const points = history.filter((h) => h.topicId === topicId).sort((a, b) => a.at.localeCompare(b.at));
  return { points, change: points.length > 1 ? points.at(-1)!.rating - points.at(-2)!.rating : null };
}

// Số liệu cho dải tóm tắt. null = chưa đo kỹ năng nào.
export function skillSummary({ topics, history }: Pick<SkillsOverview, 'topics' | 'history'>) {
  const measured = topics.flatMap((t) => (t.rating === null ? [] : [{ id: t.id, name: t.name, rating: t.rating }]));
  if (!measured.length) return null;
  const counts: Record<MasteryLevel, number> = { strong: 0, mid: 0, weak: 0 };
  for (const t of measured) counts[masteryLevel(t.rating)]++;
  const runs = measured.flatMap((t) => {
    const { points } = topicTrend(history, t.id);
    return points.length ? [{ name: t.name, from: points[0].rating, to: points.at(-1)!.rating, at: points.at(-1)!.at }] : [];
  });
  const improved = runs.filter((r) => r.to > r.from).sort((a, b) => b.to - b.from - (a.to - a.from))[0] ?? null;
  const last = [...runs].sort((a, b) => b.at.localeCompare(a.at))[0];
  return {
    counts,
    best: measured.reduce((a, b) => (b.rating > a.rating ? b : a)),
    improved,
    latest: last ? { name: last.name, rating: last.to, at: last.at } : null,
  };
}
