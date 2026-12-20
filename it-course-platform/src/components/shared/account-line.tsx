'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';

// Dòng "đang đăng nhập bằng …" kèm nút đổi tài khoản ở các màn không có quyền.
export function AccountLine({ email }: { email: string }) {
  const [pending, setPending] = useState(false);

  async function switchAccount() {
    setPending(true);
    const { error } = await authClient.signOut().catch(() => ({ error: true }));
    if (error) {
      setPending(false);
      toast.error('Đăng xuất thất bại, vui lòng thử lại');
      return;
    }
    window.location.replace(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
  }

  return (
    <>
      <p>
        Bạn đang đăng nhập bằng <span className="inline-block max-w-full font-medium break-all text-foreground">{email}.</span>
      </p>
      <Button variant="link" size="sm" isLoading={pending} onClick={switchAccount} className="mx-auto mt-1 flex text-sm">
        Đổi tài khoản
      </Button>
    </>
  );
}
