'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Pencil } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  createModerator,
  listModerators,
  lockModerator,
  type Moderator,
  resendModeratorInvite,
  setModeratorCategories,
  setModeratorContactEmail,
  unlockModerator,
} from '@/lib/api/admin';
import { apiMessage } from '@/lib/api/checkout';
import { fold } from '@/lib/search-highlight';
import type { CategoryNode } from '@/types';

const INVALID_CATEGORY = 'Danh mục không hợp lệ, vui lòng tải lại trang và chọn lại';
const STAFF_DOMAIN = '@staff.aolumi';
const errorCode = (e: unknown) => (axios.isAxiosError(e) ? e.response?.data?.code : undefined);

type FieldErrors = Partial<Record<'name' | 'username' | 'contactEmail', string>>;
// Lỗi 400 theo trường của back-end → { username: 'Tối thiểu 3 ký tự' }.
function fieldErrors(e: unknown): FieldErrors {
  const list = axios.isAxiosError(e) ? (e.response?.data?.errors as { path: string[]; message: string }[] | undefined) : undefined;
  return Object.fromEntries((list ?? []).map((x) => [x.path[0], x.message]));
}

// "Nguyễn Thị Lan" → "nguyen.thi.lan"
const suggestUsername = (name: string) =>
  fold(name)
    .replace(/[^a-z0-9]+/g, '.')
    .slice(0, 30)
    .replace(/^\.+|\.+$/g, '');

