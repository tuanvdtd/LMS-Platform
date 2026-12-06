import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MyPosts } from '@/components/post/my-posts';
import { MyPostsSkeleton } from '@/components/skeletons/my-posts-skeleton';

export const metadata: Metadata = { title: 'Bài viết của tôi | Aolumi' };

export default function InstructorPostsPage() {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <Suspense fallback={<MyPostsSkeleton />}>
          <MyPosts />
        </Suspense>
      </div>
    </div>
  );
}
