import { z } from 'zod';

// Id có tồn tại / là cấp 2 hay không kiểm ở service (400 INVALID_CATEGORY).
const categoryIds = z
  .array(z.guid())
  .max(100, 'Tối đa 100 danh mục')
  .refine((ids) => new Set(ids).size === ids.length, 'Danh mục bị trùng');

// Không phải tên miền có thật nên không trùng hộp thư của ai.
export const STAFF_EMAIL_DOMAIN = 'staff.aolumi';

const contactEmail = z.string().trim().toLowerCase().pipe(z.email('Email không hợp lệ'));

export const createModeratorSchema = z
  .object({
    name: z.string().trim().min(1, 'Nhập tên').max(100, 'Tối đa 100 ký tự'),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, 'Tối thiểu 3 ký tự')
      .max(30, 'Tối đa 30 ký tự')
      .regex(/^[a-z0-9]+([.-][a-z0-9]+)*$/, 'Chỉ dùng chữ không dấu, số, dấu chấm và gạch ngang'),
    contactEmail,
    categoryIds,
  })
  .strict();
export type CreateModeratorInput = z.output<typeof createModeratorSchema>;

export const contactEmailSchema = z.object({ contactEmail }).strict();
export type ContactEmailInput = z.output<typeof contactEmailSchema>;

export const moderatorCategoriesSchema = z.object({ categoryIds }).strict();
export type ModeratorCategoriesInput = z.output<typeof moderatorCategoriesSchema>;
