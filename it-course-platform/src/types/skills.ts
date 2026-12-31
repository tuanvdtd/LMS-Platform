// Mirror response của back-end/src/skills (skills.service.ts, skill-bank.service.ts).
import type { QuestionPayload } from '@/types/curriculum';
import type { LearnerLevel, Occupation } from '@/types/preferences';

export type SkillDifficulty = 'easy' | 'medium' | 'hard';

export interface SkillTopic {
  id: string;
  slug: string;
  name: string;
  category: string | null;
  courseCount: number;
  rating: number | null; // điểm Elo; null = chưa đo
  answerCount: number;
  nextAvailableAt: string | null;
  inProgressAttemptId: string | null;
  lastAttemptId: string | null; // lượt gần nhất có kết quả
  domains: string[]; // rỗng = topic chưa chia phần
}
export interface SkillEdge { topicId: string; requiresId: string }
export interface UntestedTopic { id: string; slug: string; name: string; courseCount: number }
export interface RoadmapBranch {
  key: string;
  label: string | null; // null = nghề không chia nhánh
  followTopicId: string | null;
  stages: { required: string[]; optional: string[] }[]; // Nền tảng, Cốt lõi, Chuyên sâu; id topic theo thứ tự học
}
export interface SkillsOverview {
  profile: { occupation: Occupation | null; level: LearnerLevel | null };
  topics: SkillTopic[];
  untestedTopics: UntestedTopic[];
  followedTopicIds: string[];
  roadmap: { followedKey: string | null; branches: RoadmapBranch[] } | null;
  history: { topicId: string; at: string; rating: number }[];
  edges: SkillEdge[];
}

type TopicRef = { slug: string; name: string };
export interface AttemptQuestion {
  id: string;
  type: 'single_choice' | 'multiple_choice';
  stem: string;
  options: { id: string; content: string }[];
}
export interface AttemptResult {
  state: 'result';
  attemptId: string;
  topic: TopicRef;
  status: 'submitted' | 'expired';
  startedAt: string;
  finishedAt: string;
  ratingBefore: number | null; // null = lần đo đầu của topic
  ratingAfter: number;
  answered: number;
  correct: number;
  reviewAttempts: number;
  weakDomains: { id: string; name: string; correct: number; answered: number; courses: { slug: string; title: string }[] }[];
  items: { position: number; stem: string; domain: string | null; isCorrect: boolean | null; skipped: boolean }[];
}
export type AttemptState =
  | {
      state: 'question';
      attemptId: string;
      topic: TopicRef;
      position: number;
      total: number;
      deadlineAt: string;
      now: string;
      question: AttemptQuestion;
    }
  | AttemptResult;

// Phần kiến thức nhỏ trong topic, tên tiếng Anh theo tài liệu chính thức.
export interface SkillDomain { id: string; name: string }

// ── Admin ngân hàng câu ──
export interface AdminSkillTopic {
  id: string;
  slug: string;
  name: string;
  active: Record<SkillDifficulty, number>;
  archived: number;
}
export interface AdminSkillQuestion {
  id: string;
  type: 'single_choice' | 'multiple_choice';
  stem: string;
  difficulty: SkillDifficulty;
  domain: SkillDomain | null; // null khi topic chưa chia domain
  rating: number;
  answerCount: number;
  correctCount: number;
  archivedAt: string | null;
  options: { id: string; content: string; isCorrect: boolean; explanation: string | null }[];
}
export type SkillQuestionPayload = QuestionPayload & { difficulty: SkillDifficulty; domainId: string | null };
