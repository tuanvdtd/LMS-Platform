import { z } from 'zod';

const noNul = (s: string) => !s.includes('\u0000');
const BAD_CHAR = 'Nội dung chứa ký tự không hợp lệ';

export const REFUND_REASONS = ['charged_not_enrolled', 'duplicate_charge', 'not_as_described'] as const;
export const REFUND_REASON_LABEL: Record<(typeof REFUND_REASONS)[number], string> = {
  charged_not_enrolled: 'Đã thanh toán nhưng không thể vào học',
  duplicate_charge: 'Bị trừ tiền trùng',
  not_as_described: 'Khoá học sai lệch nghiêm trọng so với mô tả',
};

export const refundRequestSchema = z
  .object({
    reason: z.enum(REFUND_REASONS, 'Hãy chọn lý do'),
    note: z
      .string()
      .trim()
      .max(1000, 'Mô tả tối đa 1000 ký tự')
      .refine(noNul, BAD_CHAR)
      .optional()
      .transform((s) => s || undefined),
  })
  .strict();
export type RefundRequestInput = z.output<typeof refundRequestSchema>;

export const refundReasonSchema = z
  .object({ reason: z.string().trim().min(1, 'Hãy nhập lý do').max(500, 'Lý do tối đa 500 ký tự').refine(noNul, BAD_CHAR) })
  .strict();
export type RefundReasonInput = z.output<typeof refundReasonSchema>;

const page = z.coerce.number().int().min(1).max(1000).default(1);

export const adminOrdersQuery = z.object({
  q: z.string().trim().max(200).optional().transform((s) => s || undefined),
  status: z.enum(['paid', 'partially_refunded', 'refunded', 'pending', 'failed']).optional(),
  page,
});
export type AdminOrdersQuery = z.output<typeof adminOrdersQuery>;

export const refundRequestsQuery = z.object({
  status: z.enum(['pending', 'approved', 'rejected']).default('pending'),
  page,
});
export type RefundRequestsQuery = z.output<typeof refundRequestsQuery>;
