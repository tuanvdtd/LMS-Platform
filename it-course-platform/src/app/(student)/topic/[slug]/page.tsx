import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CatalogListing } from '@/app/(student)/_components/catalog-listing';
import { CatalogListingSkeleton } from '@/components/skeletons/catalog-listing-skeleton';
import { listCourses } from '@/lib/api/catalog';
import { getCategoryTree } from '@/lib/api/categories';
import { topicShortName } from '@/lib/category-links';
import { parseCatalogParams } from '@/types/catalog';
import { TopicSkill } from './_components/topic-skill';

// Cùng args với lượt hỏi "cả phạm vi" trong CatalogListing → trùng cache key, chỉ 1 request.
const topicHead = (slug: string) => listCourses({ page: 1, limit: 12, topic: slug, sort: 'popular', facets: true });

export async function generateMetadata({ params }: PageProps<'/topic/[slug]'>): Promise<Metadata> {
  const head = await topicHead((await params).slug);
  return { title: `${head?.topic ? topicShortName(head.topic.name) : 'Chủ đề'} | Aolumi` };
}

// Suspense ngoài: params/searchParams là runtime data, đọc bên trong boundary để điều hướng (đổi bộ lọc) không bị chặn.
export default function Page(props: PageProps<'/topic/[slug]'>) {
  return (
    <Suspense fallback={<CatalogListingSkeleton />}>
      <Body {...props} />
    </Suspense>
  );
}

async function Body({ params, searchParams }: PageProps<'/topic/[slug]'>) {
  const [{ slug }, sp, tree] = await Promise.all([params, searchParams, getCategoryTree()]);
  // Tên topic lấy từ response.topic; null = slug không tồn tại.
  const head = await topicHead(slug);
  if (head && !head.topic) notFound();
  return (
    <CatalogListing
      params={{ ...parseCatalogParams(sp), q: undefined }}
      tree={tree}
      topic={{ slug, name: head?.topic ? topicShortName(head.topic.name) : slug }}
      aside={<TopicSkill slug={slug} />}
    />
  );
}
