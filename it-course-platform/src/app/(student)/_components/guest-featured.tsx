import { listCourses } from '@/lib/api/catalog';
import type { CategoryNode } from '@/types';
import { CourseStrip } from './course-strip';

export async function GuestFeatured({ categories }: { categories: CategoryNode[] }) {
  const data = await listCourses({ sort: 'popular', page: 1, limit: 8 });
  return <CourseStrip initial={data} categories={categories.map(({ slug, name }) => ({ slug, name }))} />;
}
