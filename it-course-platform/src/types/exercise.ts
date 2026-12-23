import type { Verdict } from '@/types';

// Khớp API back-end/src/exercise. Giới hạn giống BE.
export const LANGUAGES = { javascript: 'JavaScript', python: 'Python', cpp: 'C++', java: 'Java', csharp: 'C#' } as const;
export type Language = keyof typeof LANGUAGES;
export const LANGUAGE_IDS = Object.keys(LANGUAGES) as Language[];

export const MAX_TESTS = 20;
export const MAX_IO_BYTES = 64 * 1024;
export const MAX_CODE_BYTES = 64 * 1024;
export const MAX_HINTS = 5;
export const MAX_HINT = 500;
export const MAX_INSTRUCTIONS = 20_000;
export const MAX_SOLUTION_EXPLANATION = 5000;
// Mốc chạy code cố định cho mọi bài — phải khớp LANGUAGES/MEMORY_LIMIT_KB ở back-end/src/exercise/code-runner.ts
// và VERIFY_BUDGET ở back-end/src/exercise/exercise.service.ts.
export const CPU_LIMIT_MS: Record<Language, number> = { javascript: 4000, python: 6000, cpp: 2000, java: 6000, csharp: 4000 };
// Khớp các gói cài ở back-end/piston/install-runtimes.sh.
export const RUNTIME_NOTE: Record<Language, string> = {
  javascript: 'Node.js 20',
  python: 'Python 3.12, có sẵn numpy, pandas, scipy, sympy',
  cpp: 'C++17, GCC 10.2',
  java: 'Java 15, lớp chứa hàm main đặt đầu file',
  csharp: 'C# 9, Mono 6.12',
};
export const MEMORY_LIMIT_KB = 256 * 1024;
export const VERIFY_BUDGET_PCT = 70;

export type SubmissionStatus =
  | 'pending' | 'running' | 'accepted' | 'wrong_answer' | 'time_limit_exceeded'
  | 'runtime_error' | 'compile_error' | 'internal_error';

export interface ExerciseTest {
  id: string;
  position: number;
  input: string;
  expectedOutput: string;
  isPublic: boolean;
  points: number;
}
export interface StarterCode {
  language: Language;
  code: string;
  solutionCode: string | null;
}
export interface ExerciseDetail {
  title: string;
  isPublished: boolean;
  instructions: string;
  hints: string[];
  solutionExplanation: string | null;
  relatedItemId: string | null;
  languages: Language[];
  updatedAt: string;
  starters: StarterCode[];
  tests: ExerciseTest[];
}
export type UpdateExercisePayload = Partial<
  Pick<ExerciseDetail, 'instructions' | 'hints' | 'solutionExplanation' | 'relatedItemId'>
>;
export interface UpdateCodePayload {
  languages: Language[];
  starters: StarterCode[];
  tests: { id?: string; input: string; expectedOutput: string; isPublic: boolean; points: number }[];
}
export interface ExerciseMutation {
  exercise: ExerciseDetail;
}
export interface VerifyReport {
  passed: boolean;
  problems: string[];
  languages: {
    language: Language;
    compileError: string | null;
    tests: { testCaseId: string; status: SubmissionStatus; stdout: string; timeMs: number | null; slow: boolean }[];
  }[];
}

export interface LearnExercise {
  itemId: string;
  title: string;
  instructions: string;
  relatedItem: { id: string; title: string } | null;
  languages: Language[];
  starters: Partial<Record<Language, string>>;
  publicTests: { id: string; input: string; expectedOutput: string }[];
  hiddenTestCount: number;
  hints: string[];
  completed: boolean;
  bestScore: number | null;
  solution: { codes: Partial<Record<Language, string>>; explanation: string | null } | null;
}
export interface CodePayload {
  language: Language;
  sourceCode: string;
}
export interface RunResult {
  compileError: string | null;
  tests: {
    testCaseId: string;
    input: string;
    expectedOutput: string;
    stdout: string;
    stderr: string;
    status: SubmissionStatus;
    timeMs: number | null;
  }[];
}
export interface SubmissionSummary {
  id: string;
  language: Language;
  status: SubmissionStatus;
  score: number;
  passedTests: number;
  totalTests: number;
  submittedAt: string;
  gradedAt: string | null;
}
export type SubmissionTestResult =
  | { testCaseId: string; position: number; isPublic: true; status: SubmissionStatus; timeMs: number | null; input: string; expectedOutput: string; stdout: string; stderr: string }
  | { testCaseId: string; position: number; isPublic: false; status: SubmissionStatus; timeMs: number | null };
export interface SubmissionDetail extends SubmissionSummary {
  sourceCode: string;
  compileError: string | null;
  maxTimeMs: number | null;
  maxMemoryKb: number | null;
  results: SubmissionTestResult[];
}

const VERDICT: Record<SubmissionStatus, Verdict> = {
  pending: 'Pending',
  running: 'Running',
  accepted: 'AC',
  wrong_answer: 'WA',
  time_limit_exceeded: 'TLE',
  runtime_error: 'RE',
  compile_error: 'CE',
  internal_error: 'IE',
};
export const isSubmissionStatus = (s: unknown): s is SubmissionStatus => typeof s === 'string' && s in VERDICT;
export const verdictOf = (s: SubmissionStatus): Verdict => VERDICT[s];
export const isGrading = (s: SubmissionStatus) => s === 'pending' || s === 'running';
// Cùng ngưỡng kẹt với BE (5 phút): quá hạn thì BE dọn bài khi nộp mới, FE không khoá nút nữa.
const STALE_MS = 5 * 60_000;
export const isInflight = (s: SubmissionSummary) => isGrading(s.status) && Date.now() - Date.parse(s.submittedAt) < STALE_MS;
