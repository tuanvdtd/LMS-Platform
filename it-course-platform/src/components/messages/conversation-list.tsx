'use client';
// src/components/messages/conversation-list.tsx — Danh sách cuộc của một hộp thư. Giảng viên có thêm lọc theo khoá và theo trạng thái.

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { listCourseOptions } from '@/lib/api/instructor-courses';
import { useMessageStore } from '@/lib/message-store';
import { badgeText, conversationHref, dayLabel, INBOX, previewText, shortDate, timeLabel } from '@/lib/messages';
import { cn } from '@/lib/utils';
import { usePointerFocus } from '@/lib/use-pointer-focus';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { SearchBox } from '@/components/shared/list-controls';
import { ConversationListSkeleton } from '@/components/messages/messages-skeleton';
import { MessagesEmpty } from '@/components/messages/messages-empty';
import { UserAvatar } from '@/components/messages/user-avatar';
import { useConversations } from '@/components/messages/use-conversations';
import type { ConversationListItem, InboxFilter, MessageCourse, Side } from '@/types/message';

const SEARCH_FROM = 8; // học viên thường chỉ có vài cuộc: dưới mức này ô tìm chỉ chiếm chỗ
const ALL = 'all';

const FILTERS: { value: InboxFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'unread', label: 'Chưa đọc' },
];

const FILTER_EMPTY: Record<InboxFilter, string> = {
  all: 'Chưa có cuộc trò chuyện nào về khoá này.',
  unread: 'Không còn tin nhắn chưa đọc.',
};

// Hôm nay → HH:mm, cũ hơn → dd/MM.
function shortTime(iso: string) {
  if (dayLabel(iso, new Date()) === 'Hôm nay') return timeLabel(iso);
  return shortDate(iso);
}

const courseLine = (courses: MessageCourse[]) => (courses.length > 1 ? `${courses[0].title} và ${courses.length - 1} khoá khác` : courses[0]?.title);

export function ConversationList({ side, activeId }: { side: Side; activeId: string | null }) {
  const pointer = usePointerFocus();
  const { input, setInput, q, filter, setFilter, courseId, setCourseId, counts, rows, status, hasMore, loadingMore, sentinel, reload } = useConversations(side, activeId);
  const narrowed = filter !== 'all' || courseId !== null;
  const tools = side === 'instructor' && (counts?.all !== 0 || !!q || courseId !== null);

  return (
    <>
      <div className="flex flex-col gap-2.5 px-4 pt-4 pb-3">
        <h1 className="text-lg font-extrabold tracking-tight">Tin nhắn</h1>
        {(tools || rows.length >= SEARCH_FROM || input) && <SearchBox value={input} onChange={setInput} label="Tìm theo tên" inputClassName="h-9" />}
        {tools && (
          <>
            <CourseSelect value={courseId} onChange={setCourseId} />
            <ToggleGroup variant="outline" size="sm" spacing={1} aria-label="Lọc cuộc trò chuyện" value={[filter]} onValueChange={(v) => v[0] && setFilter(v[0] as InboxFilter)}>
              {FILTERS.map((f) => (
                <ToggleGroupItem key={f.value} value={f.value} className="gap-1.5 px-2 aria-pressed:border-primary/40 aria-pressed:bg-primary-soft aria-pressed:text-primary">
                  {f.label}
                  {counts && <span className="tabular-nums opacity-70">{counts[f.value]}</span>}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </>
        )}
      </div>

      <nav aria-label="Cuộc trò chuyện" className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-2" {...pointer}>
        {status === 'loading' && <ConversationListSkeleton withCourse={side === 'instructor'} />}
        {status === 'error' && (
          <div className="flex flex-col items-center gap-3 p-6 text-center text-sm text-muted-foreground">
            Không thể tải danh sách.
            <Button variant="outline" size="sm" onClick={() => void reload()}>
              Thử lại
            </Button>
          </div>
        )}
        {status === 'ready' && rows.length === 0 &&
          (q || narrowed ? (
            <p className="p-6 text-center text-sm text-muted-foreground">{q ? `Không có cuộc trò chuyện nào khớp “${q}”.` : FILTER_EMPTY[filter]}</p>
          ) : (
            <div data-inbox-empty className="md:hidden">
              <MessagesEmpty variant="none" audience={side} />
            </div>
          ))}
        {status === 'ready' && rows.length > 0 && (
          <ul className="flex flex-col gap-0.5">
            {rows.map((c) => (
              <li key={c.id}>
                <Row c={c} side={side} active={c.id === activeId} />
              </li>
            ))}
          </ul>
        )}
        {hasMore && <div ref={sentinel} className="h-8" aria-hidden />}
        {loadingMore && <p className="py-2 text-center text-xs text-muted-foreground">Đang tải thêm…</p>}
      </nav>
      <OtherInbox side={side} />
    </>
  );
}

function Row({ c, side, active }: { c: ConversationListItem; side: Side; active: boolean }) {
  const unread = badgeText(c.unreadCount);
  return (
    <Link
      href={conversationHref(INBOX[side], c.id)}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-start gap-3 rounded-lg px-3 py-2.5 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset',
        active ? 'bg-accent' : 'hover:bg-muted',
      )}
    >
      <UserAvatar user={c.other} size="lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className={cn('truncate text-sm', unread ? 'font-bold text-foreground' : 'font-semibold')}>{c.other.name}</span>
          {c.lastMessage && <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{shortTime(c.lastMessage.createdAt)}</span>}
        </div>
        {c.courses.length > 0 && <span className="truncate text-xs text-muted-foreground">{courseLine(c.courses)}</span>}
        <div className="flex items-center justify-between gap-2">
          <span className={cn('truncate text-sm', unread ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
            {c.lastMessage ? previewText(c.lastMessage.body, c.lastMessage.hasImages, c.lastMessage.senderIsMe) : 'Chưa có tin nhắn'}
          </span>
          {unread && (
            <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground tabular-nums">
              {unread}
              <span className="sr-only"> tin chưa đọc</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function CourseSelect({ value, onChange }: { value: string | null; onChange: (id: string | null) => void }) {
  const [courses, setCourses] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    let live = true;
    listCourseOptions()
      .then((list) => live && setCourses(list.map((c) => ({ value: c.id, label: c.title }))))
      .catch(() => {}); // thiếu ô lọc thì danh sách vẫn dùng được
    return () => {
      live = false;
    };
  }, []);
  if (courses.length < 2) return null;
  const options = [{ value: ALL, label: 'Mọi khoá học' }, ...courses];
  return (
    <Select items={options} value={value ?? ALL} onValueChange={(v) => onChange(!v || v === ALL ? null : v)}>
      <SelectTrigger aria-label="Lọc theo khoá học" className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

// Hai hộp thư tách nhau thì tin ở hộp kia không được phép lặng lẽ trôi qua.
function OtherInbox({ side }: { side: Side }) {
  const other: Side = side === 'student' ? 'instructor' : 'student';
  const n = useMessageStore((s) => s.unread[other]);
  if (n === 0) return null;
  return (
    <Link
      href={INBOX[other]}
      className="flex items-center justify-between gap-2 border-t bg-primary-soft px-4 py-3 text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
    >
      {n} cuộc chưa đọc ở hộp thư {other === 'student' ? 'học viên' : 'giảng viên'}
      <ArrowRight className="size-4 shrink-0" aria-hidden />
    </Link>
  );
}
