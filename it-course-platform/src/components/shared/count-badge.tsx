import { cn } from '@/lib/utils';

// Số trên góc icon. Chỉ để nhìn: con số phải nằm trong tên truy cập của nút/link chứa nó.
export function CountBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden
      className={cn(
        'absolute top-0.5 right-0.5 flex min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] leading-4 font-bold text-[var(--accent-foreground)] ring-2 ring-card',
        className,
      )}
    >
      {count > 9 ? '9+' : count}
    </span>
  );
}
