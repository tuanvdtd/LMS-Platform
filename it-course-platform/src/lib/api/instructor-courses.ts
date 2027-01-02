import { api } from '@/lib/api/client';
import type { CourseDetail, CourseOption, CoursePage, CourseStatus, Ref, UpdateCoursePayload } from '@/types/instructor-course';

// API giảng viên. Chỉ gọi từ client component:
// cần cookie session (api có withCredentials, 401 → interceptor chuyển /login).
export const createCourse = (title: string) =>
  api.post<{ id: string }>('/instructor/courses', { title }).then((r) => r.data);

export const listMyCourses = (params: { status?: CourseStatus; q?: string; page?: number }) =>
  api.get<CoursePage>('/instructor/courses', { params }).then((r) => r.data);

export const listCourseOptions = () => api.get<CourseOption[]>('/instructor/courses/options').then((r) => r.data);

export const getCourse = (id: string) => api.get<CourseDetail>(`/instructor/courses/${id}`).then((r) => r.data);

export const updateCourse = (id: string, body: UpdateCoursePayload) =>
  api.patch<CourseDetail>(`/instructor/courses/${id}`, body).then((r) => r.data);

export const deleteCourse = (id: string) => api.delete(`/instructor/courses/${id}`).then(() => undefined);

export const setCoursePrice = (id: string, priceAmount: number) =>
  api.put<CourseDetail>(`/instructor/courses/${id}/price`, { priceAmount }).then((r) => r.data);

export const submitCourse = (id: string, note: string) =>
  api
    .post<CourseDetail>(`/instructor/courses/${id}/submit`, { copyrightConfirmed: true, note: note.trim() || undefined })
    .then((r) => r.data);

export const becomeInstructor = () => api.post('/me/become-instructor').then(() => undefined);

export const searchTopics = (q: string, signal?: AbortSignal) =>
  api.get<Ref[]>('/topics', { params: { q }, signal }).then((r) => r.data);

export const listTopicDomains = (topicId: string) =>
  api.get<{ id: string; name: string }[]>(`/topics/${topicId}/domains`).then((r) => r.data);
