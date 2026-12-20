'use client';
// src/components/messages/use-conversations.ts — Dữ liệu danh sách cuộc của một hộp thư: tìm, lọc, phân trang cuộn, cập nhật realtime.

import { useCallback, useEffect, useRef, useState } from 'react';
import { authClient } from '@/lib/auth-client';
import { getInboxCounts, listConversations } from '@/lib/api/messages';
import { useMessageStore } from '@/lib/message-store';
import type { ConversationListItem, InboxFilter, Side } from '@/types/message';

export function useConversations(side: Side, activeId: string | null) {
  const me = authClient.useSession().data?.user.id;
  const lastEvent = useMessageStore((s) => s.lastEvent);

  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<InboxFilter>('all');
  const [courseId, setCourseId] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<InboxFilter, number> | null>(null);
  const [items, setItems] = useState<ConversationListItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadingMore, setLoadingMore] = useState(false);
  const seq = useRef(0); // bỏ kết quả của lần tải cũ
  const countSeq = useRef(0);
  const sentinel = useRef<HTMLDivElement>(null);
  const seenEvent = useRef(lastEvent);

  useEffect(() => {
    const t = setTimeout(() => setQ(input.trim()), 300);
    return () => clearTimeout(t);
  }, [input]);

  const query = useCallback(() => ({ as: side, ...(q && { q }), ...(courseId && { courseId }) }), [side, q, courseId]);

  // Số đếm trên các nút lọc, chỉ hộp thư giảng viên có.
  const loadCounts = useCallback(async () => {
    if (side !== 'instructor') return;
    const mine = ++countSeq.current;
    const next = await getInboxCounts(query()).catch(() => null);
    if (next && mine === countSeq.current) setCounts(next);
  }, [side, query]);

  const loadPage = useCallback((after?: string) => listConversations({ ...query(), ...(after && { cursor: after }), ...(filter === 'unread' && { filter }) }), [query, filter]);

  const loadFirst = useCallback(async () => {
    const mine = ++seq.current;
    try {
      const page = await loadPage();
      if (mine !== seq.current) return;
      setItems(page.items);
      setCursor(page.nextCursor);
      setStatus('ready');
    } catch {
      if (mine === seq.current) setStatus('error');
    }
  }, [loadPage]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu ngoài khi từ khoá hoặc bộ lọc đổi
    void loadFirst();
  }, [loadFirst]);

  useEffect(() => {
    void loadCounts();
  }, [loadCounts]);

  const loadMore = useCallback(async () => {
    if (!cursor || loadingMore) return;
    const mine = seq.current;
    setLoadingMore(true);
    try {
      const page = await loadPage(cursor);
      if (mine !== seq.current) return;
      setItems((prev) => [...prev, ...page.items.filter((i) => !prev.some((p) => p.id === i.id))]);
      setCursor(page.nextCursor);
    } catch {
      /* lần cuộn sau thử lại */
    } finally {
      setLoadingMore(false);
    }
  }, [cursor, loadingMore, loadPage]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !cursor) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && void loadMore());
    io.observe(el);
    return () => io.disconnect();
  }, [cursor, loadMore, items.length]);

  // Realtime. Bỏ sự kiện cũ còn trong store từ trước khi danh sách mount.
  useEffect(() => {
    if (!lastEvent || lastEvent === seenEvent.current) return;
    seenEvent.current = lastEvent;
    void loadCounts();
    if (lastEvent.type === 'message:new') {
      const { conversationId, message } = lastEvent;
      const cur = items.find((i) => i.id === conversationId);
      if (!cur) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- đồng bộ state từ socket (hệ thống ngoài)
        void loadFirst(); // cuộc mới chưa có trong danh sách
        return;
      }
      const mine = message.senderId === me;
      const reading = conversationId === activeId && document.visibilityState === 'visible';
      const updated: ConversationListItem = {
        ...cur,
        lastMessage: { body: message.body, hasImages: message.images.length > 0, senderIsMe: mine, createdAt: message.createdAt },
        unreadCount: mine || reading ? cur.unreadCount : cur.unreadCount + 1,
      };
      setItems([updated, ...items.filter((i) => i.id !== conversationId)]);
    } else if (lastEvent.type === 'conversation:read') {
      const { conversationId, userId } = lastEvent;
      if (userId === me) setItems((prev) => prev.map((i) => (i.id === conversationId ? { ...i, unreadCount: 0 } : i)));
    } else {
      void loadFirst(); // reconnect / conversation:updated (chặn, hết khoá chung…)
    }
  }, [lastEvent, items, me, activeId, loadFirst, loadCounts]);

  // Đọc xong thì cuộc rời mục Chưa đọc; cuộc đang mở giữ lại để không biến mất giữa chừng.
  const rows = filter === 'unread' ? items.filter((i) => i.id === activeId || i.unreadCount > 0) : items;

  return { input, setInput, q, filter, setFilter, courseId, setCourseId, counts, rows, status, hasMore: !!cursor, loadingMore, sentinel, reload: loadFirst };
}