export function ModeratorsView({ categories }: { categories: CategoryNode[] }) {
  const [items, setItems] = useState<Moderator[] | null>(null);
  // 'new' = tạo mới; Moderator = sửa danh mục của người đó.
  const [editing, setEditing] = useState<Moderator | 'new' | null>(null);
  const [contactTarget, setContactTarget] = useState<Moderator | null>(null);
  const [lockTarget, setLockTarget] = useState<Moderator | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let stale = false;
    listModerators().then(
      (d) => {
        if (!stale) setItems(d);
      },
      () => {
        if (!stale) toast.error('Không thể tải danh sách');
      },
    );
    return () => {
      stale = true;
    };
  }, []);

  const upsert = (m: Moderator) =>
    setItems((list) => (list?.some((x) => x.id === m.id) ? list.map((x) => (x.id === m.id ? m : x)) : [m, ...(list ?? [])]));

  async function toggleLock(m: Moderator) {
    setBusyId(m.id);
    try {
      upsert(await (m.status === 'locked' ? unlockModerator(m.id) : lockModerator(m.id)));
      toast.success(m.status === 'locked' ? 'Đã mở khoá' : 'Đã khoá tài khoản');
      setLockTarget(null);
    } catch (e) {
      toast.error(apiMessage(e, 'Thao tác thất bại, vui lòng thử lại'));
    } finally {
      setBusyId(null);
    }
  }

  async function resend(m: Moderator) {
    setBusyId(m.id);
    try {
      await resendModeratorInvite(m.id);
      toast.success(`Đã gửi lại thư mời tới ${m.contactEmail}`);
    } catch (e) {
      toast.error(apiMessage(e, 'Không thể gửi thư mời, vui lòng thử lại'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Moderator</h1>
        <Button onClick={() => setEditing('new')}>Thêm moderator</Button>
      </div>

      <section className="rounded-2xl border bg-card p-5">
        {!items ? (
          <Skeleton className="h-40 w-full" />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Chưa có moderator nào.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Moderator</TableHead>
                <TableHead>Email liên hệ</TableHead>
                <TableHead>Danh mục</TableHead>
                <TableHead>Đã duyệt</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <div className="font-medium">{m.name}</div>
                    <div className="text-xs text-muted-foreground">{m.email}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {m.contactEmail}
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Đổi email liên hệ của ${m.name}`}
                        title="Đổi email liên hệ"
                        disabled={busyId === m.id}
                        onClick={() => setContactTarget(m)}
                      >
                        <Pencil />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <div className="flex items-center gap-1">
                      {m.categories.length === 0 ? (
                        <span className="text-muted-foreground">Chưa gán</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {m.categories.map((c) => (
                            <Badge key={c.id} variant="outline">
                              {c.name}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Sửa danh mục của ${m.name}`}
                        title="Sửa danh mục"
                        disabled={busyId === m.id}
                        onClick={() => setEditing(m)}
                      >
                        <Pencil />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono">{m.reviewedCount}</TableCell>
                  <TableCell>
                    <Badge variant={m.status === 'locked' ? 'destructive' : 'secondary'}>
                      {m.status === 'locked' ? 'Đã khoá' : 'Hoạt động'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" disabled={busyId === m.id} onClick={() => resend(m)}>
                        Gửi lại thư mời
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className={m.status === 'locked' ? undefined : 'border-destructive/40 text-destructive hover:text-destructive'}
                        disabled={busyId === m.id}
                        onClick={() => setLockTarget(m)}
                      >
                        {m.status === 'locked' ? 'Mở khoá' : 'Khoá'}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      {editing && (
        <ModeratorDialog
          key={editing === 'new' ? 'new' : editing.id}
          target={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={(m) => {
            upsert(m);
            setEditing(null);
          }}
        />
      )}

      {contactTarget && (
        <ContactEmailDialog
          key={contactTarget.id}
          target={contactTarget}
          onClose={() => setContactTarget(null)}
          onSaved={(m) => {
            upsert(m);
            setContactTarget(null);
          }}
        />
      )}

      <AlertDialog open={!!lockTarget} onOpenChange={(o) => !o && setLockTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {lockTarget?.status === 'locked' ? 'Mở khoá' : 'Khoá'} tài khoản {lockTarget?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {lockTarget?.status === 'locked'
                ? 'Moderator có thể đăng nhập trở lại.'
                : 'Moderator sẽ bị đăng xuất ngay và không thể đăng nhập cho đến khi được mở khoá.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={!!busyId}>Huỷ</AlertDialogCancel>
            <AlertDialogAction disabled={!!busyId} onClick={() => lockTarget && toggleLock(lockTarget)}>
              {lockTarget?.status === 'locked' ? 'Mở khoá' : 'Khoá'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ContactEmailDialog({ target, onClose, onSaved }: { target: Moderator; onClose: () => void; onSaved: (m: Moderator) => void }) {
  const [value, setValue] = useState(target.contactEmail);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      onSaved(await setModeratorContactEmail(target.id, value.trim()));
      toast.success('Đã đổi email liên hệ');
    } catch (err) {
      setError(fieldErrors(err).contactEmail ?? 'Không thể đổi email liên hệ, vui lòng thử lại');
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent>
        <form onSubmit={save} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Đổi email liên hệ</DialogTitle>
            <DialogDescription>{target.name}</DialogDescription>
          </DialogHeader>
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="contact-email">Email liên hệ</FieldLabel>
            <Input
              id="contact-email"
              type="email"
              required
              value={value}
              aria-invalid={!!error}
              aria-describedby={error ? 'contact-email-error' : undefined}
              onChange={(e) => {
                setValue(e.target.value);
                setError(null);
              }}
            />
            <FieldError id="contact-email-error">{error}</FieldError>
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
              Huỷ
            </Button>
            <Button type="submit" isLoading={saving} disabled={!value.trim() || value.trim() === target.contactEmail}>
              Lưu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Dùng chung cho tạo mới (đủ các ô) và sửa danh mục (chỉ danh mục).
function ModeratorDialog({
  target,
  categories,
  onClose,
  onSaved,
}: {
  target: Moderator | 'new';
  categories: CategoryNode[];
  onClose: () => void;
  onSaved: (m: Moderator) => void;
}) {
  const isNew = target === 'new';
  const [name, setName] = useState('');
  // null = chưa sửa tay → theo gợi ý từ tên.
  const [typedUsername, setTypedUsername] = useState<string | null>(null);
  const username = typedUsername ?? suggestUsername(name);
  const [contactEmail, setContactEmail] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const clearError = (field: keyof FieldErrors) => setErrors((prev) => ({ ...prev, [field]: undefined }));
  const [selected, setSelected] = useState<string[]>(isNew ? [] : target.categories.map((c) => c.id));
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const m = isNew
        ? await createModerator({ name: name.trim(), username: username.trim(), contactEmail: contactEmail.trim(), categoryIds: selected })
        : await setModeratorCategories(target.id, selected);
      toast.success(isNew ? `Đã tạo tài khoản và gửi thư mời tới ${m.contactEmail}` : 'Đã cập nhật danh mục');
      onSaved(m);
    } catch (err) {
      const code = errorCode(err);
      const byField = fieldErrors(err);
      if (code === 'USERNAME_TAKEN') setErrors({ username: 'Tên đăng nhập này đã được sử dụng' });
      else if (byField.name || byField.username || byField.contactEmail) setErrors(byField);
      else toast.error(code === 'INVALID_CATEGORY' ? INVALID_CATEGORY : apiMessage(err, 'Lưu thất bại, vui lòng thử lại'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent>
        <form onSubmit={save} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{isNew ? 'Thêm moderator' : 'Sửa danh mục'}</DialogTitle>
            {!isNew && <DialogDescription>Chọn các danh mục {target.name} được duyệt.</DialogDescription>}
          </DialogHeader>

          {isNew && (
            <>
              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="mod-name">Tên</FieldLabel>
                <Input
                  id="mod-name"
                  required
                  maxLength={100}
                  value={name}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'mod-name-error' : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearError('name');
                    if (typedUsername === null) clearError('username');
                  }}
                />
                <FieldError id="mod-name-error">{errors.name}</FieldError>
              </Field>
              <Field data-invalid={!!errors.username}>
                <FieldLabel htmlFor="mod-username">Tên đăng nhập</FieldLabel>
                <div className="flex overflow-hidden rounded-md border border-input bg-muted transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20">
                  <Input
                    id="mod-username"
                    required
                    maxLength={30}
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    className="h-8.5 rounded-none border-0 focus-visible:ring-0 aria-invalid:ring-0"
                    value={username}
                    aria-invalid={!!errors.username}
                    aria-describedby={errors.username ? 'mod-username-suffix mod-username-error' : 'mod-username-suffix'}
                    onChange={(e) => {
                      setTypedUsername(e.target.value.toLowerCase());
                      clearError('username');
                    }}
                  />
                  <span id="mod-username-suffix" className="flex shrink-0 items-center border-l px-3 text-sm text-muted-foreground">
                    {STAFF_DOMAIN}
                  </span>
                </div>
                <FieldError id="mod-username-error">{errors.username}</FieldError>
              </Field>
              <Field data-invalid={!!errors.contactEmail}>
                <FieldLabel htmlFor="mod-contact">Email liên hệ</FieldLabel>
                <Input
                  id="mod-contact"
                  type="email"
                  required
                  value={contactEmail}
                  aria-invalid={!!errors.contactEmail}
                  aria-describedby={errors.contactEmail ? 'mod-contact-error' : undefined}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    clearError('contactEmail');
                  }}
                />
                <FieldError id="mod-contact-error">{errors.contactEmail}</FieldError>
              </Field>
            </>
          )}

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Danh mục cấp 1</legend>
            {categories.length === 0 ? (
              <p className="text-sm text-muted-foreground">Không thể tải danh mục</p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {categories.map((c) => (
                  <div key={c.id} className="flex items-center gap-2">
                    <Checkbox
                      id={`mod-cat-${c.id}`}
                      checked={selected.includes(c.id)}
                      onCheckedChange={(v) => setSelected((s) => (v === true ? [...s, c.id] : s.filter((id) => id !== c.id)))}
                    />
                    <Label htmlFor={`mod-cat-${c.id}`} className="font-normal">
                      {c.name}
                    </Label>
                  </div>
                ))}
              </div>
            )}
          </fieldset>

          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
              Huỷ
            </Button>
            <Button type="submit" isLoading={saving} disabled={isNew && (!name.trim() || !username.trim() || !contactEmail.trim())}>
              {isNew ? 'Tạo và gửi thư mời' : 'Lưu'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
