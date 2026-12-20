// back-end/src/catalog/catalog.schemas.ts
import { SkillLevel } from '@prisma/client';
import { z } from 'zod';

// GET /api/courses. Không .strict(): link ngoài có thể kèm utm_*.
export const listCoursesQuery = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().max(100).optional(),
  topic: z.string().max(100).optional(),
  level: z
    .string()
    .max(100)
    .transform((s) => s.split(','))
    .pipe(z.array(z.enum(SkillLevel)))
    .optional(),
  price: z.enum(['free', 'paid']).optional(),
  lang: z.enum(['vi', 'en']).optional(),
  // Bỏ trống: có q thì xếp theo độ liên quan, không có q thì mới nhất.
  sort: z.enum(['relevance', 'newest', 'popular', 'price_asc', 'price_desc']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  // Kèm số khoá theo từng lựa chọn của cột bộ lọc.
  facets: z.stringbool().optional(),
});
export type ListCoursesQuery = z.output<typeof listCoursesQuery>;
