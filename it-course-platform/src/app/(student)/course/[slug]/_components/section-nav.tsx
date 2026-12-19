'use client';

import { useEffect, useRef } from 'react';
import { useActiveSection } from '@/hooks/use-active-section';
import { cn } from '@/lib/utils';

type NavItem = { id: string; label: string };

// Thanh mục lục dính dưới header.
export function SectionNav({ items }: { items: NavItem[] }) {
  const { active, select } = useActiveSection(items.map((i) => i.id));
  const listRef = useRef<HTMLUListElement>(null);

  // Chỉ cuộn ngang bên trong thanh: scrollIntoView sẽ kéo cả trang theo.
  useEffect(() => {
    const ul = listRef.current;
    const a = ul?.querySelector<HTMLElement>('[aria-current]');
    if (ul && a) ul.scrollLeft = a.offsetLeft - ul.clientWidth / 2 + a.offsetWidth / 2;
  }, [active]);

  return (
    <nav aria-label="Mục lục trang khoá học" className="sticky top-header-0 z-20 border-b bg-background max-lg:-mx-4 max-lg:px-4">
      <ul ref={listRef} className="relative flex gap-6 overflow-x-auto [scrollbar-width:none]">
        {items.map((i) => (
          <li key={i.id} className="shrink-0">
            <a
              href={`#${i.id}`}
              onClick={() => select(i.id)}
              aria-current={active === i.id ? 'true' : undefined}
              className={cn(
                'flex h-12 items-center border-b-2 text-sm font-semibold outline-none focus-visible:bg-secondary',
                active === i.id ? 'border-primary text-primary' : 'border-transparent text-secondary-foreground hover:text-foreground',
              )}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
