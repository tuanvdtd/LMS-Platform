import { api } from '@/lib/api/client';
import type { AdminApprovalDetail, AdminApprovalRow } from '@/types/course-approval';
import type { ExerciseDetail } from '@/types/exercise';
import type { ApprovalStatus } from '@/types/instructor-course';
import type { Paged } from '@/types/revenue';

// API admin duyệt khoá. Chỉ gọi từ client component.
const base = '/admin/course-approvals';

export const listApprovals = (params: { status: ApprovalStatus; page: number }) =>
  api.get<Paged<AdminApprovalRow>>(base, { params }).then((r) => r.data);

export const getApproval = (id: string) => api.get<AdminApprovalDetail>(`${base}/${id}`).then((r) => r.data);

export const getApprovalExercise = (id: string, itemId: string) =>
  api.get<ExerciseDetail>(`${base}/${id}/exercises/${itemId}`).then((r) => r.data);

export const getApprovalAssetUrl = (id: string, assetId: string) =>
  api.get<{ url: string }>(`${base}/${id}/assets/${assetId}/url`).then((r) => r.data);

export const claimApproval = (id: string) => api.post<AdminApprovalDetail>(`${base}/${id}/claim`).then((r) => r.data);

export const unclaimApproval = (id: string) => api.delete(`${base}/${id}/claim`).then(() => undefined);

export const approveCourse = (id: string) => api.post<AdminApprovalDetail>(`${base}/${id}/approve`).then((r) => r.data);

export const rejectCourse = (id: string, reason: string) =>
  api.post<AdminApprovalDetail>(`${base}/${id}/reject`, { reason }).then((r) => r.data);
