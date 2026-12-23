import { z } from 'zod';
import { STARTER_TEMPLATES } from '@/lib/code-templates';
import { type ExerciseDetail, type Language, LANGUAGE_IDS, MAX_CODE_BYTES, MAX_IO_BYTES, MAX_TESTS, type UpdateCodePayload } from '@/types/exercise';

const n = (v: number) => v.toLocaleString('vi-VN');
// BE đếm .length (UTF-16) nên FE cũng vậy.
const code = z.string().max(MAX_CODE_BYTES, `Tối đa ${n(MAX_CODE_BYTES)} ký tự`);
const io = z.string().max(MAX_IO_BYTES, `Tối đa ${n(MAX_IO_BYTES)} ký tự`);
const starter = z.object({ code, solutionCode: code });

export const codeSchema = z.object({
  languages: z.array(z.enum(LANGUAGE_IDS as [Language, ...Language[]])).min(1, 'Chọn ít nhất 1 ngôn ngữ'),
  starters: z.object({ javascript: starter, python: starter, cpp: starter, java: starter, csharp: starter }),
  tests: z
    .array(
      z.object({
        testId: z.string().optional(), // id test đã lưu; useFieldArray giữ riêng key `id` nên đổi tên
        input: io,
        expectedOutput: io,
        isPublic: z.boolean(),
        points: z.number({ error: 'Nhập số' }).int('Nhập số nguyên').min(1, 'Từ 1 đến 100').max(100, 'Từ 1 đến 100'),
      }),
    )
    .max(MAX_TESTS, `Tối đa ${MAX_TESTS} test`),
});
export type CodeValues = z.infer<typeof codeSchema>;

const EMPTY = { code: '', solutionCode: '' };

export function toCodeValues(ex: ExerciseDetail): CodeValues {
  const starterOf = (language: Language) => {
    const s = ex.starters.find((x) => x.language === language);
    if (s) return { code: s.code, solutionCode: s.solutionCode ?? '' };
    // Ngôn ngữ đã bật mà chưa có starter (bài mới): điền mẫu như lúc tick bật, tránh hỏi xác nhận oan khi bỏ tick.
    return ex.languages.includes(language) ? { code: STARTER_TEMPLATES[language], solutionCode: '' } : EMPTY;
  };
  return {
    languages: ex.languages,
    starters: {
      javascript: starterOf('javascript'),
      python: starterOf('python'),
      cpp: starterOf('cpp'),
      java: starterOf('java'),
      csharp: starterOf('csharp'),
    },
    tests: ex.tests.map((t) => ({
      testId: t.id,
      input: t.input,
      expectedOutput: t.expectedOutput,
      isPublic: t.isPublic,
      points: t.points,
    })),
  };
}

export const toCodePayload = (v: CodeValues): UpdateCodePayload => ({
  languages: v.languages,
  starters: v.languages.map((language) => {
    const s = v.starters[language];
    return { language, code: s.code, solutionCode: s.solutionCode.trim() ? s.solutionCode : null };
  }),
  tests: v.tests.map(({ testId, ...t }) => (testId ? { id: testId, ...t } : t)),
});

// Path lỗi 400 của BE → field trong form; null = không gắn được vào ô nào (hiện toast).
export function codeField(path: string[], languages: Language[]): string | null {
  const [head, index, key] = path;
  if (head === 'starters') return index && key ? `starters.${languages[Number(index)]}.${key}` : null;
  if (head === 'tests' && key === 'id') return null;
  return path.join('.') || null;
}
