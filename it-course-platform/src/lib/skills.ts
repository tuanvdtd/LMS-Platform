// Helper thuần cho bài đánh giá kỹ năng. Chỉ import tương đối → test bằng node:test.
import type { SkillTopic, SkillsOverview } from '@/types/skills';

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

export const isWaiting = (t: SkillTopic, now: number) =>
  !t.inProgressAttemptId && !!t.nextAvailableAt && new Date(t.nextAvailableAt).getTime() > now;

// Các lần đo của một topic, cũ → mới, và mức thay đổi của lần cuối so với lần liền trước.
export function topicTrend(history: SkillsOverview['history'], topicId: string) {
  const points = history.filter((h) => h.topicId === topicId).sort((a, b) => a.at.localeCompare(b.at));
  return { points, change: points.length > 1 ? points.at(-1)!.pct - points.at(-2)!.pct : null };
}

// Số liệu cho dải tóm tắt. null = chưa đo kỹ năng nào.
export function skillSummary({ topics, history }: Pick<SkillsOverview, 'topics' | 'history'>) {
  const measured = topics.flatMap((t) => (t.pct === null ? [] : [{ id: t.id, name: t.name, pct: t.pct }]));
  if (!measured.length) return null;
  const counts: Record<MasteryLevel, number> = { strong: 0, mid: 0, weak: 0 };
  for (const t of measured) counts[masteryLevel(t.pct)]++;
  const runs = measured.flatMap((t) => {
    const { points } = topicTrend(history, t.id);
    return points.length ? [{ name: t.name, from: points[0].pct, to: points.at(-1)!.pct, at: points.at(-1)!.at }] : [];
  });
  const improved = runs.filter((r) => r.to > r.from).sort((a, b) => b.to - b.from - (a.to - a.from))[0] ?? null;
  const last = [...runs].sort((a, b) => b.at.localeCompare(a.at))[0];
  return {
    counts,
    best: measured.reduce((a, b) => (b.pct > a.pct ? b : a)),
    improved,
    latest: last ? { name: last.name, pct: last.to, at: last.at } : null,
  };
}
