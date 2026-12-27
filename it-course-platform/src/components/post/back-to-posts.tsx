'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Bộ lọc gần nhất của /blog (sống qua điều hướng phía client, rỗng khi tải lại trang) → link quay lại giữ bộ lọc.
let lastPostsQuery = '';
export const rememberPostsQuery = (q: string) => {
  lastPostsQuery = q;
};
const postsListHref = () => (lastPostsQuery ? `/blog?${lastPostsQuery}` : '/blog');

export function BackToPosts({ className }: { className?: string }) {
  return (
    <Link href={postsListHref()} className={cn(buttonVariants({ variant: 'ghost' }), 'w-fit px-2 font-medium text-muted-foreground max-sm:h-11', className)}>
      <ArrowLeft data-icon="inline-start" />
      Danh sách bài viết
    </Link>
  );
}
