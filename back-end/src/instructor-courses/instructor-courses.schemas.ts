import { CourseStatus, SkillLevel } from '@prisma/client';
import { z } from 'zod';
import { isPriceTier } from '../revenue/price-guard.js';
import { countWords } from './course-checklist.js';

// Luật PATCH. FE dùng cùng giới hạn.
const title = z.string().trim().min(1, 'Nhập tên khoá học').max(60, 'Tối đa 60 ký tự');
const emptyToNull = (s: string) => (s === '' ? null : s);
const stringList = z
  .array(z.string().trim().max(160, 'Tối đa 160 ký tự'))
  .max(10, 'Tối đa 10 mục')
  .transform((list) => list.filter(Boolean));

// GET /instructor/courses: trang "Khoá học của tôi".
export const COURSES_PAGE_SIZE = 10;
export const listCoursesQuery = z.object({
  status: z.enum(CourseStatus).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
});
export type ListCoursesQuery = z.output<typeof listCoursesQuery>;

export const createCourseSchema = z.object({ title }).strict();
export type CreateCourseInput = z.output<typeof createCourseSchema>;

export const updateCourseSchema = z
  .object({
    title,
    subtitle: z.string().trim().max(120, 'Tối đa 120 ký tự').transform(emptyToNull),
    description: z
      .string()
      .trim()
      .refine((s) => countWords(s) <= 5000, 'Tối đa 5000 từ')
      .transform(emptyToNull),
    language: z.enum(['vi', 'en']),
    level: z.enum(SkillLevel).nullable(),
    // guid: chỉ kiểm dạng 8-4-4-4-12; tồn tại/cấp 2 do service kiểm.
    categoryId: z.guid().nullable(),
    // Thay cả bộ: tối đa 3, không trùng, có topic thì đúng 1 chủ đề chính.
    topics: z
      .array(z.object({ id: z.guid(), isPrimary: z.boolean() }).strict())
      .max(3, 'Tối đa 3 chủ đề')
      .refine((l) => new Set(l.map((t) => t.id)).size === l.length, 'Chủ đề bị trùng')
      .refine((l) => l.length === 0 || l.filter((t) => t.isPrimary).length === 1, 'Cần đúng 1 chủ đề chính'),
    // Khoá dạy những phần nào của các chủ đề đã chọn. Thay cả bộ; có thuộc chủ đề hay không do service kiểm.
    domainIds: z.array(z.guid()).max(30).refine((l) => new Set(l).size === l.length, 'Phần kiến thức bị trùng'),
    learningObjectives: stringList,
    requirements: stringList,
    targetAudience: stringList,
  })
  .partial()
  .strict();
export type UpdateCourseInput = z.output<typeof updateCourseSchema>;

// Key do POST /instructor/assets/uploads sinh: ảnh bìa, video giới thiệu.
export const mediaKeySchema = z.object({ key: z.string().max(200) }).strict();
export type MediaKeyInput = z.output<typeof mediaKeySchema>;

// PUT /instructor/courses/:id/price.
export const priceSchema = z
  .object({ priceAmount: z.number().int().refine(isPriceTier, 'Chọn một mức giá trong danh sách') })
  .strict();
export type PriceInput = z.output<typeof priceSchema>;
