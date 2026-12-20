'use client';
// src/components/messages/messages-layout.tsx — Khung 2 cột: danh sách cuộc + children (khung chat). Mobile chỉ hiện một bên.

import { useSelectedLayoutSegment } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ConversationList } from '@/components/messages/conversation-list';
import type { Side } from '@/types/message';

// className: chiều cao của vỏ (mặc định trừ header và thanh tab dưới).
export function MessagesLayout({ side, children, className }: { side: Side; children: React.ReactNode; className?: string }) {
  const activeId = useSelectedLayoutSegment();
  return (
    <main className={cn('group/inbox flex h-[calc(100dvh-var(--header-h)-var(--tabs-h))] overflow-hidden bg-background', className)}>
      <aside
        aria-label="Danh sách cuộc trò chuyện"
        className={cn('w-full shrink-0 flex-col border-r bg-card md:w-[340px]', activeId ? 'hidden md:flex' : 'flex')}
      >
        <ConversationList side={side} activeId={activeId} />
      </aside>
      <section aria-label="Khung chat" className={cn('min-w-0 flex-1 flex-col', activeId ? 'flex' : 'hidden md:flex')}>
        {children}
      </section>
    </main>
  );
}
