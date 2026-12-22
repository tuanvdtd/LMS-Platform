// Khớp response API module revenue.
export type PayoutStatus = 'pending' | 'paid';

export const PAYOUT_STATUS_LABEL: Record<PayoutStatus, string> = { pending: 'Chờ trả', paid: 'Đã trả' };

export type BankAccount = { bankBin: string; bankAccountNo: string; bankAccountName: string };
export type PayoutAccountState = { verified: boolean; account: BankAccount | null; identityName: string | null };

export type RevenueTerms = { sharePct: number; payoutMinVnd: number };

// unsettled đã trừ deductions (khoản bị hoàn sau khi đã vào kỳ, chờ trừ ở lần chốt tới), có thể âm.
export type EarningsSummary = { sharePct: number; unsettled: number; deductions: number; pending: number; paid: number };

export type Paged<T> = { items: T[]; total: number; page: number; pageSize: number };

export type MyPayout = {
  id: string;
  period: string;
  amount: number;
  status: PayoutStatus;
  paidAt: string | null;
  bankTxnRef: string | null;
};

export type AdminPayoutRow = {
  id: string;
  period: string;
  amount: number;
  status: PayoutStatus;
  paidAt: string | null;
  instructor: { id: string; name: string; email: string };
};

export type AdminPayoutDetail = AdminPayoutRow &
  BankAccount & {
    bankTxnRef: string | null;
    createdAt: string;
    code: string;
    qrUrl: string | null;
    items: { id: string; orderId: string; unitPriceAmount: number; instructorEarnAmount: number; paidAt: string; course: { id: string; title: string } }[];
    clawbacks: { id: string; orderId: string; instructorEarnAmount: number; refundedAt: string; course: { id: string; title: string } }[];
  };

type Instructor = { id: string; name: string; email: string };

export type PayoutPeriod = {
  period: string;
  closableAt: string;
  closable: boolean;
  closedAt: string | null; // null = chưa chốt
  closedByName: string | null;
  pendingCount: number;
  pendingAmount: number;
  paidCount: number;
  paidAmount: number;
};

export type PlanOutcome = 'create' | 'update' | 'below_min' | 'no_bank' | 'already_paid';
export type PlanLine = {
  instructor: Instructor;
  earned: number;
  clawback: number;
  held: number; // đang chờ xử lý hoàn tiền, chưa tính vào net
  net: number;
  outcome: PlanOutcome;
};
export type PeriodPreview = { period: string; minAmount: number; lines: PlanLine[] };

export type PeriodPayout = BankAccount & {
  id: string;
  period: string;
  amount: number;
  status: PayoutStatus;
  bankChangedAt: string | null;
  bankTxnRef: string | null;
  paidAt: string | null;
  paidByName: string | null;
  identityName: string | null;
  nameMatches: boolean | null; // null = chưa có tên đã xác minh để so
  code: string;
  qrUrl: string | null;
  instructor: Instructor;
};
export type PeriodLogEntry = {
  id: string;
  kind: 'close' | 'paid' | 'reopen';
  at: string;
  actorName: string | null;
  instructorName: string | null;
  amount: number | null;
  bankTxnRef: string | null;
  reason: string | null;
};
export type ClosedPeriod = {
  period: string;
  closedAt: string;
  closedByName: string | null;
  payouts: PeriodPayout[];
  log: PeriodLogEntry[];
};

export type ClosePeriodResult = {
  created: number;
  updated: number;
  skippedBelowMin: number;
  skippedNoBank: number;
  skippedPaid: number;
};

// Bản ghi trong https://api.vietqr.io/v2/banks (chỉ các trường dùng tới).
export type VietQrBank = { bin: string; shortName: string; name: string; logo: string };

// Khớp PAYOUT_MIN_VND của BE: dưới ngưỡng thì cộng dồn sang kỳ sau.
export const PAYOUT_MIN_VND = 200_000;
export const formatVnd = (n: number) => `${n.toLocaleString('vi-VN')}₫`;
export const formatPeriod = (p: string) => `Tháng ${Number(p.slice(5))}/${p.slice(0, 4)}`;
