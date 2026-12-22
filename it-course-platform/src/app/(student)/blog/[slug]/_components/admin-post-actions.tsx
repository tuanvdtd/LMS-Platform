'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { RejectDialog } from '@/app/admin/_components/review-ui';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { apiMessage } from '@/lib/api/checkout';
import { adminRemovePost } from '@/lib/api/my-posts';
import { isStaff } from '@/lib/instructor-role';
import { POST_REMOVE_PRESETS } from '@/types/report';

// Nút "Gỡ bài" trên trang đọc, chỉ admin và moderator thấy. Tác giả thấy lý do ở "Bài viết của tôi" và không tự xuất bản lại được.
export function AdminPostActions({ postId }: { postId: string }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!isStaff(session?.user)) return null;

  async function remove(reason: string) {
    setBusy(true);
    try {
      await adminRemovePost(postId, reason);
      toast.success('Đã gỡ bài', { description: 'Thay đổi có hiệu lực trong vòng 1 phút.' });
      router.push('/blog');
    } catch (err) {
      toast.error(apiMessage(err));
      setBusy(false);
    }
  }

  return (
    <div>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <EyeOff data-icon="inline-start" />
        Gỡ bài
      </Button>
      <RejectDialog
        open={open}
        onOpenChange={setOpen}
        title="Gỡ bài viết này?"
        description="Bài viết sẽ không còn hiển thị công khai. Tác giả nhận được lý do và không thể tự xuất bản lại. Quản trị viên có thể khôi phục bài về bản nháp."
        presets={POST_REMOVE_PRESETS}
        max={500}
        busy={busy}
        onConfirm={remove}
        reasonLabel="Lý do gỡ bài"
        placeholder="Tác giả sẽ đọc lý do này."
        confirmLabel="Gỡ bài"
      />
    </div>
  );
}
