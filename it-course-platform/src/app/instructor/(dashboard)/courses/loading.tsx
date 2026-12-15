import { PAGE } from '@/components/layout/instructor-page';
import { ListPageSkeleton } from '@/components/skeletons/list-page-skeleton';

export default function Loading() {
  return (
    <div className={PAGE}>
      <ListPageSkeleton label="Đang tải khoá học" thumbClass="aspect-video" />
    </div>
  );
}
