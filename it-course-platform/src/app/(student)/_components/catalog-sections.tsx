import Link from 'next/link';
import { ArrowRight, ChevronDown, Hash } from 'lucide-react';
import { CatalogCourseCard } from '@/components/shared/catalog-course-card';
import { ScrollRow } from '@/components/shared/scroll-row';
import { Skeleton } from '@/components/ui/skeleton';
import { CourseCardSkeleton } from '@/components/skeletons/course-card-skeleton';
import { listCourses } from '@/lib/api/catalog';
import { categoryHref, topicHref, topicShortName } from '@/lib/category-links';
import { cn } from '@/lib/utils';
import type { CategoryNode, TopicLink } from '@/types';
import type { CourseCard } from '@/types/catalog';
import { CatalogStarterTabs } from './catalog-starter-tabs';
import type { SubnavItem } from './catalog-subnav';
import { CategoryIcon, categoryTone } from './category-icon';

const focusRing = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

// Mục chưa có khoá không đưa vào điều hướng: bấm vào chỉ gặp trang trống.
export const withCourses = <T extends { courseCount: number }>(xs: T[]) => xs.filter((x) => x.courseCount > 0);
export const byCount = <T extends { courseCount: number }>(xs: T[]) =>
  withCourses(xs).sort((a, b) => b.courseCount - a.courseCount);

export type TileLink = { id: string; name: string; href: string; note?: string; categorySlug?: string };

export const categoryLinks = (tree: CategoryNode[]): TileLink[] =>
  withCourses(tree).map((c) => ({
    id: c.id,
    name: c.name,
    href: categoryHref(c.slug),
    note: byCount(c.children).map((s) => s.name).join(', '),
    categorySlug: c.slug,
  }));

export const topicLinks = (topics: TopicLink[]): TileLink[] =>
  byCount(topics).map((t) => ({ id: t.id, name: topicShortName(t.name), href: topicHref(t.slug) }));

export const subnavItems = (parent: CategoryNode, activeChild?: string): SubnavItem[] => [
  { label: parent.name, href: categoryHref(parent.slug), active: !activeChild },
  ...parent.children
    .filter((c) => c.courseCount > 0 || c.slug === activeChild)
    .map((c) => ({ label: c.name, href: categoryHref(parent.slug, c.slug), active: c.slug === activeChild })),
];

export function SectionHeading({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h2 className="text-xl font-bold tracking-tight text-balance text-foreground md:text-2xl">
        {title}
      </h2>
      {action}
    </div>
  );
}

const cards = (items: CourseCard[]) => items.map((c) => <CatalogCourseCard key={c.id} course={c} />);

// Hàng khoá để bắt đầu. Ẩn dưới md: trên điện thoại hàng này chiếm gần một màn và đẩy danh sách đầy đủ xuống sâu.
export async function CatalogStarter({ popular, category, topic }: { popular: CourseCard[]; category?: string; topic?: string }) {
  const scope = { page: 1, limit: 12, ...(category && { category }), ...(topic && { topic }) };
  const [newest, beginner] = await Promise.all([
    listCourses({ ...scope, sort: 'newest' }),
    listCourses({ ...scope, level: ['beginner'], sort: 'popular' }),
  ]);
  const tabs = [
    { value: 'popular', label: 'Phổ biến nhất', items: cards(popular) },
    { value: 'beginner', label: 'Cho người mới', items: cards(beginner?.items ?? []) },
    { value: 'newest', label: 'Mới nhất', items: cards(newest?.items ?? []) },
  ].filter((t) => t.items.length);

  return (
    <section className="hidden border-b bg-background pt-8 pb-10 md:block">
      <div className="mx-auto max-w-screen-xl px-4">
        <CatalogStarterTabs title="Khoá học để bạn bắt đầu" tabs={tabs} />
      </div>
    </section>
  );
}

