import { ListPageSkeleton } from '@/components/skeletons/list-page-skeleton';

export default function Loading() {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <ListPageSkeleton label="Đang tải khoá học" thumbClass="aspect-video" />
      </div>
    </div>
  );
}
