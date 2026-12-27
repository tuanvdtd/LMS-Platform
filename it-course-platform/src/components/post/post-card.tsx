import Image from 'next/image';
import Link from 'next/link';
import { FileText, Heart, MessageCircle } from 'lucide-react';
import { fmtDate } from '@/lib/date';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { PostCard } from '@/types/post';
import { initials } from '@/lib/initials';
import { AuthorBadge } from '@/components/shared/author-badge';

export const postDate = (iso: string) => fmtDate(iso);

// Số tim / bình luận trên thẻ và trang đọc. Cả hai bằng 0 → không hiện gì (không hiện "0").
export function EngagementCounts({ likeCount, commentCount }: { likeCount: number; commentCount: number }) {
  if (!likeCount && !commentCount) return null;
  return (
    <span className="inline-flex items-center gap-2.5">
      {likeCount > 0 && (
        <span className="inline-flex items-center gap-1">
          <Heart className="size-3.5" aria-hidden />
          <span className="tabular-nums">{likeCount}</span>
          <span className="sr-only">lượt thích</span>
        </span>
      )}
      {commentCount > 0 && (
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="size-3.5" aria-hidden />
          <span className="tabular-nums">{commentCount}</span>
          <span className="sr-only">bình luận</span>
        </span>
      )}
    </span>
  );
}

const hasEngagement = (p: PostCard) => p.likeCount > 0 || p.commentCount > 0;

// Dòng bài gọn ở cuối trang đọc: ảnh nhỏ bên trái, tiêu đề, dòng phụ. Cả dòng là một link.
// showAuthor false: danh sách "bài khác của tác giả" (đã biết tác giả) → hiện ngày đăng thay cho tên.
export function PostRow({ post, showAuthor = true }: { post: PostCard; showAuthor?: boolean }) {
  const a = post.author;
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group -mx-3 flex items-center gap-4 rounded-xl p-3 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative flex aspect-[3/2] w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-secondary sm:w-32">
        {post.coverUrl ? (
          <Image src={post.coverUrl} alt="" fill unoptimized sizes="128px" className="object-cover" />
        ) : (
          <FileText className="size-5 text-muted-foreground" aria-hidden />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="line-clamp-2 leading-snug font-bold [overflow-wrap:anywhere] text-foreground transition-colors group-hover:text-primary">{post.title}</p>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
          {showAuthor ? (
            <span className="flex min-w-0 items-center gap-1.5">
              <Avatar className="size-5">
                {a.image && <AvatarImage src={a.image} alt="" />}
                <AvatarFallback className="bg-secondary text-[9px] font-bold text-secondary-foreground">
                  {initials(a.name)}
                </AvatarFallback>
              </Avatar>
              <span className="truncate font-medium text-foreground">{a.name}</span>
              <AuthorBadge badge={a.badge} />
            </span>
          ) : (
            <time dateTime={post.publishedAt} className="tabular-nums">
              {postDate(post.publishedAt)}
            </time>
          )}
          <span aria-hidden>·</span>
          <span>
            <span className="tabular-nums">{post.readingMinutes}</span> phút đọc
          </span>
          {hasEngagement(post) && (
            <>
              <span aria-hidden>·</span>
              <EngagementCounts likeCount={post.likeCount} commentCount={post.commentCount} />
            </>
          )}
        </p>
      </div>
    </Link>
  );
}
