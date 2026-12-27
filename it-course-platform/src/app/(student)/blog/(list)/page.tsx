import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { FileText } from 'lucide-react';
import { BlogAside } from '@/components/post/blog-aside';
import { FeedPost, topicTag } from '@/components/post/feed-post';
import { EmptyArt } from '@/components/shared/empty-art';
import { LinkPagination } from '@/components/shared/link-pagination';
import { EmptyState } from '@/components/shared/product-ui';
import { BlogSkeleton } from '@/components/skeletons/blog-skeleton';
import { getPostHighlights, listPosts, listPostTopics } from '@/lib/api/posts';
import { cn } from '@/lib/utils';
import type { PostSort } from '@/types/post';
import { PostSearch } from './_components/post-search';

export const metadata: Metadata = {
  title: 'Bài viết | Aolumi',
  description: 'Bài viết về lập trình, dữ liệu và công nghệ từ giảng viên Aolumi.',
  alternates: { canonical: '/blog' },
};

const LIMIT = 12;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

const TABS: { value: PostSort; label: string }[] = [
  { value: 'latest', label: 'Mới nhất' },
  { value: 'popular', label: 'Nổi bật' },
];

// searchParams là runtime data: đọc bên trong Suspense để đổi bộ lọc không bị chặn.
export default function BlogPage(props: PageProps<'/blog'>) {
  return (
    <Suspense fallback={<BlogSkeleton />}>
      <Body {...props} />
    </Suspense>
  );
}

// Bố cục bảng tin: cột luồng bài + cột phải (chủ đề, nổi bật, tác giả).
// Không dùng thẻ: mỗi bài là một mục trong luồng, ngăn bằng đường kẻ.
async function Body({ searchParams }: PageProps<'/blog'>) {
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const topic = one(sp.topic);
  const sort: PostSort = one(sp.sort) === 'popular' ? 'popular' : 'latest';
  const page = Math.max(1, Math.floor(Number(one(sp.page))) || 1);
  const [list, topics, highlights] = await Promise.all([
    listPosts({ q, topic, sort, page, limit: LIMIT }),
    listPostTopics(),
    getPostHighlights(),
  ]);

  const href = (next: { q?: string | null; topic?: string | null; sort?: PostSort; page?: number }) => {
    const p = new URLSearchParams();
    const nq = next.q === undefined ? q : next.q;
    const t = next.topic === undefined ? topic : next.topic;
    const s = next.sort ?? sort;
    if (nq) p.set('q', nq);
    if (t) p.set('topic', t);
    if (s !== 'latest') p.set('sort', s);
    if (next.page && next.page > 1) p.set('page', String(next.page));
    const str = p.toString();
    return str ? `/blog?${str}` : '/blog';
  };

  const items = list?.items ?? [];
  const total = list?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / LIMIT));
  // API trả tối đa 12 chủ đề nhiều bài nhất. Chủ đề đang lọc nằm ngoài nhóm đó → vẫn hiện để người xem biết đang lọc gì.
  const tags = list?.topic && !topics.some((t) => t.slug === list.topic!.slug) ? [list.topic, ...topics] : topics;
  const filtered = !!q || !!topic;

  const topicLinks = tags.map((t) => (
    <li key={t.slug}>
      <Link
        href={href({ topic: topic === t.slug ? null : t.slug, page: 1 })}
        aria-current={topic === t.slug ? 'page' : undefined}
        className={cn(
          'inline-flex h-8 items-center rounded-full px-3 text-sm font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
          topic === t.slug ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )}
      >
        {topicTag(t.name)}
      </Link>
    </li>
  ));

  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-4 pt-8 pb-20 lg:grid-cols-[minmax(0,42rem)_17rem] lg:justify-between">
      <section aria-labelledby="blog-title" className="min-w-0">
        <div className="flex items-center gap-4 sm:gap-6">
          <h1 id="blog-title" className="shrink-0 text-2xl font-extrabold tracking-tight text-foreground">
            Bài viết
          </h1>
          <PostSearch />
        </div>

        {tags.length > 0 && (
          <nav aria-label="Lọc theo chủ đề" className="mt-4 lg:hidden">
            {/* Một dòng cuộn ngang ở màn hẹp, mép phải mờ dần báo còn chủ đề phía sau. */}
            <ul className="-mx-4 flex gap-1 px-1 pb-1 *:shrink-0 sm:-mx-3 sm:flex-wrap sm:px-0 max-sm:overflow-x-auto max-sm:[mask-image:linear-gradient(to_right,black_85%,transparent)] max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden">
              {topicLinks}
            </ul>
          </nav>
        )}

        <div className="mt-3 flex items-baseline justify-between gap-4 border-b">
          <nav aria-label="Sắp xếp bài viết" className="flex gap-6">
            {TABS.map((t) => (
              <Link
                key={t.value}
                href={href({ sort: t.value, page: 1 })}
                aria-current={sort === t.value ? 'page' : undefined}
                className={cn(
                  '-mb-px border-b-2 py-2.5 text-sm font-semibold outline-none transition-colors focus-visible:text-foreground',
                  sort === t.value ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          {!filtered && total > 0 && (
            <p className="text-sm text-muted-foreground">
              <span className="tabular-nums">{total}</span> bài
            </p>
          )}
        </div>

        {filtered && (
          <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
            <span className="font-semibold text-foreground tabular-nums">{total}</span> bài
            {q && <> cho “{q}”</>}
            {list?.topic && <> về <span className="font-medium text-foreground">{topicTag(list.topic.name)}</span></>}
            <span aria-hidden> · </span>
            <Link href={href({ q: null, topic: null, page: 1 })} className="font-medium text-primary underline-offset-4 hover:underline">
              Bỏ lọc
            </Link>
          </p>
        )}

        {items.length === 0 ? (
          <div className="mt-8">
            {filtered ? (
              <EmptyState media={<EmptyArt scene="Search" />} title="Không có bài viết phù hợp" description="Thử từ khoá khác hoặc chọn chủ đề khác." />
            ) : (
              <EmptyState icon={FileText} title="Chưa có bài viết nào" description="Bài viết của giảng viên sẽ được hiển thị tại đây." />
            )}
          </div>
        ) : (
          <ol className="divide-y">
            {items.map((p) => (
              <li key={p.id}>
                <FeedPost post={p} />
              </li>
            ))}
          </ol>
        )}
        {pages > 1 && (
          <div className="mt-6">
            <LinkPagination page={page} pages={pages} href={(n) => href({ page: n })} />
          </div>
        )}
      </section>

      {(tags.length > 0 || highlights) && (
        <aside aria-label="Chủ đề và tác giả" className="flex flex-col gap-8 lg:sticky lg:top-header-8 lg:self-start lg:pt-2">
          {tags.length > 0 && (
            <nav aria-labelledby="blog-topics" className="max-lg:hidden">
              <h2 id="blog-topics" className="text-sm font-bold text-foreground">
                Chủ đề
              </h2>
              <ul className="-mx-3 mt-2 flex flex-wrap gap-y-0.5">{topicLinks}</ul>
            </nav>
          )}
          {highlights && <BlogAside data={highlights} />}
        </aside>
      )}
    </div>
  );
}
