import { api } from '@/lib/api/client';
import type { Paged } from '@/types/revenue';
import type { ReportReason, ReportsPage, Removal, ReportTarget, ReportTargetDetail } from '@/types/report';

export const createReport = (body: { targetType: ReportTarget; targetId: string; reason: ReportReason; detail?: string }) =>
  api.post<{ id: string }>('/reports', body).then((r) => r.data);

export const listReports = (p: { tab: 'open' | 'removed'; type: ReportTarget; page: number }) =>
  api.get<ReportsPage>('/admin/reports', { params: p }).then((r) => r.data);
export const getReportTarget = (type: ReportTarget, id: string) =>
  api.get<ReportTargetDetail>(`/admin/reports/${type}/${id}`).then((r) => r.data);
export const dismissReports = (type: ReportTarget, id: string) =>
  api.post<{ dismissed: number }>(`/admin/reports/${type}/${id}/dismiss`).then((r) => r.data);
export const adminRemoveCourse = (id: string, reason: string) =>
  api.post<{ id: string; status: 'unpublished' }>(`/admin/courses/${id}/remove`, { reason }).then((r) => r.data);
export const adminRestoreCourse = (id: string) =>
  api.post<{ id: string; status: 'published' }>(`/admin/courses/${id}/restore`).then((r) => r.data);
export const getUserRemovals = (userId: string, page: number) =>
  api.get<Paged<Removal>>(`/admin/users/${userId}/removals`, { params: { page } }).then((r) => r.data);
