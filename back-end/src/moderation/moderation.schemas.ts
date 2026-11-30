import { z } from 'zod';

const noNul = (s: string) => !s.includes('\u0000');
const BAD_CHAR = 'Nội dung chứa ký tự không hợp lệ';

export const targetTypeSchema = z.enum(['course', 'post']);
export type ModerationTarget = z.output<typeof targetTypeSchema>;

export const createReportSchema = z
  .object({
    targetType: targetTypeSchema,
    targetId: z.guid(),
    reason: z.enum(['inaccurate', 'copyright', 'harmful', 'inappropriate', 'spam', 'other']),
    detail: z
      .string()
      .trim()
      .max(1000, 'Mô tả tối đa 1000 ký tự')
      .refine(noNul, BAD_CHAR)
      .optional()
      .transform((s) => s || undefined),
  })
  .strict()
  .refine((v) => v.reason !== 'other' || !!v.detail, { path: ['detail'], message: 'Hãy mô tả vấn đề' });
export type CreateReportInput = z.output<typeof createReportSchema>;

export const REPORTS_PAGE_SIZE = 20;
export const reportsQuery = z
  .object({
    tab: z.enum(['open', 'removed']).default('open'),
    type: targetTypeSchema.default('course'),
    page: z.coerce.number().int().min(1).default(1),
  })
  .strict();
export type ReportsQuery = z.output<typeof reportsQuery>;