export function CatalogStarterSkeleton() {
  return (
    <div className="mx-auto hidden max-w-screen-xl px-4 pt-8 pb-10 md:block" aria-hidden>
      <div className="flex items-center justify-between border-b pb-3">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-6 w-80" />
      </div>
      <div className="mt-5 grid grid-cols-3 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={cn(i === 3 && 'hidden lg:block')}>
            <CourseCardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
}

// Hàng khoá ở phạm vi rộng hơn, cho mục còn ít khoá.
export function MoreCourses({ title, href, items }: { title: string; href: string; items: CourseCard[] }) {
  return (
    <section className="border-t bg-secondary/60 py-8 md:py-10">
      <div className="mx-auto max-w-screen-xl px-4">
        <SectionHeading
          title={title}
          action={
            <Link href={href} className={cn('group inline-flex min-h-9 items-center gap-1.5 rounded-sm text-sm font-semibold text-primary', focusRing)}>
              Xem tất cả
              <Arrow />
            </Link>
          }
        />
        <ScrollRow label={title}>{cards(items)}</ScrollRow>
      </div>
    </section>
  );
}

function Arrow({ className }: { className?: string }) {
  return (
    <ArrowRight
      className={cn(
        'size-4 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none',
        className,
      )}
      aria-hidden
    />
  );
}

// Chọn số cột để hàng cuối không còn một ô lẻ.
const COLS: Record<number, string> = {
  1: 'lg:grid-cols-4', 2: 'lg:grid-cols-4', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 6: 'lg:grid-cols-3', 7: 'lg:grid-cols-4', 8: 'lg:grid-cols-4',
};
const SHOWN = 10;

// Lưới ô liên kết (danh mục / chủ đề) trên dải nền xám. Ô danh mục có icon, tông lĩnh vực và tên các danh mục con;
// ô chủ đề dùng dấu #, phần quá 10 ô nằm trong <details>.
export function LinkTiles({ title, links, tone }: { title: string; links: TileLink[]; tone?: string }) {
  if (!links.length) return null;
  const shown = links.slice(0, SHOWN);
  const rest = links.slice(SHOWN);
  const topics = !links[0].categorySlug;
  return (
    <section className={cn('border-b bg-secondary/60 md:py-10', topics ? 'py-6' : 'py-8')}>
      <div className="mx-auto max-w-screen-xl px-4">
        <SectionHeading title={title} />
        {topics && <TopicChips links={shown} className="sm:hidden" />}
        <ul className={cn('grid grid-cols-2 gap-3', topics && 'max-sm:hidden', COLS[shown.length] ?? 'lg:grid-cols-5')}>
          {shown.map((l) => (
            <li key={l.id}>{l.categorySlug ? <CategoryTile link={l} /> : <TopicTile link={l} tone={tone} />}</li>
          ))}
        </ul>
        {rest.length > 0 && (
          <details className="group/more mt-4">
            <summary
              className={cn(
                'inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-md text-sm font-semibold text-primary [&::-webkit-details-marker]:hidden',
                focusRing,
              )}
            >
              <span className="group-open/more:hidden">Xem thêm {rest.length} chủ đề</span>
              <span className="hidden group-open/more:inline">Thu gọn</span>
              <ChevronDown className="size-4 transition-transform duration-200 group-open/more:rotate-180 motion-reduce:transition-none" aria-hidden />
            </summary>
            <TopicChips links={rest} wrap className="mt-2" />
          </details>
        )}
      </div>
    </section>
  );
}

function CategoryTile({ link: l }: { link: TileLink }) {
  return (
    <Link href={l.href} className="group card-interactive flex h-full flex-col gap-3 p-4 sm:p-5">
      <span className="flex items-center justify-between">
        <span className={cn('grid size-11 place-items-center rounded-xl', categoryTone(l.categorySlug!))}>
          <CategoryIcon slug={l.categorySlug!} className="size-5.5" />
        </span>
        <Arrow className="max-sm:hidden" />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="font-bold text-pretty text-foreground">{l.name}</span>
        {l.note && <span className="line-clamp-2 text-sm text-pretty text-muted-foreground max-sm:hidden">{l.note}</span>}
      </span>
    </Link>
  );
}

function TopicTile({ link: l, tone }: { link: TileLink; tone?: string }) {
  return (
    <Link href={l.href} className="group card-interactive flex h-full min-h-16 items-center gap-3 p-3">
      <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg', tone ? categoryTone(tone) : 'bg-primary-soft text-primary')}>
        <Hash className="size-4" aria-hidden />
      </span>
      <span className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold wrap-anywhere text-foreground">{l.name}</span>
      <Arrow />
    </Link>
  );
}

// Dưới sm là một hàng trượt ngang, trừ khi wrap.
export function TopicChips({ links, wrap, className }: { links: TileLink[]; wrap?: boolean; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-2', !wrap && 'max-sm:-mx-4 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-4 max-sm:py-1 max-sm:[scrollbar-width:none]', className)}>
      {links.map((l) => (
        <li key={l.id} className="shrink-0">
          <Link
            href={l.href}
            className={cn(
              'inline-flex min-h-11 items-center rounded-full border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-secondary sm:min-h-9 sm:px-3.5',
              focusRing,
            )}
          >
            {l.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
