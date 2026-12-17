import Link from 'next/link';
import { ArrowRight, Hash } from 'lucide-react';
import { CatalogCourseCard } from '@/components/shared/catalog-course-card';
import { Skeleton } from '@/components/ui/skeleton';
import { CourseCardSkeleton } from '@/components/skeletons/course-card-skeleton';
import { listCourses } from '@/lib/api/catalog';
import { categoryHref, topicHref, topicShortName } from '@/lib/category-links';
import { cn } from '@/lib/utils';
import type { CategoryNode, TopicLink } from '@/types';
import { CatalogStarterTabs } from './catalog-starter-tabs';
import { CategoryIcon, categoryTone } from './category-icon';

const focusRing = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

// Args dùng chung cho khối "bắt đầu" và số liệu hero → cùng cache key, chỉ 1 request.
export const starterArgs = (scope: { category?: string; topic?: string } = {}) => ({
  page: 1,
  limit: 12,
  ...(scope.category && { category: scope.category }),
  ...(scope.topic && { topic: scope.topic }),
  sort: 'popular' as const,
});

// Thanh danh mục con: nền xám riêng để tách khỏi header site (trắng, có shadow) và hero bên dưới.
export function CatalogSubnav({ parent, activeChild }: { parent: CategoryNode; activeChild?: string }) {
  const items = [
    { label: parent.name, href: categoryHref(parent.slug), active: !activeChild, root: true },
    ...parent.children.map((c) => ({
      label: c.name,
      href: categoryHref(parent.slug, c.slug),
      active: c.slug === activeChild,
      root: false,
    })),
  ];
  return (
    <nav aria-label={`Danh mục ${parent.name}`} className="border-b bg-secondary/70">
      <ul className="mx-auto flex max-w-screen-xl items-center gap-1 overflow-x-auto px-4 [scrollbar-width:none]">
        {items.map((it) => (
          <li key={it.href} className={cn('shrink-0', it.root && 'mr-2 border-r pr-3')}>
            <Link
              href={it.href}
              aria-current={it.active ? 'page' : undefined}
              className={cn(
                'relative flex min-h-12 items-center px-3 text-sm whitespace-nowrap transition-colors',
                'after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors',
                it.root ? 'font-bold text-foreground' : 'font-medium text-secondary-foreground hover:text-foreground',
                it.active && 'text-primary after:bg-primary',
                focusRing,
              )}
            >
              {it.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// Tiêu đề section: tiêu đề lớn + mô tả, tuỳ chọn hành động bên phải.
export function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold tracking-tight text-balance text-foreground md:text-2xl">{title}</h2>
        {description && <p className="max-w-2xl text-pretty text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

// "Khoá học để bạn bắt đầu": 2 tab Phổ biến nhất / Mới nhất, dữ liệu thật từ API catalog.
// Ẩn dưới md: trên điện thoại hàng cuộn ngang chiếm gần một màn và đẩy danh sách đầy đủ + bộ lọc xuống sâu.
export async function CatalogStarter({ category, topic }: { category?: string; topic?: string }) {
  const args = starterArgs({ category, topic });
  const [popular, newest] = await Promise.all([listCourses(args), listCourses({ ...args, sort: 'newest' })]);
  if (!popular?.items.length) return null;
  const toCards = (items: typeof popular.items) => items.map((c) => <CatalogCourseCard key={c.id} course={c} />);

  return (
    <section className="hidden border-b bg-background py-8 md:block md:py-10">
      <div className="mx-auto max-w-screen-xl px-4">
        <SectionHeading
          title="Khoá học để bạn bắt đầu"
          description="Khám phá các khoá học do giảng viên giàu kinh nghiệm thực tế giảng dạy."
        />
        <CatalogStarterTabs
          tabs={[
            { value: 'popular', label: 'Phổ biến nhất', items: toCards(popular.items) },
            ...(newest?.items.length ? [{ value: 'newest', label: 'Mới nhất', items: toCards(newest.items) }] : []),
          ]}
        />
      </div>
    </section>
  );
}

export function CatalogStarterSkeleton() {
  return (
    <div className="mx-auto hidden max-w-screen-xl px-4 py-8 md:block md:py-10" aria-hidden>
      <Skeleton className="h-7 w-72 max-w-full md:h-8" />
      <Skeleton className="mt-1 h-5 w-96 max-w-full" />
      <div className="mt-6 flex gap-4 border-b pb-3">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-6 w-20" />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={cn(i === 3 && 'hidden lg:block')}>
            <CourseCardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
}

// Lưới ô liên kết (chủ đề / danh mục) trên dải nền xám — chỉ dữ liệu thật từ category tree, tối đa 10 ô.
// Ô danh mục mang icon + tông của lĩnh vực như thẻ danh mục ở trang chủ; ô chủ đề dùng dấu #.
export function LinkTiles({
  title,
  description,
  links,
}: {
  title: string;
  description?: string;
  links: { id: string; name: string; href: string; meta?: string; categorySlug?: string }[];
}) {
  if (!links.length) return null;
  return (
    <section className="border-b bg-secondary/60 py-8 md:py-10">
      <div className="mx-auto max-w-screen-xl px-4">
        <SectionHeading title={title} description={description} />
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {links.slice(0, 10).map((l) => (
            <li key={l.id}>
              <Link
                href={l.href}
                className="group card-interactive flex h-full min-h-14 items-center gap-3 p-3 sm:min-h-16"
              >
                <span
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-lg',
                    l.categorySlug ? categoryTone(l.categorySlug) : 'bg-secondary text-secondary-foreground',
                  )}
                >
                  {l.categorySlug ? <CategoryIcon slug={l.categorySlug} className="size-4.5" /> : <Hash className="size-4" aria-hidden />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="line-clamp-2 text-sm font-semibold text-foreground">{l.name}</span>
                  {l.meta && <span className="text-xs text-muted-foreground">{l.meta}</span>}
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export const topicLinks = (topics: TopicLink[]) => topics.map((t) => ({ id: t.id, name: topicShortName(t.name), href: topicHref(t.slug) }));
