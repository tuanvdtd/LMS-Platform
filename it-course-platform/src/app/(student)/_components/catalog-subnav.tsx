'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export type SubnavItem = { label: string; href: string; active: boolean };

const tab = cn(
  'relative flex h-12 items-center px-3 text-sm whitespace-nowrap transition-colors',
  'after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors',
  'outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset',
);

// Thanh danh mục con: mục vừa bề ngang thì hiện trọn, phần còn lại nằm trong menu "Thêm".
// Danh sách cho xuống dòng trong khung cao đúng một dòng, nên mục không vừa tự khuất cả mục, kể cả trước khi JS chạy;
// JS chỉ đếm xem bao nhiêu mục đang khuất.
export function CatalogSubnav({ label, items }: { label: string; items: SubnavItem[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [fit, setFit] = useState(items.length);

  useEffect(() => {
    const ul = ref.current;
    if (!ul) return;
    const measure = () => {
      const hidden = [...ul.children].findIndex((li) => (li as HTMLElement).offsetTop > 0);
      setFit(hidden === -1 ? ul.children.length : hidden);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(ul);
    return () => ro.disconnect();
  }, [items.length]);

  const rest = items.slice(fit);
  const activeRest = rest.find((it) => it.active);

  return (
    <nav aria-label={label} className="border-b bg-secondary/70">
      <div className="mx-auto flex max-w-screen-xl px-4">
        <ul ref={ref} className="relative -ml-3 flex h-12 min-w-0 flex-1 flex-wrap gap-x-1 overflow-hidden">
          {items.map((it, i) => (
            <li key={it.href} className={cn(i >= fit && 'invisible')}>
              <Link
                href={it.href}
                aria-current={it.active ? 'page' : undefined}
                className={cn(
                  tab,
                  i === 0 ? 'font-bold text-foreground' : 'font-medium text-secondary-foreground hover:text-foreground',
                  it.active && 'text-primary after:bg-primary',
                )}
              >
                {it.label}
              </Link>
            </li>
          ))}
        </ul>
        {/* Luôn giữ chỗ cho nút: nút hiện ra mà làm danh sách hẹp lại thì phép đo sẽ chạy vòng. */}
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              tab,
              '-mr-3 shrink-0 cursor-pointer gap-1 font-medium text-secondary-foreground hover:text-foreground aria-expanded:text-foreground',
              activeRest && 'text-primary after:bg-primary',
              !rest.length && 'invisible',
            )}
          >
            <span className="max-w-40 truncate sm:max-w-64">{activeRest?.label ?? 'Thêm'}</span>
            <ChevronDown className="size-4 transition-transform duration-200 in-aria-expanded:rotate-180 motion-reduce:transition-none" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-auto max-w-[calc(100vw-2rem)] min-w-64">
            <DropdownMenuGroup>
              {rest.map((it) => (
                <DropdownMenuItem
                  key={it.href}
                  render={<Link href={it.href} aria-current={it.active ? 'page' : undefined} />}
                  className="min-h-10 justify-between gap-6"
                >
                  <span className={cn(it.active && 'font-semibold')}>{it.label}</span>
                  {it.active && <Check className="text-primary" aria-hidden />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
