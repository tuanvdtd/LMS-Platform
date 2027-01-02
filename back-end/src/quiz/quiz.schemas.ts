import { QuestionType } from '@prisma/client';
import { z } from 'zod';
import { emptyToNull } from '../curriculum/curriculum.schemas.js';

// Giới hạn khi soạn quiz. FE dùng cùng giới hạn.
export const QUIZ_MAX_TIME_LIMIT_MIN = 180;
export const QUIZ_MAX_ATTEMPTS = 10;
const timeLimitMsg = `Từ 1 đến ${QUIZ_MAX_TIME_LIMIT_MIN} phút`;
const attemptsMsg = `Từ 1 đến ${QUIZ_MAX_ATTEMPTS} lượt`;

export const updateQuizSchema = z
  .object({
    description: z.string().trim().max(1000, 'Tối đa 1000 ký tự').transform(emptyToNull).nullable(),
    passScorePct: z.int().min(0, 'Từ 0 đến 100').max(100, 'Từ 0 đến 100'),
    shuffle: z.boolean(),
    // null = không giới hạn
    timeLimitMin: z.int().min(1, timeLimitMsg).max(QUIZ_MAX_TIME_LIMIT_MIN, timeLimitMsg).nullable(),
    maxAttempts: z.int().min(1, attemptsMsg).max(QUIZ_MAX_ATTEMPTS, attemptsMsg).nullable(),
  })
  .partial()
  .strict();
export type UpdateQuizInput = z.output<typeof updateQuizSchema>;

// Giới hạn chung cho soạn tay, import và nộp bài; FE (QUIZ_LIMITS) dùng cùng số.
export const QUIZ_MAX_QUESTIONS = 15;
export const QUIZ_MAX_OPTIONS = 5;

const optionSchema = z
  .object({
    content: z.string().trim().min(1, 'Nhập nội dung đáp án').max(500, 'Tối đa 500 ký tự'),
    isCorrect: z.boolean(),
    explanation: z.string().trim().max(600, 'Tối đa 600 ký tự').transform(emptyToNull).nullable().optional(),
  })
  .strict();

export const questionSchema = z
  .object({
    type: z.enum(QuestionType),
    stem: z.string().trim().min(1, 'Nhập đề bài').max(5000, 'Tối đa 5000 ký tự'),
    relatedItemId: z.guid().nullable().optional(),
    options: z.array(optionSchema).min(2, 'Cần ít nhất 2 đáp án').max(QUIZ_MAX_OPTIONS, `Tối đa ${QUIZ_MAX_OPTIONS} đáp án`),
  })
  .strict()
  .superRefine((q, ctx) => {
    const correct = q.options.filter((o) => o.isCorrect).length;
    if (q.type === 'single_choice' && correct !== 1) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Chọn đúng 1 đáp án đúng' });
    }
    if (q.type === 'multiple_choice' && correct < 1) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Chọn ít nhất 1 đáp án đúng' });
    }
    q.options.forEach((o, i) => {
      if (o.content && q.options.findIndex((x) => x.content === o.content) < i) {
        ctx.addIssue({ code: 'custom', path: ['options', i, 'content'], message: 'Đáp án này bị trùng' });
      }
    });
  });
export type QuestionInput = z.output<typeof questionSchema>;

export const moveQuestionSchema = z.object({ index: z.int().min(0) }).strict();
export type MoveQuestionInput = z.output<typeof moveQuestionSchema>;

export const importQuestionsSchema = z
  .object({
    questions: z
      .array(questionSchema)
      .min(1, 'Chưa có câu hỏi nào')
      .max(QUIZ_MAX_QUESTIONS, `Tối đa ${QUIZ_MAX_QUESTIONS} câu`),
  })
  .strict();
export type ImportQuestionsInput = z.output<typeof importQuestionsSchema>;
