// Thống kê câu hỏi quiz + tổng hợp lượt làm. Hàm thuần, KHÔNG import gì: seed-demo
// (node --experimental-strip-types) dùng lại trong test kiểm chứng.

export const ITEM_MIN_N = 30;

export type ItemQuestion = { id: string; options: { id: string }[] };
export type ItemAnswer = { questionId: string; selectedOptionIds: string[]; isCorrect: boolean; pointsAwarded: number };
export type ItemStat = {
  id: string;
  n: number;
  p: number | null;
  options: { id: string; pickedCount: number; pickedRate: number }[];
};
export type AttemptRow = { userId: string; attemptNo: number; scorePct: number; passed: boolean };
export type QuizSummary = {
  n: number;
  meanPct: number | null;
  medianPct: number | null;
  passRateFirstPct: number | null;
  passRateFinalPct: number | null;
  avgAttemptsToPass: number | null;
  histogram: { fromPct: number; toPct: number; count: number }[];
};

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

export function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// attempts: đáp án của từng lượt; nơi gọi chỉ đưa lượt nộp sớm nhất của mỗi học viên (lượt sau đã biết câu nào sai).
export function analyzeItems(questions: ItemQuestion[], attempts: ItemAnswer[][]): ItemStat[] {
  return questions.map((q) => {
    const rows = attempts.flatMap((answers) => answers.filter((a) => a.questionId === q.id));
    const n = rows.length;
    const options = q.options.map((o) => {
      const pickedCount = rows.filter((r) => r.selectedOptionIds.includes(o.id)).length;
      return { id: o.id, pickedCount, pickedRate: n ? pickedCount / n : 0 };
    });
    return { id: q.id, n, p: n ? mean(rows.map((r) => (r.isCorrect ? 1 : 0))) : null, options };
  });
}

// Lượt nộp sớm nhất (attemptNo nhỏ nhất) của mỗi học viên.
export function firstAttempts<T extends { userId: string; attemptNo: number }>(attempts: T[]): T[] {
  const first = new Map<string, T>();
  for (const a of attempts) {
    const cur = first.get(a.userId);
    if (!cur || a.attemptNo < cur.attemptNo) first.set(a.userId, a);
  }
  return [...first.values()];
}

// attempts: mọi lượt ĐÃ NỘP của một quiz.
export function summarizeAttempts(attempts: AttemptRow[]): QuizSummary {
  const byUser = new Map<string, AttemptRow[]>();
  for (const a of [...attempts].sort((x, y) => x.attemptNo - y.attemptNo)) {
    const list = byUser.get(a.userId);
    if (list) list.push(a);
    else byUser.set(a.userId, [a]);
  }
  const lists = [...byUser.values()];
  const firsts = lists.map((l) => l[0]);
  const toPass = lists.flatMap((l) => {
    const i = l.findIndex((a) => a.passed);
    return i < 0 ? [] : [i + 1];
  });
  const n = firsts.length;
  const pct = (k: number) => (n ? (100 * k) / n : null);
  const histogram = Array.from({ length: 10 }, (_, i) => ({ fromPct: i * 10, toPct: i * 10 + 10, count: 0 }));
  for (const f of firsts) histogram[Math.min(9, Math.floor(f.scorePct / 10))].count++;
  return {
    n,
    meanPct: n ? mean(firsts.map((f) => f.scorePct)) : null,
    medianPct: median(firsts.map((f) => f.scorePct)),
    passRateFirstPct: pct(firsts.filter((f) => f.passed).length),
    passRateFinalPct: pct(toPass.length),
    avgAttemptsToPass: toPass.length ? mean(toPass) : null,
    histogram,
  };
}
