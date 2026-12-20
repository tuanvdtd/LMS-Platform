// src/lib/message-store.ts — Số cuộc chưa đọc + sự kiện socket mới nhất cho khung chat/danh sách đang mở.
import { create } from 'zustand';
import { getUnreadCount } from '@/lib/api/messages';
import type { MessageEvent, Side } from '@/types/message';

// Tin đang soạn dở theo cuộc: đổi cuộc rồi quay lại vẫn còn.
export const drafts = new Map<string, string>();

const NONE: Record<Side, number> = { student: 0, instructor: 0 };

interface MessageState {
  unread: Record<Side, number>;
  lastEvent: MessageEvent | null;
  loadUnread: () => Promise<void>;
  onEvent: (e: MessageEvent) => void;
  reset: () => void;
}

export const useMessageStore = create<MessageState>()((set, get) => {
  let seq = 0;
  return {
    unread: NONE,
    lastEvent: null,
    async loadUnread() {
      const mine = ++seq;
      const { student, instructor } = await getUnreadCount();
      if (mine === seq) set({ unread: { student, instructor } });
    },
    // ponytail: mọi sự kiện có thể đổi số chưa đọc → hỏi lại server (1 truy vấn nhẹ) thay vì tự cộng trừ.
    onEvent(e) {
      set({ lastEvent: e });
      if (e.type !== 'conversation:updated') get().loadUnread().catch(() => {});
    },
    reset() {
      seq++;
      drafts.clear();
      set({ unread: NONE, lastEvent: null });
    },
  };
});
