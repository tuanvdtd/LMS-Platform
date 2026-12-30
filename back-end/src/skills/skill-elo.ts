// Engine Elo cho bài đánh giá kỹ năng — Pelánek (2016), "Applications of the Elo rating system in adaptive
// educational systems". Thuần và KHÔNG import gì: seed-demo (--experimental-strip-types) dùng chung file này.

export type Difficulty = 'easy' | 'medium' | 'hard';

export const QUESTIONS_PER_ATTEMPT = 20;
export const TIME_LIMIT_MS = 25 * 60_000;
export const GRACE_MS = 10_000; // bù mạng chậm cho câu gửi sát hạn
export const COOLDOWN_MS = 24 * 3_600_000; // tính từ lúc BẮT ĐẦU lượt trước: mở bài xem câu rồi bỏ cũng phải chờ
export const MIN_ACTIVE_QUESTIONS = 20;
export const START_RATING = 1200;
export const DIFFICULTY_RATING: Record<Difficulty, number> = { easy: 1050, medium: 1200, hard: 1350 };
export const PICK_POOL = 3;

export const expected = (rUser: number, rQ: number): number => 1 / (1 + 10 ** ((rQ - rUser) / 400));
// K giảm dần theo số câu đã trả lời: lúc đầu điểm nhảy nhanh, về sau ổn định.
export const kUser = (n: number): number => 80 / (1 + 0.05 * n);
export const kQuestion = (m: number): number => 40 / (1 + 0.05 * m);
export const deadlineOf = (startedAt: Date): Date => new Date(startedAt.getTime() + TIME_LIMIT_MS);
export const nextAvailableAt = (lastStartedAt: Date): Date => new Date(lastStartedAt.getTime() + COOLDOWN_MS);

// Điểm được phép hiện cho học viên; null = chưa đo. open = lượt đang làm dở của topic: khi đó giữ điểm trước lượt,
// vì điểm đổi sau từng câu sẽ lộ câu vừa trả lời đúng hay sai.
export function visibleRating(
  skill: { rating: number; answerCount: number },
  open?: { ratingBefore: number; _count: { answers: number } },
): number | null {
  if (skill.answerCount <= (open?._count.answers ?? 0)) return null;
  return Math.round(open?.ratingBefore ?? skill.rating);
}

// n / m = số câu học viên (ở topic này) / câu hỏi đã được trả lời TRƯỚC câu này.
export function rate(rUser: number, rQ: number, correct: boolean, n: number, m: number) {
  const p = expected(rUser, rQ);
  const s = correct ? 1 : 0;
  return { user: rUser + kUser(n) * (s - p), question: rQ - kQuestion(m) * (s - p) };
}

// Đúng = tập chọn trùng khít tập đáp án đúng. Rỗng ("Tôi không biết") hoặc có id lạ = sai.
export function isCorrectAnswer(
  options: readonly { id: string; isCorrect: boolean }[],
  selected: readonly string[],
): boolean {
  const picked = new Set(selected);
  const ids = new Set(options.map((o) => o.id));
  return picked.size > 0 && [...picked].every((id) => ids.has(id)) && options.every((o) => o.isCorrect === picked.has(o.id));
}

export type Candidate = { id: string; rating: number; lastSeenAt: number | null; domainId: string | null }; // lastSeenAt null = chưa từng gặp

// Chia đều câu cho các domain để lượt nào cũng chạm tới mọi phần. Trong các domain đang ít câu nhất: ưu tiên câu chưa gặp,
// hết thì lấy nhóm câu gặp lâu nhất. Từ đó lấy 3 câu có R gần học viên nhất (P(đúng) ≈ 50%, đo được nhiều nhất)
// rồi chọn ngẫu nhiên 1 để hai người cùng mức không gặp cùng một đề.
export function pickNext(
  rUser: number,
  candidates: readonly Candidate[],
  servedDomains: readonly (string | null)[], // domain của các câu đã phát trong lượt này
  rng: () => number,
): string | null {
  if (!candidates.length) return null;
  const served = new Map<string | null, number>();
  for (const d of servedDomains) served.set(d, (served.get(d) ?? 0) + 1);
  const least = Math.min(...candidates.map((c) => served.get(c.domainId) ?? 0));
  const open = candidates.filter((c) => (served.get(c.domainId) ?? 0) === least);
  const unseen = open.filter((c) => c.lastSeenAt === null);
  const pool = unseen.length
    ? unseen
    : [...open].sort((a, b) => a.lastSeenAt! - b.lastSeenAt!).slice(0, QUESTIONS_PER_ATTEMPT);
  const near = [...pool]
    .sort((a, b) => Math.abs(a.rating - rUser) - Math.abs(b.rating - rUser) || a.id.localeCompare(b.id))
    .slice(0, PICK_POOL);
  return near[Math.floor(rng() * near.length)].id;
}

export const REVIEW_DOMAINS = 2;
export type DomainAnswer = { domainId: string | null; correct: boolean; userRating: number; questionRating: number };

// Phần nên ôn trước: domain làm kém hơn dự đoán nhiều nhất, tối đa 2. So với dự đoán chứ không đếm câu sai,
// vì sai một câu khó ít đáng lo hơn sai một câu dễ. Mỗi domain chỉ có vài câu nên không đủ để công bố % riêng.
export function weakDomains(answers: readonly DomainAnswer[]): { domainId: string; correct: number; answered: number }[] {
  const by = new Map<string, { gap: number; correct: number; answered: number }>();
  for (const a of answers) {
    if (!a.domainId) continue;
    const d = by.get(a.domainId) ?? { gap: 0, correct: 0, answered: 0 };
    d.gap += Number(a.correct) - expected(a.userRating, a.questionRating);
    d.correct += Number(a.correct);
    d.answered++;
    by.set(a.domainId, d);
  }
  return [...by]
    .filter(([, d]) => d.gap < 0)
    .sort(([x, a], [y, b]) => a.gap - b.gap || x.localeCompare(y))
    .slice(0, REVIEW_DOMAINS)
    .map(([domainId, { correct, answered }]) => ({ domainId, correct, answered }));
}
