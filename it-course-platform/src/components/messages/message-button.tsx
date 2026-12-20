'use client';
// src/components/messages/message-button.tsx — Nút "Nhắn tin": mở (hoặc tạo) cuộc trò chuyện rồi chuyển tới khung chat.

import axios from 'axios';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { getPeer, openConversation } from '@/lib/api/messages';
import { conversationHref, INBOX } from '@/lib/messages';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { Side } from '@/types/message';

type Props = {
  userId: string;
  basePath?: string;
  canMessage?: boolean;
  label?: string;
  variant?: React.ComponentProps<typeof Button>['variant'];
  size?: React.ComponentProps<typeof Button>['size'];
  /** Dưới sm chỉ còn icon 44px. */
  compact?: boolean;
  className?: string;
};

export function useOpenConversation(basePath = '/messages') {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const open = async (userId: string) => {
    setBusy(true);
    try {
      router.push(conversationHref(basePath, await openConversation(userId)));
    } catch (e) {
      toast.error((axios.isAxiosError(e) && (e.response?.data as { message?: string } | undefined)?.message) || 'Không thể mở cuộc trò chuyện.');
      setBusy(false);
    }
  };
  return { open, busy };
}

export function MessageButton({ userId, basePath, canMessage, label = 'Nhắn tin', variant = 'outline', size = 'sm', compact, className }: Props) {
  const me = authClient.useSession().data?.user.id;
  const [peer, setPeer] = useState<{ canMessage: boolean; as: Side } | null>(null);
  const { open, busy } = useOpenConversation(basePath ?? INBOX[peer?.as ?? 'student']);
  const allowed = canMessage ?? peer?.canMessage;

  useEffect(() => {
    if (!me || me === userId || canMessage !== undefined) return;
    let live = true;
    getPeer(userId)
      .then((r) => live && setPeer(r))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [me, userId, canMessage]);

  if (!me || me === userId || !allowed) return null;

  return (
    <Button variant={variant} size={size} disabled={busy} onClick={() => open(userId)} className={cn('h-11 sm:h-8', compact && 'w-11 px-0 sm:w-auto sm:px-2.5', className)}>
      <MessageCircle data-icon="inline-start" />
      <span className={cn(compact && 'sr-only sm:not-sr-only')}>{label}</span>
    </Button>
  );
}
