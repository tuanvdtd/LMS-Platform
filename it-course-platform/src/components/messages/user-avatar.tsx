// src/components/messages/user-avatar.tsx — Avatar người dùng trong tin nhắn (ảnh, không có ảnh thì hiện chữ viết tắt).
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { MessageUser } from '@/types/message';
import { initials } from '@/lib/initials';

export function UserAvatar({ user, size, className }: { user: MessageUser; size?: 'sm' | 'default' | 'lg'; className?: string }) {
  return (
    <Avatar size={size} className={className}>
      {user.image && <AvatarImage src={user.image} alt="" />}
      <AvatarFallback>{initials(user.name)}</AvatarFallback>
    </Avatar>
  );
}
