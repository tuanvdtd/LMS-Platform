'use client';

import { useEffect, useRef } from 'react';
import { useActiveSection } from '@/hooks/use-active-section';
import { cn } from '@/lib/utils';

type TocItem = { id: string; title: string };

// Số thứ tự giữ lại vì văn bản pháp lý được dẫn chiếu theo số mục ("xem mục 4").
export function LegalToc({ items }: { items: TocItem[] }) {
  const { active, select } = useActiveSection(items.map((i) => i.id));
  const navRef = useRef<HTMLElement>(null);

  // Mục lục dài hơn màn hình: chỉ cuộn bên trong nó, scrollIntoView sẽ kéo cả trang theo.
  useEffect(() => {
    const nav = navRef.current;
    const a = nav?.querySelector<HTMLElement>('[aria-current]');
    if (nav && a) nav.scrollTop = a.offsetTop - nav.clientHeight / 2 + a.offsetHeight / 2;
  }, [active]);

  const list = (
    <ol className="flex flex-col">
      {items.map((s, i) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            onClick={() => select(s.id)}
            aria-current={active === s.id ? 'true' : undefined}
            className={cn(
              'block rounded-md px-3 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none',
              active === s.id ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {i + 1}. {s.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <details className="rounded-lg border px-4 py-2 lg:hidden">
        <summary className="cursor-pointer py-1.5 text-sm font-semibold">Mục lục</summary>
        <nav aria-label="Mục lục" className="-mx-3 pt-1">{list}</nav>
      </details>
      <nav ref={navRef} aria-label="Mục lục" className="sticky top-header-8 hidden max-h-[calc(100vh-7rem)] self-start overflow-y-auto lg:block">
        <h2 className="mb-2 px-3 text-sm font-semibold">Mục lục</h2>
        {list}
      </nav>
    </>
  );
}
