'use client';

import Image from 'next/image';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { AuthorBadge as Badge } from '@/types/post';

const BADGE: Record<Badge, { label: string; tone: string }> = {
  admin: { label: 'Quản trị Aolumi', tone: 'bg-tone-blue-soft text-tone-blue' },
  premium: { label: 'Giảng viên cao cấp', tone: 'bg-tone-violet-soft text-tone-violet' },
  instructor: { label: 'Giảng viên', tone: 'bg-tone-teal-soft text-tone-teal' },
};

// Chỉ có hình: rê chuột hiện tên. showLabel: kèm chữ, không cần tooltip.
// onInk: đặt trên nền ink cố định → tooltip nền sáng, nếu không sẽ chìm vào nền ở theme sáng.
export function AuthorBadge({
  badge,
  showLabel = false,
  onInk = false,
  className,
}: {
  badge?: Badge | null;
  showLabel?: boolean;
  onInk?: boolean;
  className?: string;
}) {
  if (!badge) return null;
  const { label, tone } = BADGE[badge];
  const icon = (alt: string) => <Image src={`/badges/${badge}.svg`} alt={alt} width={18} height={18} unoptimized className="size-4.5 shrink-0" />;

  if (showLabel)
    return (
      <span className={cn('inline-flex h-6.5 shrink-0 items-center gap-1.5 rounded-full pr-2.5 pl-1.5 text-xs font-semibold', tone, className)}>
        {icon('')}
        {label}
      </span>
    );
  return (
    <Tooltip>
      <TooltipTrigger render={<span />} className={cn('inline-flex shrink-0', className)}>
        {icon(label)}
      </TooltipTrigger>
      <TooltipContent className={cn(onInk && 'bg-ink-foreground text-ink')}>{label}</TooltipContent>
    </Tooltip>
  );
}
