import SiteHeader from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AddedToCartHost } from "@/components/shared/added-to-cart-host";
import { getCategoryTree } from "@/lib/api/categories";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  // API sập thì footer thiếu cột danh mục, trang vẫn hiện. fetch cache 60s, dùng chung với header.
  const categories = await getCategoryTree().catch(() => []);
  // main cao ít nhất một màn dưới header: trang ngắn (404, giỏ trống…) không để lộ footer ở màn đầu.
  // Cộng lại 1px viền header: ở màn scale 125% viền chỉ còn 0,8px, footer lộ một vạch ở mép dưới.
  return (
    <>
      <SiteHeader />
      <main className="min-h-[calc(100dvh-var(--header-h)+1px)]">{children}</main>
      <SiteFooter categories={categories} />
      <AddedToCartHost />
    </>
  );
}
