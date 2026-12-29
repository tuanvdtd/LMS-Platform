'use client';

import { PAGE_TITLE } from '@/components/layout/instructor-page';
import axios from 'axios';
import { CircleAlert } from 'lucide-react';
import type { FieldValues, Path, UseFormHandleSubmit, UseFormSetError } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    // pb-2: tiêu đề trang cách nội dung 32px, xa hơn khoảng cách giữa các card (20px) để đọc ra hai tầng
    <div className="flex flex-col gap-1.5 pb-2">
      <h1 className={PAGE_TITLE}>{title}</h1>
      <p className="max-w-2xl text-sm/relaxed text-muted-foreground">{description}</p>
    </div>
  );
}

// Thanh lưu dính đáy, chỉ hiện khi form có thay đổi (không autosave, Lưu chỉ bật khi có thay đổi).
export function SaveBar({
  isDirty,
  isSubmitting,
  locked,
  onDiscard,
}: {
  isDirty: boolean;
  isSubmitting: boolean;
  locked: boolean;
  onDiscard: () => void;
}) {
  if (!isDirty || locked) return null;
  return (
    <div className="sticky bottom-4 z-10 flex items-center gap-3 rounded-xl bg-ink py-2.5 pr-2.5 pl-4 text-ink-foreground shadow-xl">
      <span className="size-2 shrink-0 rounded-full bg-brand-accent" aria-hidden />
      <span className="flex-1 text-sm">Bạn có thay đổi chưa lưu</span>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-ink-foreground hover:bg-ink-hover hover:text-white"
        disabled={isSubmitting}
        onClick={onDiscard}
      >
        Huỷ thay đổi
      </Button>
      <Button type="submit" size="sm" disabled={isSubmitting}>
        {isSubmitting ? 'Đang lưu…' : 'Lưu'}
      </Button>
    </div>
  );
}

// Dấu cạnh tên tab: có lỗi (đỏ) hoặc có thay đổi chưa lưu (chấm cam).
export function TabMark({ dirty, error = false }: { dirty: boolean; error?: boolean }) {
  if (error) {
    return (
      <>
        <CircleAlert className="text-destructive" aria-hidden />
        <span className="sr-only">(có lỗi)</span>
      </>
    );
  }
  if (!dirty) return null;
  return (
    <>
      <span className="size-2 rounded-full bg-brand-accent" aria-hidden />
      <span className="sr-only">(chưa lưu)</span>
    </>
  );
}

// Hàm lưu cho dialog "Lưu & tiếp tục": chạy validate + onSubmit, trả true nếu lưu xong.
export function submitToPromise<T extends FieldValues>(
  handleSubmit: UseFormHandleSubmit<T>,
  onSubmit: (values: T) => Promise<boolean>,
) {
  return () =>
    new Promise<boolean>((resolve) => {
      void handleSubmit(
        async (values) => resolve(await onSubmit(values)),
        () => resolve(false),
      )();
    });
}

type ApiFieldError = { path: string[]; message: string };

// Lỗi khi lưu: 400 → lỗi dưới từng ô theo path; 409 COURSE_LOCKED → khoá form;
// còn lại (mạng/500/400 không có path) → toast, giữ nguyên dữ liệu form.
// toField đổi path API → tên field của form (mặc định nối bằng dấu chấm).
export function applySaveError<T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
  onLocked: () => void,
  toField: (path: string[]) => string = (path) => path.join('.'),
) {
  const res = axios.isAxiosError(err) ? err.response : undefined;
  if (res?.status === 409 && res.data?.code === 'COURSE_LOCKED') {
    onLocked();
    return;
  }
  const errors = res?.status === 400 ? (res.data?.errors as ApiFieldError[] | undefined) : undefined;
  if (errors?.length && errors.every((e) => e.path.length > 0)) {
    for (const e of errors) setError(toField(e.path) as Path<T>, { message: e.message });
    return;
  }
  toast.error((res?.status === 409 && res.data?.message) || 'Lưu thất bại, vui lòng thử lại');
}
