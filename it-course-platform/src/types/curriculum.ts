import type { ChecklistItem } from './instructor-course';

// Khớp API back-end/src/curriculum + assets. Giới hạn giống BE.
export const ITEM_TYPE_LABEL = {
  lecture: 'Bài giảng',
  quiz: 'Trắc nghiệm',
  practice_test: 'Bài thi thử',
  coding_exercise: 'Bài tập lập trình',
} as const;
export type ItemType = keyof typeof ITEM_TYPE_LABEL;

export const MAX_TITLE = 80;
export const MAX_RESOURCES = 10;
export const MIN_PUBLISHED_LECTURES = 5;
export const MIN_VIDEO_MINUTES = 30;
export const PDF_MAX_BYTES = 1024 ** 3;
export const THUMBNAIL_MAX_BYTES = 5 * 1024 ** 2;
export const THUMBNAIL_MIN = { width: 750, height: 422 } as const;
export const VIDEO_MAX_BYTES = 1024 ** 3;
export const PROMO_MAX_BYTES = 200 * 1024 ** 2;

export interface AssetRef {
  id: string;
  fileName: string;
  sizeBytes: number;
}

export type AssetKind = 'document' | 'video';
export type AssetStatus = 'uploading' | 'processing' | 'ready' | 'failed';

export interface LibraryAsset extends AssetRef {
  kind: AssetKind;
  durationSec: number | null;
  status: AssetStatus;
  createdAt: string;
}

export interface VideoRef extends AssetRef {
  durationSec: number | null;
  status: AssetStatus;
}

export interface CurriculumItem {
  id: string;
  type: ItemType;
  title: string;
  position: number;
  isPublished: boolean;
  lectureKind: 'video' | 'document' | null;
  description: string | null;
  isPreview: boolean;
  isDownloadable: boolean;
  durationSec: number;
  document: AssetRef | null;
  video: VideoRef | null;
  resources: { id: string; title: string; asset: AssetRef }[];
}

export interface CurriculumSection {
  id: string;
  title: string;
  description: string | null;
  position: number;
  items: CurriculumItem[];
}

export interface CurriculumResponse {
  sections: CurriculumSection[];
  checklist: ChecklistItem[];
}

export interface UpdateItemPayload {
  title?: string;
  description?: string | null;
  isPreview?: boolean;
  isDownloadable?: boolean;
}

export function formatBytes(n: number): string {
  if (n < 1024 ** 2) return `${Math.max(1, Math.round(n / 1024))} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1).replace('.', ',')} MB`;
  return `${(n / 1024 ** 3).toFixed(2).replace('.', ',')} GB`;
}

export function formatDuration(sec: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

// Ô "Bài giảng liên quan" (quiz, bài code): "Bài giảng 3: Tên", đánh số theo loại trên cả khoá.
export function lectureOptions(sections: CurriculumSection[]): { id: string; title: string }[] {
  return sections
    .flatMap((s) => s.items)
    .filter((it) => it.type === 'lecture')
    .map((it, i) => ({ id: it.id, title: `${ITEM_TYPE_LABEL.lecture} ${i + 1}: ${it.title}` }));
}

// Quiz. Giới hạn giống BE quiz.schemas.ts.
export const QUIZ_LIMITS = {
  description: 1000,
  stem: 5000,
  option: 500,
  explanation: 600,
  minOptions: 2,
  maxOptions: 5,
  maxQuestions: 15,
  maxTimeLimitMin: 180,
  maxAttempts: 10,
  maxTopics: 3,
} as const;

export type QuestionType = 'single_choice' | 'multiple_choice';
export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  single_choice: 'Một đáp án',
  multiple_choice: 'Nhiều đáp án',
};

export interface QuizOption {
  id: string;
  position: number;
  content: string;
  isCorrect: boolean;
  explanation: string | null;
}

export interface QuizQuestion {
  id: string;
  position: number;
  type: QuestionType;
  stem: string;
  relatedItemId: string | null;
  answerCount: number;
  options: QuizOption[];
}

export interface QuizDetail {
  description: string | null;
  passScorePct: number;
  shuffle: boolean;
  timeLimitMin: number | null; // null = không giới hạn
  maxAttempts: number | null; // số lượt trong 24 giờ; null = không giới hạn
  questions: QuizQuestion[];
}

export interface QuizMutation {
  quiz: QuizDetail;
  curriculum: CurriculumResponse;
}

export interface UpdateQuizPayload {
  description?: string | null;
  passScorePct?: number;
  shuffle?: boolean;
  timeLimitMin?: number | null;
  maxAttempts?: number | null;
}

export interface QuestionPayload {
  type: QuestionType;
  stem: string;
  relatedItemId: string | null;
  options: { content: string; isCorrect: boolean; explanation: string | null }[];
}
