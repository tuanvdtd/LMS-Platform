'use client';
// src/components/shared/avatar-field.tsx — Nút chọn ảnh hồ sơ: kiểm file, tải lên, lưu ngay. Dùng ở Cài đặt và đơn giảng viên cao cấp.

import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { buttonVariants } from '@/components/ui/button';
import { Field, FieldDescription, FieldError } from '@/components/ui/field';
import { apiMessage } from '@/lib/api/checkout';
import { saveMyAvatar } from '@/lib/api/profile';
import { authClient } from '@/lib/auth-client';
import { uploadAvatar, uploadErrorMessage } from '@/lib/upload';
import { cn } from '@/lib/utils';
import { AVATAR_MAX_BYTES, AVATAR_TYPES } from '@/types/instructor-application';

export function AvatarField({
  hasImage,
  onSaved,
  onConflict,
  onUploading,
  error: outerError,
  label,
  preview,
}: {
  hasImage: boolean;
  onSaved?: (image: string) => void;
  /** Server trả 409; không truyền thì hiện câu báo của server dưới nút. */
  onConflict?: (e: unknown) => void;
  onUploading?: (busy: boolean) => void;
  /** Lỗi từ form chứa nó, ví dụ bắt buộc có ảnh. */
  error?: string | null;
  label?: React.ReactNode;
  preview?: React.ReactNode;
}) {
  const [uploading, setUploading] = useState(false);
  const [ownError, setOwnError] = useState<string | null>(null);
  const { refetch } = authClient.useSession();
  const error = ownError ?? outerError;

  async function pick(file: File | undefined) {
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) return setOwnError('Chỉ nhận ảnh JPG, PNG hoặc WebP');
    if (file.size > AVATAR_MAX_BYTES) return setOwnError('Ảnh tối đa 5 MB');
    setUploading(true);
    onUploading?.(true);
    setOwnError(null);
    try {
      const { image } = await saveMyAvatar(await uploadAvatar(file));
      onSaved?.(image);
      void refetch(); // ảnh mới lên header
      toast.success('Đã lưu ảnh hồ sơ');
    } catch (err) {
      if (!axios.isAxiosError(err) || err.response?.status !== 409) setOwnError(uploadErrorMessage(err));
      else if (onConflict) onConflict(err);
      else setOwnError(apiMessage(err));
    } finally {
      setUploading(false);
      onUploading?.(false);
    }
  }

  return (
    <Field data-invalid={!!error || undefined}>
      {label}
      <div className="flex items-center gap-4">
        {preview}
        <div className="flex flex-col items-start gap-1.5">
          {/* Input ẩn nằm trong label nên vòng focus phải vẽ lên label */}
          <label
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'cursor-pointer has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
              uploading && 'pointer-events-none opacity-50',
            )}
          >
            <input
              id="avatar"
              type="file"
              accept={AVATAR_TYPES.join(',')}
              className="sr-only"
              disabled={uploading}
              aria-describedby="avatar-hint"
              aria-invalid={!!error}
              onChange={(e) => {
                void pick(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            {uploading ? 'Đang tải lên…' : hasImage ? 'Đổi ảnh' : 'Chọn ảnh'}
          </label>
          <FieldDescription id="avatar-hint">Ảnh rõ khuôn mặt, định dạng JPG, PNG hoặc WebP. Kích thước tối thiểu 200×200 px, dung lượng tối đa 5 MB.</FieldDescription>
        </div>
      </div>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}
