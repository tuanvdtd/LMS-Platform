import type { MetadataRoute } from 'next';
import { listCourses } from '@/lib/api/catalog';
import { getCategoryTree } from '@/lib/api/categories';
import { listPosts } from '@/lib/api/posts';
import { categoryHref } from '@/lib/category-links';
import { SITE_URL } from '@/lib/site-url';

// Lúc build API có thể đang tắt (trả null) → coi như hết trang, lần dựng lại sau sẽ đủ.
async function allPages<T>(load: (page: number) => Promise<{ items: T[]; total: number } | null>): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page++) {
    const res = await load(page);
    if (!res?.items.length) return items;
    items.push(...res.items);
    if (items.length >= res.total) return items;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, courses, posts] = await Promise.all([
    getCategoryTree(),
    allPages((page) => listCourses({ page, limit: 50 })),
    allPages((page) => listPosts({ page, limit: 30 })),
  ]);
  const paths = [
    '',
    '/courses',
    '/blog',
    '/teach',
    ...categories.flatMap((c) => [categoryHref(c.slug), ...c.children.map((s) => categoryHref(c.slug, s.slug))]),
    ...courses.map((c) => `/course/${c.slug}`),
    ...posts.map((p) => `/blog/${p.slug}`),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
