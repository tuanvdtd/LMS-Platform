// Luật của lộ trình kỹ năng. Chỉ import tương đối → test bằng node:test.
import type { RoadmapBranch, SkillTopic, SkillsOverview, UntestedTopic } from '@/types/skills';

export const STAGE_LABEL = ['Nền tảng', 'Cốt lõi', 'Chuyên sâu'] as const;

// skill = null: topic chưa có bài đánh giá.
export type RoadmapNode = UntestedTopic & { skill: SkillTopic | null };
export type RoadmapStage = { required: RoadmapNode[]; optional: RoadmapNode[]; measured: number; measurable: number };
export type RoadmapView = { branch: RoadmapBranch; stages: RoadmapStage[]; extras: RoadmapNode[] };

export function roadmapView({ roadmap, topics, untestedTopics, followedTopicIds }: SkillsOverview, branchKey: string | null): RoadmapView | null {
  if (!roadmap) return null;
  const nodes = new Map<string, RoadmapNode>([
    ...topics.map((t) => [t.id, { id: t.id, slug: t.slug, name: t.name, courseCount: t.courseCount, skill: t }] as const),
    ...untestedTopics.map((t) => [t.id, { ...t, skill: null }] as const),
  ]);
  const pick = (ids: string[]) => ids.flatMap((id) => nodes.get(id) ?? []);
  const key = branchKey ?? roadmap.followedKey;
  const branch = roadmap.branches.find((b) => b.key === key) ?? roadmap.branches[0];
  const inBranch = new Set(branch.stages.flatMap((s) => [...s.required, ...s.optional]));
  return {
    branch,
    stages: branch.stages.map((s) => {
      const required = pick(s.required);
      return {
        required,
        optional: pick(s.optional),
        measured: required.filter((n) => n.skill && n.skill.rating !== null).length,
        measurable: required.filter((n) => n.skill).length,
      };
    }),
    extras: pick(followedTopicIds.filter((id) => !inBranch.has(id))),
  };
}

// Mốc cần chú ý trên lộ trình: kỹ năng nên bù trước, nếu không có thì kỹ năng đầu tiên có bài đánh giá mà chưa đo.
export function pathFocus(nodes: readonly RoadmapNode[], gapTopicId: string | undefined): { index: number; label: string } | null {
  const gap = nodes.findIndex((n) => n.id === gapTopicId);
  if (gap >= 0) return { index: gap, label: 'Nên bù trước' };
  const todo = nodes.findIndex((n) => n.skill && n.skill.rating === null);
  return todo >= 0 ? { index: todo, label: 'Nên đo trước' } : null;
}
