import { Suspense } from 'react';
import Link from 'next/link';
import { BookOpen, ChevronRight } from 'lucide-react';
import { CourseListRow } from '@/components/shared/catalog-course-card';
import { EmptyArt } from '@/components/shared/empty-art';
import { LinkPagination } from '@/components/shared/link-pagination';
import { EmptyState } from '@/components/shared/product-ui';
import { CatalogResultsSkeleton } from '@/components/skeletons/catalog-listing-skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { listCourses, matchTopics } from '@/lib/api/catalog';
import { categoryHref, homesOfTopic, topicHref, uniqueTopics } from '@/lib/category-links';
import { cn } from '@/lib/utils';
import type { CategoryNode, SubcategoryNode } from '@/types';
import {
  catalogHref,
  countFilters,
  RESULTS_ID,
  type CatalogParams,
  type CourseCard,
  type CourseList,
} from '@/types/catalog';
import {
  CatalogFilterProvider,
  ClearFiltersButton,
  FilterSheet,
  FilterSidebar,
  PendingResults,
} from './catalog-filters';
import {
  CatalogStarter,
  CatalogStarterSkeleton,
  categoryLinks,
  LinkTiles,
  MoreCourses,
  SectionHeading,
  subnavItems,
  TopicChips,
  topicLinks,
} from './catalog-sections';
import { CatalogSortMenu } from './catalog-sort-menu';
import { CatalogSubnav } from './catalog-subnav';
import { categoryTone } from './category-icon';
import { LevelSteps } from './level-steps';

const LIMIT = 20;
const FEW = 4;

const focusRing = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
const crumbLink = cn('rounded-sm transition-colors hover:text-foreground', focusRing);

type Scope = { base: string; params: CatalogParams; category?: string; topic?: string };

