import { api } from '@/lib/api/client';
import type { AdminOverview, AdminUserDetail, AdminUserRow, LockDuration, OverviewRange, UsersFilter } from '@/types/admin';
import type { AdminPayoutDetail, AdminPayoutRow, ClosedPeriod, ClosePeriodResult, Paged, PayoutPeriod, PayoutStatus, PeriodPayout, PeriodPreview } from '@/types/revenue';
import type { ReportTarget } from '@/types/report';

// API admin. Chỉ gọi từ client component.
export const getRevenueShare = () =>
  api.get<{ sharePct: number; updatedAt: string }>('/admin/settings/revenue-share').then((r) => r.data);

export const setRevenueShare = (sharePct: number) =>
  api.put<{ sharePct: number; updatedAt: string }>('/admin/settings/revenue-share', { sharePct }).then((r) => r.data);

export const closePeriod = (period: string) =>
  api.post<ClosePeriodResult>('/admin/payouts/close-period', { period }).then((r) => r.data);

export const listPayouts = (params: { page?: number; status?: PayoutStatus; period?: string }) =>
  api.get<Paged<AdminPayoutRow>>('/admin/payouts', { params }).then((r) => r.data);

export const getPayout = (id: string) => api.get<AdminPayoutDetail>(`/admin/payouts/${id}`).then((r) => r.data);

export const listPayoutPeriods = () => api.get<{ items: PayoutPeriod[] }>('/admin/payouts/periods').then((r) => r.data.items);

export const getClosedPeriod = (period: string) => api.get<ClosedPeriod>(`/admin/payouts/periods/${period}`).then((r) => r.data);

export const getPeriodPreview = (period: string) =>
  api.get<PeriodPreview>(`/admin/payouts/periods/${period}/preview`).then((r) => r.data);

// Gửi kèm số tiền và tài khoản đang hiện: BE từ chối nếu khoản đã đổi kể từ lúc tải.
export const markPayoutPaid = ({ id, amount, bankBin, bankAccountNo }: PeriodPayout, bankTxnRef: string) =>
  api.post<AdminPayoutDetail>(`/admin/payouts/${id}/mark-paid`, { bankTxnRef, amount, bankBin, bankAccountNo }).then((r) => r.data);

export const reopenPayout = (id: string, reason: string) =>
  api.post<AdminPayoutDetail>(`/admin/payouts/${id}/reopen`, { reason }).then((r) => r.data);

// Tài khoản moderator do admin quản lý; categories là danh mục cấp 1 được gán.
export type Moderator = {
  id: string;
  name: string;
  email: string; // tên đăng nhập, không phải hộp thư
  contactEmail: string;
  createdAt: string;
  status: 'active' | 'locked';
  categories: { id: string; name: string }[];
  reviewedCount: number;
};

export const listModerators = () => api.get<{ items: Moderator[] }>('/admin/moderators').then((r) => r.data.items);

export const createModerator = (body: { name: string; username: string; contactEmail: string; categoryIds: string[] }) =>
  api.post<Moderator>('/admin/moderators', body).then((r) => r.data);

export const setModeratorCategories = (id: string, categoryIds: string[]) =>
  api.put<Moderator>(`/admin/moderators/${id}/categories`, { categoryIds }).then((r) => r.data);

export const setModeratorContactEmail = (id: string, contactEmail: string) =>
  api.put<Moderator>(`/admin/moderators/${id}/contact-email`, { contactEmail }).then((r) => r.data);

export const lockModerator = (id: string) => api.post<Moderator>(`/admin/moderators/${id}/lock`).then((r) => r.data);

export const unlockModerator = (id: string) => api.post<Moderator>(`/admin/moderators/${id}/unlock`).then((r) => r.data);

export const resendModeratorInvite = (id: string) =>
  api.post(`/admin/moderators/${id}/resend-invite`).then(() => undefined);

export const getOverview = (range: OverviewRange) =>
  api.get<AdminOverview>('/admin/overview', { params: { range } }).then((r) => r.data);

export const listUsers = (f: UsersFilter) =>
  api
    .get<Paged<AdminUserRow>>('/admin/users', { params: { q: f.q || undefined, role: f.role, status: f.status, page: f.page } })
    .then((r) => r.data);

export const getUser = (id: string) => api.get<AdminUserDetail>(`/admin/users/${id}`).then((r) => r.data);

export const lockUser = (id: string, body: { reason: string; duration: LockDuration; evidence?: { targetType: ReportTarget; targetId: string }[] }) =>
  api.post<AdminUserDetail>(`/admin/users/${id}/lock`, body).then((r) => r.data);

export const unlockUser = (id: string) => api.post<AdminUserDetail>(`/admin/users/${id}/unlock`).then((r) => r.data);

export const revokeUserSessions = (id: string) =>
  api.post<AdminUserDetail>(`/admin/users/${id}/revoke-sessions`).then((r) => r.data);
