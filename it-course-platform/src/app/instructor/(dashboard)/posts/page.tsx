import { PAGE } from '@/components/layout/instructor-page';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MyPosts } from '@/components/post/my-posts';
import { MyPostsSkeleton } from '@/components/skeletons/my-posts-skeleton';

export const metadata: Metadata = { title: 'Bài viết của tôi | Aolumi' };

export default function InstructorPostsPage() {
  return (
    <div className={PAGE}>
      <Suspense fallback={<MyPostsSkeleton />}>
        <MyPosts />
      </Suspense>
    </div>
  );
}
