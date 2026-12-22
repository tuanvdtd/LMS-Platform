import { z } from 'zod';
import { normalizeAccountName } from './bank.js';

const PERIOD = /^[0-9]{4}-(0[1-9]|1[0-2])$/;
const page = z.coerce.number().int().min(1).default(1);

export const payoutAccountSchema = z
  .object({
    bankBin: z.string().regex(/^[0-9]{6}$/, 'Chọn ngân hàng'),
    bankAccountNo: z.string().regex(/^[0-9]{6,19}$/, 'Số tài khoản gồm 6–19 chữ số'),
    bankAccountName: z
      .string()
      .transform(normalizeAccountName)
      .pipe(z.string().regex(/^[A-Z ]{2,50}$/, 'Tên chủ tài khoản chỉ gồm chữ cái, 2–50 ký tự')),
  })
  .strict();
export type PayoutAccountInput = z.output<typeof payoutAccountSchema>;

export const sharePctSchema = z.object({ sharePct: z.number().int().min(0).max(100) }).strict();
export type SharePctInput = z.output<typeof sharePctSchema>;

export const closePeriodSchema = z.object({ period: z.string().regex(PERIOD, 'Kỳ dạng YYYY-MM') }).strict();
export type ClosePeriodInput = z.output<typeof closePeriodSchema>;

// Số tiền và tài khoản admin đang nhìn thấy: khoản đổi sau khi admin quét mã thì không được ghi nhận nhầm.
export const markPaidSchema = z
  .object({
    bankTxnRef: z.string().trim().min(1, 'Nhập mã giao dịch').max(64),
    amount: z.number().int(),
    bankBin: z.string(),
    bankAccountNo: z.string(),
  })
  .strict();
export type MarkPaidInput = z.output<typeof markPaidSchema>;

export const reopenSchema = z.object({ reason: z.string().trim().min(5, 'Lý do tối thiểu 5 ký tự').max(300) }).strict();
export type ReopenInput = z.output<typeof reopenSchema>;

export const periodParam = z.string().regex(PERIOD, 'Kỳ dạng YYYY-MM');

export const pageQuery = z.object({ page }).strict();
export type PageQuery = z.output<typeof pageQuery>;

export const adminPayoutsQuery = z
  .object({
    page,
    status: z.enum(['pending', 'paid']).optional(),
    period: z.string().regex(PERIOD, 'Kỳ dạng YYYY-MM').optional(),
  })
  .strict();
export type AdminPayoutsQuery = z.output<typeof adminPayoutsQuery>;
