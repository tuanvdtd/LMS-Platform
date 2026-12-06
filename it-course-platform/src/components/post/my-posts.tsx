'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Ban, CircleCheck, ExternalLink, FileText, Heart, Loader2, MessageCircle, MoreHorizontal, PencilLine, Plus, Search, Trash2, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { topicTag } from '@/components/post/feed-post';
import { ListFooter, ListToolbar, useListParams } from '@/components/shared/list-controls';
import { EmptyState } from '@/components/shared/product-ui';
import { TableRowsSkeleton } from '@/components/skeletons/list-page-skeleton';
import { MyPostsSkeleton } from '@/components/skeletons/my-posts-skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { apiMessage } from '@/lib/api/checkout';
import { createPost, deletePost, getPostPermission, listMyPosts, unpublishPost } from '@/lib/api/my-posts';
import { fullTime, timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';
import type { MyPostListItem, PostStatus } from '@/types/post';

type Filter = PostStatus | 'all';
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'draft', label: 'Nháp' },
  { value: 'published', label: 'Đã xuất bản' },
  { value: 'removed', label: 'Bị gỡ' },
];
const FILTER_VALUES = FILTERS.map((f) => f.value);

const STATUS = {
  draft: { label: 'Nháp', variant: 'secondary', icon: PencilLine },
  published: { label: 'Đã xuất bản', variant: 'success', icon: CircleCheck },
  removed: { label: 'Bị gỡ', variant: 'danger', icon: Ban },
} as const satisfies Record<PostStatus, { label: string; variant: string; icon: unknown }>;

function PostStatusBadge({ status }: { status: PostStatus }) {
  const { label, variant, icon: Icon } = STATUS[status];
  return (
    <Badge variant={variant}>
      <Icon data-icon="inline-start" />
      {label}
    </Badge>
  );
}

const loadPage = (key: string) => {
  const [status, q, page] = JSON.parse(key) as [Filter, string, number];
  return listMyPosts({ status: status === 'all' ? undefined : status, q: q || undefined, page });
};

const editHref = (p: MyPostListItem) => `/posts/${p.id}/edit`;
const titleOf = (p: MyPostListItem) => p.title.trim() || 'Chưa có tiêu đề';

function Thumb({ src, className }: { src: string | null; className?: string }) {
  return (
    <div className={cn('relative flex shrink-0 items-center justify-center overflow-hidden rounded-md border bg-secondary', className)}>
      {src ? <Image src={src} alt="" fill unoptimized sizes="160px" className="object-cover" /> : <FileText className="size-4 text-muted-foreground" aria-hidden />}
    </div>
  );
}

function Engagement({ post }: { post: MyPostListItem }) {
  if (post.status !== 'published') return <span className="text-muted-foreground">—</span>;
  return (
    <span className="inline-flex items-center gap-3 text-muted-foreground tabular-nums">
      <span className="inline-flex items-center gap-1" title="Lượt thích">
        <Heart className="size-3.5" aria-hidden />
        {post.likeCount}
        <span className="sr-only">lượt thích</span>
      </span>
      <span className="inline-flex items-center gap-1" title="Bình luận">
        <MessageCircle className="size-3.5" aria-hidden />
        {post.commentCount}
        <span className="sr-only">bình luận</span>
      </span>
    </span>
  );
}

function When({ post }: { post: MyPostListItem }) {
  return (
    <time dateTime={post.updatedAt} title={fullTime(post.updatedAt)} className="tabular-nums">
      {timeAgo(post.updatedAt)}
    </time>
  );
}

