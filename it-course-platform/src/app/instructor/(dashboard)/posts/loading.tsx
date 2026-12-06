import { MyPostsSkeleton } from '@/components/skeletons/my-posts-skeleton';

export default function Loading() {
  return (
    <div className="flex-1">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <MyPostsSkeleton />
      </div>
    </div>
  );
}
