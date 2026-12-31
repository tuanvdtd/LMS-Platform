// src/lib/api/skills.ts — Bài đánh giá kỹ năng. Chỉ gọi từ client component.
import { api } from '@/lib/api/client';
import { topicShortName } from '@/lib/category-links';
import type { AttemptState, SkillsOverview } from '@/types/skills';

const shortTopic = <T extends { name: string }>(t: T): T => ({ ...t, name: topicShortName(t.name) });
const shortState = (s: AttemptState): AttemptState => ({ ...s, topic: shortTopic(s.topic) });

export const getSkills = () =>
  api.get<SkillsOverview>('/skills').then(({ data }): SkillsOverview => ({
    ...data,
    // Hai phía không lên cùng lúc: bản back-end cũ chưa trả domains, lastAttemptId.
    topics: data.topics.map((t) => ({ ...shortTopic(t), domains: t.domains ?? [], lastAttemptId: t.lastAttemptId ?? null })),
    untestedTopics: data.untestedTopics.map(shortTopic),
  }));
export const startAttempt = (topicSlug: string) => api.post<AttemptState>(`/skills/${topicSlug}/attempts`).then((r) => shortState(r.data));
export const getAttempt = (id: string) => api.get<AttemptState>(`/skills/attempts/${id}`).then((r) => shortState(r.data));
export const answerAttempt = (id: string, body: { questionId: string; optionIds: string[] }) =>
  api.post<AttemptState>(`/skills/attempts/${id}/answer`, body).then((r) => shortState(r.data));
