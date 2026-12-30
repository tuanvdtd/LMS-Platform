import type { Metadata } from 'next';
import { listCourses } from '@/lib/api/catalog';
import { PersonalHome } from './_components/personal-home';

export const metadata: Metadata = { title: 'Trang chủ | Aolumi' };

// Trang chủ người đã đăng nhập. proxy.ts rewrite '/' → '/home' khi có cookie session, nên trang '/' của khách
// không phải đọc cookie và render tĩnh được. Phần cá nhân hoá tải ở client (cần cookie phiên).
export default async function MemberHomePage() {
  // Lấy dư: client bỏ khoá đã ghi danh và khoá đã nằm ở phần gợi ý (tới 32 khoá) rồi mới cắt còn một hàng.
  const popular = await listCourses({ sort: 'popular', page: 1, limit: 50 });
  // Cùng số học viên thì khoá có phí trước.
  const courses = (popular?.items ?? []).toSorted(
    (a, b) => b.enrollmentCount - a.enrollmentCount || Number(b.priceAmount > 0) - Number(a.priceAmount > 0),
  );
  return (
    <div className="mx-auto flex max-w-screen-xl flex-col gap-12 px-4 py-8">
      <PersonalHome popular={courses} />
    </div>
  );
}
