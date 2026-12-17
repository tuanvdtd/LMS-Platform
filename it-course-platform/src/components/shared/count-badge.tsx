import { cn } from '@/lib/utils';
import { badgeText } from '@/lib/messages';

// Số trên góc icon. Chỉ để nhìn: con số phải nằm trong tên truy cập của nút/link chứa nó.
export function CountBadge({ count, className }: { count: number; className?: string }) {
  const text = badgeText(count);
  if (!text) return null;
  return (
    <span
      aria-hidden
      className={cn(
        'absolute top-0.5 right-0.5 flex min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] leading-4 font-bold text-[var(--accent-foreground)] ring-2 ring-card',
        className,
      )}
    >
      {text}
    </span>
  );
}