// Khung chung cho /courses (gồm tìm kiếm ?q=), /courses/[l1](/[l2]) và /topic/[slug].
// Bố cục: [nav danh mục con] → hero → [khoá để bắt đầu, ô danh mục / chủ đề] → danh sách → [khoá ở phạm vi rộng hơn].
// Khu kết quả nằm trong Suspense key theo trang: sang trang khác thì hiện skeleton; đổi lọc hoặc sắp xếp thì giữ danh sách cũ
// và làm mờ (PendingResults).
export async function CatalogListing({ params, tree, l1, l2, topic, aside }: {
  params: CatalogParams;
  tree: CategoryNode[];
  l1?: CategoryNode;
  l2?: SubcategoryNode;
  topic?: { slug: string; name: string };
  aside?: React.ReactNode;
}) {
  const { q } = params;
  const category = l2?.slug ?? l1?.slug;
  const scope = { ...(category && { category }), ...(topic && { topic: topic.slug }) };
  const base = topic ? topicHref(topic.slug) : l1 ? categoryHref(l1.slug, l2?.slug) : '/courses';

  const [head, matched] = await Promise.all([
    // Phạm vi đang xem khi chưa lọc: tổng số, số khoá theo trình độ và các khoá phổ biến nhất.
    listCourses({ page: 1, limit: 12, ...scope, ...(q ? { q } : { sort: 'popular' }), facets: true }),
    q ? matchTopics(q) : [],
  ]);
  const total = head?.total ?? 0;
  const name = topic?.name ?? l2?.name ?? l1?.name;

  // Danh mục chứa chủ đề đang xem, hoặc chủ đề khớp nhất với từ khoá.
  const home = topic ? homesOfTopic(tree, topic.slug)[0] : matched[0] && homesOfTopic(tree, matched[0].slug)[0];
  const at = { l1: l1 ?? home?.l1, l2: l2 ?? home?.l2 };
  const allTopics = uniqueTopics(tree.flatMap((c) => c.children));

  const tiles = topic
    ? topicLinks((at.l2?.topics ?? []).filter((t) => t.slug !== topic.slug))
    : l2
      ? topicLinks(l2.topics)
      : l1
        ? topicLinks(uniqueTopics(l1.children))
        : categoryLinks(tree);

  const matchedIds = new Set(matched.map((t) => t.id));
  const searchTopics = q
    ? [
        ...topicLinks(allTopics.filter((t) => matchedIds.has(t.id))),
        ...topicLinks((matched.length ? (at.l2?.topics ?? []) : allTopics).filter((t) => !matchedIds.has(t.id))),
      ].slice(0, 6)
    : [];

  const more = q
    ? total === 0 && (await wider([]))
    : total <= FEW && (await wider(head?.items ?? [], at.l1, topic ? at.l2 : undefined));

  const title = q ? `Kết quả cho “${q}”` : name ? `Khoá học ${name}` : 'Khám phá khoá học';
  const crumbs = [
    { label: 'Khoá học', href: '/courses' },
    ...(q ? [{ label: 'Tìm kiếm', href: base }] : []),
    ...(!q && at.l1 ? [{ label: at.l1.name, href: categoryHref(at.l1.slug) }] : []),
    ...(!q && at.l1 && at.l2 ? [{ label: at.l2.name, href: categoryHref(at.l1.slug, at.l2.slug) }] : []),
    ...(topic ? [{ label: topic.name, href: base }] : []),
  ];
  return (
    <CatalogFilterProvider base={base} params={params}>
      {l1 && <CatalogSubnav label={`Danh mục ${l1.name}`} items={subnavItems(l1, l2?.slug)} />}

      <section className={at.l1 && !q ? categoryTone(at.l1.slug) : 'bg-primary-soft text-primary'}>
        <div className={cn('mx-auto flex max-w-screen-xl items-center justify-between gap-10 px-4', total > 0 && 'lg:min-h-64')}>
          <div className="flex min-w-0 flex-1 flex-col gap-3 py-6 text-foreground md:py-8">
            <Breadcrumb items={crumbs} />
            <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-balance wrap-anywhere md:text-4xl md:leading-tight">{title}</h1>
            {!q && !name && (
              <p className="hidden max-w-xl text-pretty text-muted-foreground sm:block">
                Học lập trình, dữ liệu và công nghệ qua video, quiz và bài code được chấm tự động.
              </p>
            )}
            {total > 0 && (
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground tabular-nums">{total.toLocaleString('vi-VN')}</span> khoá học
              </p>
            )}
            {aside && <div className="mt-1 empty:hidden md:w-fit">{aside}</div>}
            {searchTopics.length > 0 && (
              <div className="mt-1 flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">{matched.length ? 'Chủ đề liên quan' : 'Chủ đề nhiều khoá học'}</p>
                <TopicChips links={searchTopics} />
              </div>
            )}
          </div>
          <LevelSteps facets={head?.facets} />
        </div>
      </section>

      {!q && total > FEW && head && (
        <Suspense fallback={<CatalogStarterSkeleton />}>
          <CatalogStarter popular={head.items} {...scope} />
        </Suspense>
      )}
      {!q && (
        <LinkTiles title={topic ? 'Chủ đề liên quan' : l1 ? 'Chủ đề' : 'Duyệt theo danh mục'} links={tiles} tone={at.l1?.slug} />
      )}

      <section id={RESULTS_ID} className="scroll-mt-20 bg-background py-8 md:py-10">
        <div className="mx-auto max-w-screen-xl px-4">
          <Suspense key={params.page} fallback={<CatalogResultsSkeleton />}>
            <CatalogResults
              base={base}
              params={params}
              {...scope}
              title={q ? 'Khoá học phù hợp' : name ? `Tất cả khoá học ${name}` : 'Tất cả khoá học'}
              head={head}
            />
          </Suspense>
        </div>
      </section>

      {more && <MoreCourses {...more} />}
    </CatalogFilterProvider>
  );
}

// Gom khoá từ danh mục con, rồi danh mục cấp 1, rồi toàn web, dừng khi đủ một hàng 4 khoá chưa hiện.
// Bậc sau bao trùm bậc trước nên tiêu đề của bậc dừng lại đúng với mọi khoá trong hàng.
async function wider(shown: CourseCard[], l1?: CategoryNode, l2?: SubcategoryNode) {
  const seen = new Set(shown.map((c) => c.id));
  const items: CourseCard[] = [];
  const steps = [
    ...(l1 && l2 ? [{ category: l2.slug, title: `Khoá học khác trong ${l2.name}`, href: categoryHref(l1.slug, l2.slug) }] : []),
    ...(l1 ? [{ category: l1.slug, title: `Khoá học khác trong ${l1.name}`, href: categoryHref(l1.slug) }] : []),
    { category: undefined, title: l1 ? 'Các khoá học khác' : 'Khoá học nhiều người chọn', href: '/courses?sort=popular' },
  ];
  for (const { category, title, href } of steps) {
    const r = await listCourses({ page: 1, limit: 12, ...(category && { category }), sort: 'popular' });
    for (const c of r?.items ?? []) {
      if (seen.has(c.id)) continue;
      seen.add(c.id);
      items.push(c);
    }
    if (items.length >= 4) return { title, href, items: items.slice(0, 8) };
  }
  return null;
}

