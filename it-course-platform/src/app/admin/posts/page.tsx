import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MyPosts } from '@/components/post/my-posts';
import { MyPostsSkeleton } from '@/components/skeletons/my-posts-skeleton';

export const metadata: Metadata = { title: 'Bài viết của tôi | Aolumi' };

export default function AdminPostsPage() {
  return (
    <Suspense fallback={<MyPostsSkeleton />}>
      <MyPosts />
    </Suspense>
  );
}
