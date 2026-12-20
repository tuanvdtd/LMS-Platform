import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogListing } from '@/app/(student)/_components/catalog-listing';
import { CatalogListingSkeleton } from '@/components/skeletons/catalog-listing-skeleton';
import { getCategoryTree } from '@/lib/api/categories';
import { parseCatalogParams } from '@/types/catalog';

export async function generateMetadata({ searchParams }: PageProps<'/courses'>): Promise<Metadata> {
  const { q } = parseCatalogParams(await searchParams);
  return { title: `${q ? `Tìm “${q}”` : 'Khám phá khoá học'} | Aolumi` };
}

// Suspense ngoài: searchParams là runtime data, đọc bên trong boundary để điều hướng (đổi bộ lọc) không bị chặn.
export default function Page(props: PageProps<'/courses'>) {
  return (
    <Suspense fallback={<CatalogListingSkeleton />}>
      <Body {...props} />
    </Suspense>
  );
}

async function Body({ searchParams }: PageProps<'/courses'>) {
  const [sp, tree] = await Promise.all([searchParams, getCategoryTree()]);
  return <CatalogListing params={parseCatalogParams(sp)} tree={tree} />;
}
