'use client';

import { useRef, useState } from 'react';
import { UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { AvatarField } from '@/components/shared/avatar-field';
import { saveInfo } from '@/lib/api/instructor-application';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import { BIO_MIN_WORDS, wordCount } from '@/types/instructor-application';
import { StepFooter } from './step-footer';
import { handleStepError, type StepProps, useStepSave } from './step-shared';

type Form = { name: string; headline: string; bio: string; website: string; linkedin: string; github: string };
const LINKS: { key: 'website' | 'linkedin' | 'github'; label: string; placeholder: string }[] = [
  { key: 'website', label: 'Website', placeholder: 'https://…' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' },
  { key: 'github', label: 'GitHub', placeholder: 'https://github.com/username' },
];
const LINK_IN_BIO = /https?:\/\/|\bwww\./i;

// Kiểm như BE để báo ngay dưới ô, khỏi chờ một vòng gửi lên.
function validate(f: Form): Record<string, string> {
  const e: Record<string, string> = {};
  const name = f.name.trim();
  if (name.length < 2 || name.length > 60) e.name = 'Tên hiển thị 2–60 ký tự';
  if (!f.headline.trim()) e.headline = 'Nhập chức danh';
  if (wordCount(f.bio) < BIO_MIN_WORDS) e.bio = `Giới thiệu tối thiểu ${BIO_MIN_WORDS} từ`;
  else if (LINK_IN_BIO.test(f.bio)) e.bio = 'Giới thiệu không được chứa liên kết, vui lòng dùng các ô liên kết bên dưới';
  return e;
}

// Màn 1: phần học viên nhìn thấy. Tên và ảnh ghi thẳng vào tài khoản, phần còn lại vào đơn.
export function ProfileStep({ view, onSaved, onUpdate, registerSave }: StepProps) {
  const initial: Form = {
    name: view.name,
    headline: view.headline ?? '',
    bio: view.bio ?? '',
    website: view.website ?? '',
    linkedin: view.socials.linkedin ?? '',
    github: view.socials.github ?? '',
  };
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [avatarMissing, setAvatarMissing] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { refetch } = authClient.useSession();
  const dirty = (Object.keys(initial) as (keyof Form)[]).some((k) => form[k] !== initial[k]);
  const infoMissing = view.missing.some((m) => m.step === 'info');
  const run = useStepSave(dirty, save, registerSave);
  const words = wordCount(form.bio);
  const set = (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(): Promise<boolean> {
    setSaving(true);
    setErrors({});
    const opt = (s: string) => s.trim() || undefined;
    try {
      const v = await saveInfo({
        name: form.name.trim(),
        headline: form.headline.trim(),
        bio: form.bio.trim(),
        website: opt(form.website),
        socials: { linkedin: opt(form.linkedin), github: opt(form.github) },
      });
      void refetch(); // tên mới lên header
      toast.success('Đã lưu hồ sơ');
      onSaved(v);
      return true;
    } catch (e) {
      handleStepError(e, setErrors, { fields: Object.keys(initial) });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    setAvatarMissing(!view.image);
    const first = Object.keys(found)[0] ?? (view.image ? null : 'avatar');
    if (first) formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
    if (Object.keys(found).length) return;
    // Điền sẵn từ Cài đặt mà chưa lưu vào đơn thì vẫn phải lưu.
    if (dirty || infoMissing) await run();
    else if (view.image) onSaved(view);
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate>
      <div className="flex flex-col gap-8 p-5 sm:p-6">
        <AvatarField
          hasImage={!!view.image}
          onSaved={(image) => onUpdate({ ...view, image, missing: view.missing.filter((m) => m.step !== 'avatar') })}
          onConflict={(e) => handleStepError(e, () => undefined)}
          onUploading={setUploading}
          error={avatarMissing && !view.image ? 'Cần một ảnh hồ sơ rõ mặt' : null}
          label={<FieldLabel htmlFor="avatar">Ảnh hồ sơ</FieldLabel>}
          preview={
            <Avatar className="size-20">
              {view.image && <AvatarImage src={view.image} alt="Ảnh hồ sơ" />}
              <AvatarFallback>
                <UserRound className="size-8 text-muted-foreground" aria-hidden />
              </AvatarFallback>
            </Avatar>
          }
        />

        <FieldGroup>
          <Field data-invalid={!!errors.name || undefined}>
            <FieldLabel htmlFor="name">Tên hiển thị</FieldLabel>
            <Input id="name" maxLength={60} value={form.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby="name-hint" />
            <FieldDescription id="name-hint">Hiển thị trên trang giảng viên và trang khoá học. Có thể khác với tên trên giấy tờ.</FieldDescription>
            {errors.name && <FieldError>{errors.name}</FieldError>}
          </Field>
          <Field data-invalid={!!errors.headline || undefined}>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="headline">Chức danh</FieldLabel>
              <span className="text-xs tabular-nums text-muted-foreground">{form.headline.length}/60</span>
            </div>
            <Input
              id="headline"
              maxLength={60}
              value={form.headline}
              onChange={set('headline')}
              placeholder="Ví dụ: Senior React Developer"
              aria-invalid={!!errors.headline}
            />
            {errors.headline && <FieldError>{errors.headline}</FieldError>}
          </Field>
          <Field data-invalid={!!errors.bio || undefined}>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="bio">Giới thiệu bản thân</FieldLabel>
              <span
                aria-live="polite"
                className={cn('text-xs tabular-nums', words < BIO_MIN_WORDS ? 'text-muted-foreground' : 'text-success')}
              >
                {words < BIO_MIN_WORDS ? `Còn ${BIO_MIN_WORDS - words} từ` : `${words} từ`}
              </span>
            </div>
            <Textarea
              id="bio"
              maxLength={2000}
              value={form.bio}
              onChange={set('bio')}
              aria-invalid={!!errors.bio}
              aria-describedby="bio-hint"
              className="min-h-40"
            />
            <FieldDescription id="bio-hint">
              Tối thiểu {BIO_MIN_WORDS} từ. Nêu kinh nghiệm, chuyên môn và lý do bạn muốn giảng dạy. Không bao gồm liên kết hoặc mã giảm giá.
            </FieldDescription>
            {errors.bio && <FieldError>{errors.bio}</FieldError>}
          </Field>
        </FieldGroup>

        <FieldSet>
          <FieldLegend>Liên kết hồ sơ</FieldLegend>
          <FieldDescription>Không bắt buộc. Liên kết giúp quá trình xét duyệt chuyên môn nhanh hơn.</FieldDescription>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            {LINKS.map((f) => (
              <Field key={f.key} data-invalid={!!errors[f.key] || undefined} className={cn(f.key === 'website' && 'sm:col-span-2')}>
                <FieldLabel htmlFor={f.key}>{f.label}</FieldLabel>
                <Input
                  id={f.key}
                  type="url"
                  value={form[f.key]}
                  onChange={set(f.key)}
                  placeholder={f.placeholder}
                  aria-invalid={!!errors[f.key]}
                />
                {errors[f.key] && <FieldError>{errors[f.key]}</FieldError>}
              </Field>
            ))}
          </FieldGroup>
        </FieldSet>
      </div>
      <StepFooter>
        <Button type="submit" disabled={saving || uploading}>
          {saving ? 'Đang lưu…' : 'Lưu và tiếp tục'}
        </Button>
      </StepFooter>
    </form>
  );
}
