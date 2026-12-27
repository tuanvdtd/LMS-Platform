import Image from 'next/image';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { topicShortName } from '@/lib/category-links';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { buttonVariants } from '@/components/ui/button';
import { fmtDate } from '@/lib/date';
import { fullTime } from '@/lib/time-ago';
import { cn } from '@/lib/utils';
import type { PostCard } from '@/types/post';
import { initials } from '@/lib/initials';
import { AuthorBadge } from '@/components/shared/author-badge';
import { PostLikeButton } from './post-like-button';
import { ShareButton } from './share-button';


// Hashtag chủ đề: bỏ phần giải nghĩa trong ngoặc ("DevOps (Phát triển và vận hành)" → "#DevOps").
export const topicTag = (name: string) => `#${topicShortName(name)}`;

// Một bài trong luồng /blog: chữ bên trái, ảnh bìa nhỏ bên phải. Màn hẹp: ảnh chỉ nằm cạnh tiêu đề, tóm tắt phủ hết bề ngang.
// Cả dòng bấm được nhờ lớp phủ của link tiêu đề; tác giả và hàng tương tác nằm trên lớp phủ đó.
// Server component; chỉ nút tim và nút chia sẻ chạy ở client.
export function FeedPost({ post }: { post: PostCard }) {
  const a = post.author;
  const href = `/blog/${post.slug}`;
  return (
    <article
      className={cn(
        'group relative isolate py-5',
        post.coverUrl && 'grid grid-cols-[minmax(0,1fr)_6.5rem] gap-x-4 sm:grid-cols-[minmax(0,1fr)_11.5rem] sm:gap-x-6',
      )}
    >
      <header className="col-span-2 flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
        <Avatar className="size-6">
          {a.image && <AvatarImage src={a.image} alt="" />}
          <AvatarFallback className="bg-secondary text-[0.625rem] font-bold text-secondary-foreground">{initials(a.name)}</AvatarFallback>
        </Avatar>
        {a.id ? (
          <Link
            href={`/u/${a.id}`}
            className="relative z-10 truncate rounded-sm font-semibold text-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {a.name}
          </Link>
        ) : (
          <span className="truncate font-semibold text-foreground">{a.name}</span>
        )}
        <AuthorBadge badge={a.badge} className="relative z-10" />
        <span aria-hidden>·</span>
        <time dateTime={post.publishedAt} title={fullTime(post.publishedAt)} className="shrink-0 tabular-nums">
          {fmtDate(post.publishedAt)}
        </time>
        <span aria-hidden>·</span>
        <span className="shrink-0">
          <span className="tabular-nums">{post.readingMinutes}</span> phút đọc
        </span>
      </header>

      <Link
        href={href}
        className="col-start-1 mt-2 block outline-none after:absolute after:inset-0 after:z-1 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
      >
        <h2 className="line-clamp-3 text-[1.0625rem] leading-snug font-bold text-pretty [overflow-wrap:anywhere] text-foreground transition-colors group-hover:text-primary sm:line-clamp-2 sm:text-lg">
          {post.title}
        </h2>
      </Link>

      {post.coverUrl && (
        <div className="relative col-start-2 mt-2.5 aspect-video self-start overflow-hidden rounded-lg border bg-muted sm:row-span-3">
          <Image src={post.coverUrl} alt="" fill unoptimized sizes="(min-width:640px) 184px, 104px" className="object-cover" />
        </div>
      )}

      {post.excerpt && (
        <p className="col-span-2 mt-1.5 line-clamp-2 text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere] text-muted-foreground sm:col-span-1 sm:col-start-1">
          {post.excerpt}
        </p>
      )}

      <footer className="relative z-10 col-span-2 mt-1 flex flex-wrap items-center gap-x-4 text-[0.8125rem] font-medium text-muted-foreground sm:col-span-1 sm:col-start-1">
        <ul aria-label="Chủ đề" className="flex min-w-0 flex-1 flex-wrap gap-x-3">
          {post.topics.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/blog?topic=${t.slug}`}
                className="inline-flex h-6 items-center rounded-sm outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {topicTag(t.name)}
              </Link>
            </li>
          ))}
        </ul>
        <div className="-mr-2.5 flex items-center">
          <PostLikeButton slug={post.slug} initialCount={post.likeCount} inFeed />
          <Link href={`${href}#comments`} className={buttonVariants({ variant: 'ghost', className: 'px-2 font-medium' })}>
            <MessageCircle data-icon="inline-start" />
            <span className="tabular-nums">{post.commentCount}</span>
            <span className="sr-only">bình luận</span>
          </Link>
          <ShareButton slug={post.slug} />
        </div>
      </footer>
    </article>
  );
}