function RowMenu({ post, onUnpublish, onDelete }: { post: MyPostListItem; onUnpublish: (p: MyPostListItem) => void; onDelete: (p: MyPostListItem) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" className="relative z-10" aria-label={`Thao tác với bài "${titleOf(post)}"`} />}
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem render={<Link href={editHref(post)} />}>
          <PencilLine />
          Sửa bài
        </DropdownMenuItem>
        {post.status === 'published' && post.slug && (
          <>
            <DropdownMenuItem render={<a href={`/blog/${post.slug}`} target="_blank" rel="noopener" />}>
              <ExternalLink />
              Xem trên Blog
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onUnpublish(post)}>
              <Undo2 />
              Gỡ về nháp
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onDelete(post)}>
          <Trash2 />
          Xoá bài
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type RowProps = { post: MyPostListItem; onUnpublish: (p: MyPostListItem) => void; onDelete: (p: MyPostListItem) => void };

const titleLink =
  'rounded-sm outline-none after:absolute after:inset-0 after:content-[""] hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50';

function Topics({ post }: { post: MyPostListItem }) {
  const parts = [post.topics.map(topicTag).join(' '), `${post.readingMinutes} phút đọc`].filter(Boolean);
  return <span className="truncate">{parts.join(' · ')}</span>;
}

// Bảng gọn: cột trạng thái / cập nhật / tương tác thẳng hàng để dò nhanh; dưới md gộp vào dưới tiêu đề.
const GRID = 'md:grid md:grid-cols-[minmax(0,1fr)_9rem_7.5rem_7rem_2.25rem] md:items-center md:gap-4';

function TableHead() {
  return (
    <div aria-hidden className={cn('hidden border-b px-3 pb-2 text-xs font-medium text-muted-foreground', GRID)}>
      <span>Bài viết</span>
      <span>Trạng thái</span>
      <span>Cập nhật</span>
      <span>Tương tác</span>
      <span />
    </div>
  );
}

function TableRow({ post, onUnpublish, onDelete }: RowProps) {
  return (
    <li className={cn('relative flex items-start gap-3 border-b px-3 py-3 transition-colors hover:bg-muted/60', GRID)}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Thumb src={post.coverUrl} className="aspect-[3/2] w-16" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <Link href={editHref(post)} className={cn(titleLink, 'line-clamp-2 leading-snug font-semibold [overflow-wrap:anywhere]', !post.title.trim() && 'text-muted-foreground')}>
            {titleOf(post)}
          </Link>
          {post.status === 'removed' && post.removedReason ? (
            <p className="truncate text-sm text-danger">Lý do gỡ: {post.removedReason}</p>
          ) : (
            <p className="flex min-w-0 text-sm text-muted-foreground">
              <Topics post={post} />
            </p>
          )}
          <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground md:hidden">
            <PostStatusBadge status={post.status} />
            <When post={post} />
          </div>
        </div>
      </div>
      <div className="hidden md:block">
        <PostStatusBadge status={post.status} />
      </div>
      <span className="hidden text-sm text-muted-foreground md:block">
        <When post={post} />
      </span>
      <span className="hidden text-sm md:block">
        <Engagement post={post} />
      </span>
      <RowMenu post={post} onUnpublish={onUnpublish} onDelete={onDelete} />
    </li>
  );
}

// Danh sách "Bài viết của tôi": lọc trạng thái, tìm tiêu đề và trang nằm trên URL để quay lại từ trang soạn vẫn đúng chỗ.
export function MyPosts() {
  const router = useRouter();
  const { filter, q, page, search, setSearch, setFilter, setPage } = useListParams(FILTER_VALUES, 'all');
  const [canWrite, setCanWrite] = useState<boolean | null>(null);
  const [creating, setCreating] = useState(false);
  const [target, setTarget] = useState<MyPostListItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { data, error, loading, reload } = useKeyed(JSON.stringify([filter, q, page]), loadPage, { keepPrevious: true });

  useEffect(() => {
    getPostPermission().then((r) => setCanWrite(r.canWrite), () => setCanWrite(false));
  }, []);

  // Xoá bài cuối của trang cuối → lùi về trang còn bài.
  const lastPage = data && data.items.length === 0 && data.total > 0 && page > 1 ? Math.ceil(data.total / data.pageSize) : null;
  useEffect(() => {
    if (lastPage) setPage(lastPage);
  }, [lastPage]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error && !data) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Không tải được danh sách bài viết</AlertTitle>
        <AlertDescription>Hãy tải lại trang.</AlertDescription>
      </Alert>
    );
  }
  if (!data || canWrite === null) return <MyPostsSkeleton />;

  const { counts, total, pageSize, items } = data;
  const all = counts.draft + counts.published + counts.removed;
  const filters = FILTERS.filter((f) => f.value !== 'removed' || counts.removed > 0 || filter === 'removed').map((f) => ({
    ...f,
    count: f.value === 'all' ? all : counts[f.value],
  }));

  async function create() {
    setCreating(true);
    try {
      const { id } = await createPost();
      router.push(`/posts/${id}/edit`);
    } catch (err) {
      toast.error(apiMessage(err));
      setCreating(false);
    }
  }

  async function unpublish(p: MyPostListItem) {
    try {
      await unpublishPost(p.id);
      toast.success('Đã gỡ bài về nháp', { description: 'Bài biến khỏi Blog sau tối đa 1 phút.' });
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  }

  async function confirmDelete() {
    if (!target) return;
    setDeleting(true);
    try {
      await deletePost(target.id);
      toast.success('Đã xoá bài viết');
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Bài viết của tôi</h1>
        <p className="text-sm text-muted-foreground sm:text-base">Bài đã xuất bản hiện trên Blog. Bản nháp chỉ mình bạn thấy.</p>
      </div>
      {canWrite && (
        <Button onClick={() => void create()} disabled={creating}>
          {creating ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Plus data-icon="inline-start" />}
          Viết bài mới
        </Button>
      )}
    </div>
  );

  if (all === 0 && !q && !loading) {
    return (
      <div className="flex flex-col gap-7">
        {header}
        {canWrite ? (
          <EmptyState
            icon={PencilLine}
            title="Bạn chưa có bài viết nào"
            description="Chia sẻ kinh nghiệm, mẹo hay lời giải cho học viên. Bài xuất bản sẽ hiện trên Blog."
          />
        ) : (
          <EmptyState
            icon={PencilLine}
            title="Bạn chưa viết bài được"
            description="Bài viết hiện dành cho giảng viên đã có khoá học đang bán hoặc đã được duyệt hồ sơ giảng viên."
            action={
              <Link href="/instructor/courses" className={buttonVariants({ variant: 'outline' })}>
                Tới khoá học của tôi
              </Link>
            }
          />
        )}
      </div>
    );
  }

  const rowProps = { onUnpublish: (p: MyPostListItem) => void unpublish(p), onDelete: setTarget };

  return (
    <div className="flex flex-col gap-7">
      {header}

      <div className="flex flex-col gap-4">
        <ListToolbar
          label="Lọc theo trạng thái"
          filters={filters}
          value={filter}
          onFilter={setFilter}
          search={search}
          onSearch={setSearch}
          searchLabel="Tìm theo tiêu đề"
        />

        <div aria-busy={loading} className={cn('transition-opacity', loading && 'opacity-60')}>
          {items.length === 0 && loading ? (
            <TableRowsSkeleton thumbClass="aspect-[3/2]" />
          ) : items.length === 0 ? (
            <EmptyState
              icon={Search}
              title={q ? `Không có bài nào khớp "${q}"` : 'Không có bài nào ở mục này'}
              action={
                q ? (
                  <Button variant="outline" onClick={() => setSearch('')}>
                    Xoá từ khoá
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div>
              <TableHead />
              <ul>
                {items.map((p) => (
                  <TableRow key={p.id} post={p} {...rowProps} />
                ))}
              </ul>
            </div>
          )}
        </div>

        <ListFooter page={data.page} pageSize={pageSize} total={total} unit="bài" onPage={setPage} />
      </div>

      <AlertDialog open={!!target} onOpenChange={(o) => !o && !deleting && setTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá bài viết này?</AlertDialogTitle>
            <AlertDialogDescription>
              {target?.title ? `“${target.title}” sẽ bị xoá vĩnh viễn.` : 'Bài sẽ bị xoá vĩnh viễn.'} Không khôi phục được.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Huỷ</AlertDialogCancel>
            <Button variant="destructive" disabled={deleting} onClick={() => void confirmDelete()}>
              {deleting && <Loader2 data-icon="inline-start" className="animate-spin" />}
              Xoá
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
