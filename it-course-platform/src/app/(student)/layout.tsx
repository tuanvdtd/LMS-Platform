import SiteHeader from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { getCategoryTree } from "@/lib/api/categories";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  // API sập thì footer thiếu cột danh mục, trang vẫn hiện. fetch cache 60s, dùng chung với header.
  const categories = await getCategoryTree().catch(() => []);
  // main cao ít nhất một màn dưới header: trang ngắn (404, giỏ trống…) không để lộ footer ở màn đầu.
  // Không trừ 1px viền header như min-h-page: ở màn scale 125% viền chỉ còn 0,8px, footer lộ một vạch ở mép dưới.
  return (
    <>
      <SiteHeader />
      <main className="min-h-[calc(100dvh-4rem)]">{children}</main>
      <SiteFooter categories={categories} />
    </>
  );
}
