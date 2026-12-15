import { PAGE } from '@/components/layout/instructor-page';
import { MyPostsSkeleton } from '@/components/skeletons/my-posts-skeleton';

export default function Loading() {
  return (
    <div className={PAGE}>
      <MyPostsSkeleton />
    </div>
  );
}
