// CSV ngân hàng câu kỹ năng = CSV quiz + cột difficulty, domain. Dùng lại bộ đọc của quiz, chỉ đọc thêm 2 cột.
// File thuần, chỉ import tương đối → test bằng node:test.
import { type CsvError, csvToQuestions, parseCsv } from '../../../instructor/(manage)/courses/[id]/manage/_components/curriculum/quiz-csv.ts';
import type { QuestionPayload } from '../../../../types/curriculum.ts';
import type { SkillDifficulty, SkillDomain } from '../../../../types/skills.ts';

const ALIASES: Record<string, SkillDifficulty> = { easy: 'easy', medium: 'medium', hard: 'hard', dễ: 'easy', vừa: 'medium', khó: 'hard' };

type Parsed = { questions: (QuestionPayload & { difficulty: SkillDifficulty; domainId: string | null })[]; rows: number[]; errors: CsvError[] };

// domains rỗng = topic chưa chia domain, bỏ qua cột domain.
export function csvToSkillQuestions(text: string, domains: readonly SkillDomain[]): Parsed {
  const base = csvToQuestions(text);
  const [header = [], ...rows] = parseCsv(text);
  const at = (name: string) => header.findIndex((h) => h.trim().toLowerCase() === name);
  const col = at('difficulty');
  const domainCol = at('domain');
  // Lỗi cả file (không phải UTF-8, thiếu cột quiz) giữ nguyên, không chồng thêm lỗi cột difficulty.
  if (base.errors.some((e) => e.row <= 1) && !base.questions.length) return { questions: [], rows: [], errors: base.errors };
  const lost = [...(col < 0 ? ['difficulty'] : []), ...(domains.length && domainCol < 0 ? ['domain'] : [])];
  if (lost.length) return { questions: [], rows: [], errors: [{ row: 1, message: `Thiếu cột: ${lost.join(', ')}` }] };
  const errors = [...base.errors];
  const questions: Parsed['questions'] = [];
  const okRows: number[] = [];
  base.questions.forEach((q, i) => {
    const row = base.rows[i];
    const cell = (c: number) => (rows[row - 2]?.[c] ?? '').trim().toLowerCase();
    const key = cell(col);
    const d = Object.hasOwn(ALIASES, key) ? ALIASES[key] : undefined;
    const domain = domains.find((x) => x.name.toLowerCase() === cell(domainCol));
    if (!d) errors.push({ row, message: 'Cột difficulty phải là easy, medium hoặc hard' });
    else if (domains.length && !domain) errors.push({ row, message: `Cột domain phải là một trong: ${domains.map((x) => x.name).join('; ')}` });
    else {
      questions.push({ ...q, difficulty: d, domainId: domain?.id ?? null });
      okRows.push(row);
    }
  });
  return { questions, rows: okRows, errors: errors.sort((a, b) => a.row - b.row) };
}
