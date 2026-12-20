'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { RejectDialog } from '@/app/admin/_components/review-ui';
import { Button } from '@/components/ui/button';
import { apiMessage } from '@/lib/api/checkout';
import { adminRemoveCourse } from '@/lib/api/reports';
import { authClient } from '@/lib/auth-client';
import { isAdmin } from '@/lib/instructor-role';
import { COURSE_REMOVE_PRESETS } from '@/types/report';

export function AdminCourseActions({ courseId }: { courseId: string }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!isAdmin(session?.user)) return null;

  async function remove(reason: string) {
    setBusy(true);
    try {
      await adminRemoveCourse(courseId, reason);
      toast.success('Đã gỡ khoá học', { description: 'Thay đổi có hiệu lực trong vòng 1 phút.' });
      router.push('/admin/reports?tab=removed&type=course');
    } catch (err) {
      toast.error(apiMessage(err));
      setBusy(false);
    }
  }

  return (
    <div>
      <Button
        variant="outline"
        size="sm"
        className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
        onClick={() => setOpen(true)}
      >
        <EyeOff data-icon="inline-start" />
        Gỡ khoá học
      </Button>
      <RejectDialog
        open={open}
        onOpenChange={setOpen}
        title="Gỡ khoá học này?"
        description="Khoá học sẽ ngừng bán và không còn hiển thị trong danh mục. Học viên đã ghi danh vẫn tiếp tục học. Giảng viên nhận được lý do để chỉnh sửa và gửi duyệt lại."
        presets={COURSE_REMOVE_PRESETS}
        max={500}
        busy={busy}
        onConfirm={remove}
        reasonLabel="Lý do gỡ khoá"
        placeholder="Lý do này được gửi đến giảng viên."
        confirmLabel="Gỡ khoá học"
      />
    </div>
  );
}
