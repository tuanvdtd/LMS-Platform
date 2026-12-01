import Image from 'next/image';
import { BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

const SIZE = { xs: 'w-16 rounded', sm: 'w-28 rounded-md', md: 'w-40 rounded-lg' } as const;
const SIZES_ATTR = { xs: '64px', sm: '112px', md: '160px' } as const;

// Ảnh bìa 16:9 dùng chung. Không size = rộng hết khung (đầu thẻ). Khoá chưa có ảnh: nền cover-placeholder + icon,
// không render <img src=""> (ảnh vỡ + trình duyệt tải lại trang).
export function CourseThumb({
  src,
  size,
  sizes,
  className,
}: {
  src: string | null | undefined;
  size?: keyof typeof SIZE;
  sizes?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'cover-placeholder relative grid aspect-video shrink-0 place-items-center overflow-hidden',
        size ? cn(SIZE[size], 'self-start') : 'w-full',
        className,
      )}
    >
      {src ? (
        <Image src={src} alt="" fill unoptimized sizes={sizes ?? (size ? SIZES_ATTR[size] : '100vw')} className="object-cover" />
      ) : (
        <BookOpen className={cn('text-primary/70', size === 'xs' ? 'size-4' : 'size-6 sm:size-7')} aria-hidden />
      )}
    </div>
  );
}
