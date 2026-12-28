import { api } from '@/lib/api/client';
import type { CourseDetail, CourseList } from '@/types/catalog';
import type { Ref } from '@/types/instructor-course';

// Tách khỏi lib/api/catalog.ts: file đó chỉ chạy ở server (fetch next.revalidate, Sentry server).
// Gọi từ client khi bấm "Xem thử" — URL ký sống 1 giờ, không cache.
export async function getPreviewUrl(slug: string, itemId: string) {
  const { data } = await api.get<{ url: string }>(`/courses/${encodeURIComponent(slug)}/preview/${itemId}`);
  return data.url;
}

const details = new Map<string, Promise<CourseDetail>>();

// Khung xem nhanh và hộp thoại sau khi thêm giỏ cần thêm dữ liệu ngoài thẻ khoá; mỗi khoá chỉ hỏi một lần.
export function getCourseDetail(slug: string): Promise<CourseDetail> {
  const cached = details.get(slug);
  if (cached) return cached;
  const p = api.get<CourseDetail>(`/courses/${encodeURIComponent(slug)}`).then((r) => r.data);
  details.set(slug, p);
  p.catch(() => details.delete(slug));
  return p;
}

// Dải khoá học trên trang chủ khách đổi bộ lọc ở client.
export async function listPopularCourses(filter: { category?: string; price?: 'free' } = {}) {
  const { data } = await api.get<CourseList>('/courses', { params: { ...filter, sort: 'popular', limit: 8, page: 1 } });
  return data;
}

// Gợi ý dưới ô tìm trên header. signal để huỷ request cũ khi gõ tiếp.
export async function searchCourses(q: string, signal: AbortSignal) {
  const { data } = await api.get<CourseList>('/courses', { params: { q, limit: 6, page: 1 }, signal });
  return data;
}

// Chủ đề gợi ý dưới ô tìm: chỉ chủ đề đang có khoá, để bấm vào không gặp trang rỗng.
export async function suggestTopics(q: string, signal: AbortSignal) {
  const { data } = await api.get<Ref[]>('/topics', { params: { q, limit: 3, withCourses: true }, signal });
  return data;
}

// Lượt xem trang khoá cho phễu chuyển đổi của giảng viên (public; gửi kèm cookie phiên nếu có).
export const trackCourseView = (courseId: string, visitorId: string) =>
  api.post(`/courses/${courseId}/view`, { visitorId }).then(() => undefined);
