'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { setSigningOut } from '@/lib/api/client';
import { authClient } from '@/lib/auth-client';
import { setMemberFlag } from '@/lib/member-flag';
import { isPrivatePath } from '@/lib/private-routes';

// Trang công khai → ở lại; trang riêng tư → về '/' (proxy sẽ đá sang /login nếu ở lại).
export function useSignOut() {
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    setSigningOut(true);
    const { error } = await authClient.signOut().catch(() => ({ error: true }));
    if (error) {
      setSigningOut(false);
      setPending(false);
      toast.error('Đăng xuất thất bại, vui lòng thử lại');
      return;
    }
    setMemberFlag(false);
    const { pathname, search } = window.location;
    // Tải lại toàn trang: cacheComponents giữ các route đã rời bằng <Activity> kèm state của user cũ,
    // router.refresh() không xoá chúng (xem docs Next.js "Preserving UI state" → State and authentication).
    window.location.replace(isPrivatePath(pathname) ? '/' : pathname + search);
  }

  return { signOut, pending };
}
