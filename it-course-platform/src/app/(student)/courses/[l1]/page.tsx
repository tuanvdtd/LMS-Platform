import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CatalogListing } from '@/app/(student)/_components/catalog-listing';
import { CatalogListingSkeleton } from '@/components/skeletons/catalog-listing-skeleton';
import { getCategoryTree } from '@/lib/api/categories';
import { parseCatalogParams } from '@/types/catalog';

export async function generateMetadata({ params }: PageProps<'/courses/[l1]'>): Promise<Metadata> {
  const [{ l1 }, tree] = await Promise.all([params, getCategoryTree()]);
  return { title: `${tree.find((c) => c.slug === l1)?.name ?? 'Danh mục'} | Aolumi` };
}

// Suspense ngoài: params/searchParams là runtime data, đọc bên trong boundary để điều hướng (đổi bộ lọc) không bị chặn.
export default function Page(props: PageProps<'/courses/[l1]'>) {
  return (
    <Suspense fallback={<CatalogListingSkeleton />}>
      <Body {...props} />
    </Suspense>
  );
}

async function Body({ params, searchParams }: PageProps<'/courses/[l1]'>) {
  const [{ l1 }, sp, tree] = await Promise.all([params, searchParams, getCategoryTree()]);
  const parent = tree.find((c) => c.slug === l1);
  if (!parent) notFound();
  return <CatalogListing params={{ ...parseCatalogParams(sp), q: undefined }} tree={tree} l1={parent} />;
}