function Breadcrumb({ items }: { items: { label: string; href: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className={cn(items.length === 1 && 'max-sm:hidden')}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <li className="max-sm:hidden">
          <Link href="/" className={crumbLink}>
            Trang chủ
          </Link>
        </li>
        {items.map((b, i) => (
          <li key={b.label} className="flex items-center gap-1.5">
            <ChevronRight className={cn('size-3.5', i === 0 && 'max-sm:hidden')} aria-hidden />
            {i === items.length - 1 ? (
              <span aria-current="page" className="font-medium text-foreground">
                {b.label}
              </span>
            ) : (
              <Link href={b.href} className={crumbLink}>
                {b.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

async function CatalogResults({ base, params, category, topic, title, head }: Scope & { title: string; head: CourseList | null }) {
  const data = await listCourses({ ...params, ...(category && { category }), ...(topic && { topic }), limit: LIMIT, facets: true });
  // Gắn #tat-ca-khoa-hoc: đổi lọc/sort/trang thì cuộn về đầu khu kết quả thay vì đầu trang.
  const href = (patch: Partial<CatalogParams>) => `${catalogHref(base, params, patch)}#${RESULTS_ID}`;
  const pages = data ? Math.ceil(data.total / LIMIT) : 0;
  const filtering = countFilters(params) > 0;
  // Một khoá thì không có gì để lọc hay sắp xếp.
  const showControls = (head?.total ?? 0) > 1;
  const scope = showControls ? head?.facets : undefined;

  return (
    <>
      <SectionHeading
        title={title}
        action={
          showControls && (
            <div className="flex items-center gap-2 max-lg:w-full max-lg:justify-between">
              {scope && <FilterSheet scope={scope} facets={data?.facets} total={data?.total ?? 0} />}
              <CatalogSortMenu />
            </div>
          )
        }
      />

      <div className="flex gap-8">
        {scope && <FilterSidebar scope={scope} facets={data?.facets} />}

        <PendingResults className="flex min-w-0 flex-1 flex-col gap-8">
          {filtering && data && data.total > 0 && (
            <p role="status" className="-mb-4 text-sm text-muted-foreground">
              Tìm thấy <span className="font-semibold text-foreground tabular-nums">{data.total.toLocaleString('vi-VN')}</span> khoá phù hợp với bộ lọc
            </p>
          )}
          {!data ? (
            <Alert variant="destructive">
              <AlertTitle>Không thể tải danh sách khoá học</AlertTitle>
              <AlertDescription>
                <Link href={href({})} className={cn('rounded-sm font-medium underline', focusRing)}>
                  Thử lại
                </Link>
              </AlertDescription>
            </Alert>
          ) : data.items.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {data.items.map((c) => (
                <li key={c.id}>
                  <CourseListRow course={c} q={params.q} />
                </li>
              ))}
            </ul>
          ) : filtering ? (
            <EmptyState
              media={<EmptyArt scene="Search" />}
              title="Không tìm thấy khoá học phù hợp"
              description="Thử bỏ bớt bộ lọc để xem thêm khoá học."
              action={<ClearFiltersButton variant="outline" />}
            />
          ) : params.q ? (
            <EmptyState
              media={<EmptyArt scene="Search" />}
              title={`Không tìm thấy khoá học cho “${params.q}”`}
              description="Thử từ khoá ngắn hơn, hoặc chọn một chủ đề ở đầu trang."
            />
          ) : (
            <EmptyState icon={BookOpen} title="Chưa có khoá học trong mục này" description="Các khoá gần nhất nằm ngay bên dưới." />
          )}

          {pages > 1 && <LinkPagination page={params.page} pages={pages} href={(n) => href({ page: n })} />}
        </PendingResults>
      </div>
    </>
  );
}
