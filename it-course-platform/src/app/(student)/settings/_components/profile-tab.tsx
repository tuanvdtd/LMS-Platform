'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button, buttonVariants } from '@/components/ui/button';
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { AvatarField } from '@/components/shared/avatar-field';
import { SettingsRow as Row } from '@/components/shared/settings-row';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { apiMessage } from '@/lib/api/checkout';
import { getMyProfile, updateMyProfile } from '@/lib/api/profile';
import { authClient } from '@/lib/auth-client';
import { COVER_TONE_LABEL, COVER_TONES, type MyProfile } from '@/types/profile';
import { initials } from '@/lib/initials';

const HEADLINE_MAX = 60;
const BIO_MAX = 2000;
const LINKS = [
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/…' },
  { key: 'github', label: 'GitHub', placeholder: 'https://github.com/…' },
] as const;

// Tab Hồ sơ: nơi duy nhất sửa những gì hiện trên trang cá nhân /u/[id], cho cả học viên lẫn giảng viên.
// Tên lấy từ tài khoản, ở đây chỉ hiển thị. Ảnh chọn là lưu ngay, không chờ nút Lưu thay đổi.
export function ProfileTab() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [form, setForm] = useState<MyProfile | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMyProfile().then(setForm, () => setFailed(true));
  }, []);

  if (failed) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Không thể tải hồ sơ. Vui lòng tải lại trang.</AlertDescription>
      </Alert>
    );
  }
  if (!form || !user) return <ProfileTabSkeleton />;

  const set = (patch: Partial<MyProfile>) => setForm((f) => (f ? { ...f, ...patch } : f));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const { verified, website, socials, ...own } = form;
      // Liên kết chỉ gửi khi đã xác minh: server từ chối (403) nếu tài khoản thường gửi.
      setForm(await updateMyProfile(verified ? { ...own, website, socials } : own));
      toast.success('Đã lưu hồ sơ', { description: 'Thay đổi sẽ hiển thị trên trang cá nhân trong vòng 1 phút.' });
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      {/* Xem trước: đúng dải bìa và khối tên sẽ hiện trên trang cá nhân, đổi ngay khi chọn màu / gõ chức danh. */}
      <div className="overflow-hidden rounded-xl border">
        <div data-cover={form.coverTone} className="h-20" />
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3 px-5 pb-5">
          <Avatar className="-mt-8 size-20 ring-4 ring-background">
            {user.image && <AvatarImage src={user.image} alt="" />}
            <AvatarFallback className="bg-secondary text-2xl font-extrabold text-secondary-foreground">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 basis-40">
            <p className="truncate text-lg font-extrabold text-foreground">{user.name}</p>
            <p className="truncate text-sm text-muted-foreground">{form.headline || 'Chưa có chức danh'}</p>
          </div>
          <Link href={`/u/${user.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Xem trang cá nhân
            <ArrowUpRight data-icon="inline-end" />
          </Link>
        </div>
      </div>

      <div className="mt-2">
        <Row title="Ảnh hồ sơ" hint="Ảnh đại diện của bạn trên Aolumi.">
          <AvatarField hasImage={!!user.image} />
        </Row>

        <Row title="Màu bìa" hint="Màu nền phía trên trang cá nhân.">
          <div role="radiogroup" aria-label="Màu bìa" className="flex flex-wrap gap-3">
            {COVER_TONES.map((tone) => (
              <label key={tone} className="cursor-pointer">
                <input
                  type="radio"
                  name="coverTone"
                  value={tone}
                  checked={form.coverTone === tone}
                  onChange={() => set({ coverTone: tone })}
                  className="peer sr-only"
                />
                <span
                  data-cover={tone}
                  title={COVER_TONE_LABEL[tone]}
                  className="flex size-9 items-center justify-center rounded-full border ring-offset-2 ring-offset-background transition-shadow peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/60"
                >
                  {form.coverTone === tone && <Check className="size-4" aria-hidden />}
                  <span className="sr-only">{COVER_TONE_LABEL[tone]}</span>
                </span>
              </label>
            ))}
          </div>
        </Row>

        <Row title="Chức danh và giới thiệu" hint="Thông tin giới thiệu trên trang cá nhân.">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="headline">Chức danh</FieldLabel>
              <Input
                id="headline"
                value={form.headline ?? ''}
                onChange={(e) => set({ headline: e.target.value })}
                maxLength={HEADLINE_MAX}
                placeholder="Ví dụ: Frontend Engineer · React và TypeScript"
              />
              <FieldDescription>Tối đa {HEADLINE_MAX} ký tự.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="bio">Giới thiệu</FieldLabel>
              <Textarea
                id="bio"
                value={form.bio ?? ''}
                onChange={(e) => set({ bio: e.target.value })}
                maxLength={BIO_MAX}
                rows={6}
                className="min-h-36"
              />
              <FieldDescription className="flex justify-between gap-4">
                <span>Công việc, chuyên môn và lĩnh vực bạn quan tâm. Không bao gồm liên kết.</span>
                <span className="shrink-0 tabular-nums">
                  {(form.bio ?? '').length}/{BIO_MAX}
                </span>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </Row>

        <Row title="Liên kết" hint="Website và mạng xã hội trên trang cá nhân. Liên kết cần bắt đầu bằng http:// hoặc https://.">
          {form.verified ? (
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="website">Website</FieldLabel>
                <Input id="website" type="url" value={form.website ?? ''} onChange={(e) => set({ website: e.target.value })} placeholder="https://" />
              </Field>
              {LINKS.map((l) => (
                <Field key={l.key}>
                  <FieldLabel htmlFor={l.key}>{l.label}</FieldLabel>
                  <Input
                    id={l.key}
                    type="url"
                    value={form.socials[l.key] ?? ''}
                    onChange={(e) => set({ socials: { ...form.socials, [l.key]: e.target.value } })}
                    placeholder={l.placeholder}
                  />
                </Field>
              ))}
            </FieldGroup>
          ) : (
            <p className="text-sm text-muted-foreground">
              Website và mạng xã hội chỉ dành cho giảng viên cao cấp.{' '}
              <Link href="/instructor/verification" className="font-semibold text-primary hover:underline">
                Đăng ký giảng viên cao cấp
              </Link>
            </p>
          )}
        </Row>

        <Row title="Quyền riêng tư" hint="Quản lý thông tin học tập được hiển thị công khai.">
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="learningPublic">Công khai phần học tập</FieldLabel>
              <FieldDescription>
                Cho phép mọi người xem khoá đang học, khoá đã hoàn thành, chứng chỉ và điểm kỹ năng trên trang cá nhân của bạn.
              </FieldDescription>
            </FieldContent>
            <Switch id="learningPublic" checked={form.learningPublic} onCheckedChange={(v) => set({ learningPublic: v })} />
          </Field>
        </Row>

        <Row title="Sở thích học tập" hint="Nghề nghiệp, kỹ năng quan tâm và trình độ, giúp gợi ý khoá học phù hợp.">
          <Link href="/onboarding" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Chỉnh sửa
          </Link>
        </Row>
      </div>

      <div className="sticky bottom-(--tabs-h) flex justify-end bg-background py-4">
        <Button type="submit" disabled={saving} aria-busy={saving}>
          {saving ? 'Đang lưu…' : 'Lưu thay đổi'}
        </Button>
      </div>
    </form>
  );
}

function ProfileTabSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải hồ sơ">
      <Skeleton className="h-[9.5rem] rounded-xl" />
      <div className="mt-2">
        {[14, 9, 56, 36].map((h, i) => (
          <div key={i} className="grid gap-x-10 gap-y-3 border-b py-6 md:grid-cols-[15rem_minmax(0,1fr)]">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="w-full" style={{ height: `${h * 0.25}rem` }} />
          </div>
        ))}
      </div>
    </div>
  );
}
