'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { RemovalsFooter, RemovalsStatus, TYPE_LABEL, useRemovals } from '@/app/admin/_components/author-record';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { formatDate, LOCK_DURATION_LABEL, LOCK_REASON_MAX, LOCK_REASON_MIN } from '@/lib/admin-users';
import { lockUser } from '@/lib/api/admin';
import { apiMessage } from '@/lib/api/checkout';
import type { AdminUserDetail, LockDuration } from '@/types/admin';
import type { Removal } from '@/types/report';

const DURATIONS = Object.keys(LOCK_DURATION_LABEL) as LockDuration[];
const TOO_SHORT = `Lý do tối thiểu ${LOCK_REASON_MIN} ký tự`;

export function LockDialog({
  user,
  onClose,
  onLocked,
  evidence,
}: {
  user: { id: string; name: string } | null;
  onClose: () => void;
  onLocked: (u: AdminUserDetail) => void;
  evidence?: { required: boolean; preselect?: Removal[] };
}) {
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState<LockDuration>('7d');
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [picked, setPicked] = useState<Removal[] | null>(null);
  const [page, setPage] = useState(1);
  const list = useRemovals(user?.id ?? '', page, !!user && !!evidence);

  const selected = picked ?? evidence?.preselect ?? [];
  const hasList = !!evidence && (list.error || !list.data || list.data.total > 0);
  const needEvidence = !!evidence?.required && selected.length === 0;
  const toggle = (r: Removal, on: boolean) =>
    setPicked(on ? [...selected, r] : selected.filter((x) => x.targetId !== r.targetId));

  const tooShort = reason.trim().length < LOCK_REASON_MIN;
  const error = serverError ?? (touched && tooShort ? TOO_SHORT : null);

  function close() {
    if (saving) return;
    setReason('');
    setDuration('7d');
    setTouched(false);
    setServerError(null);
    setPicked(null);
    setPage(1);
    onClose();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setTouched(true);
    if (tooShort || needEvidence) return;
    setSaving(true);
    setServerError(null);
    try {
      const res = await lockUser(user.id, {
        reason: reason.trim(),
        duration,
        ...(evidence && { evidence: selected.map(({ targetType, targetId }) => ({ targetType, targetId })) }),
      });
      toast.success('Đã khoá tài khoản');
      setReason('');
      setDuration('7d');
      setTouched(false);
      setPicked(null);
      setPage(1);
      onLocked(res);
    } catch (err) {
      setServerError(apiMessage(err, 'Không thể khoá tài khoản, vui lòng thử lại'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={!!user} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[minmax(0,1fr)]">
        <form onSubmit={submit} className="flex min-h-0 flex-col gap-4" noValidate>
          <DialogHeader>
            <DialogTitle>Khoá tài khoản {user?.name}</DialogTitle>
            <DialogDescription className="sr-only">Nhập lý do và thời hạn khoá.</DialogDescription>
          </DialogHeader>

          <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-0.5 py-0.5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lock-reason">Lý do</Label>
            <Textarea
              id="lock-reason"
              value={reason}
              maxLength={LOCK_REASON_MAX}
              rows={4}
              onChange={(e) => {
                setReason(e.target.value);
                setServerError(null);
              }}
              onBlur={() => setTouched(true)}
              aria-invalid={!!error}
              aria-describedby="lock-reason-hint"
              disabled={saving}
            />
            <div className="flex justify-between gap-3 text-xs">
              <span id="lock-reason-hint" className={error ? 'text-destructive' : 'text-muted-foreground'} role={error ? 'alert' : undefined}>
                {error ?? 'Người dùng sẽ thấy lý do này trong email'}
              </span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                {reason.length}/{LOCK_REASON_MAX}
              </span>
            </div>
          </div>

          {hasList && (
            <fieldset className="flex flex-col gap-2" aria-describedby="lock-evidence-hint">
              <legend className="text-sm font-medium">Căn cứ: nội dung đã bị gỡ</legend>
              <RemovalsStatus
                error={list.error}
                empty={!!list.data && list.data.items.length === 0}
                onRetry={list.reload}
                onFirst={() => setPage(1)}
              />
              {list.data && list.data.items.length > 0 && (
                <>
                  <ul className={list.loading ? 'flex flex-col gap-1 opacity-60 transition-opacity' : 'flex flex-col gap-1'} aria-busy={list.loading}>
                    {list.data.items.map((r) => (
                      <li key={r.targetId}>
                        <Label htmlFor={`lock-ev-${r.targetId}`} className="items-start gap-2 py-1 font-normal">
                          <Checkbox
                            id={`lock-ev-${r.targetId}`}
                            className="mt-0.5"
                            checked={selected.some((x) => x.targetId === r.targetId)}
                            onCheckedChange={(on) => toggle(r, on)}
                            disabled={saving}
                          />
                          <span className="flex min-w-0 flex-col">
                            <span className="[overflow-wrap:anywhere]">{r.title}</span>
                            <span className="text-xs text-muted-foreground">
                              {TYPE_LABEL[r.targetType]} · gỡ {formatDate(r.removedAt)}
                            </span>
                          </span>
                        </Label>
                      </li>
                    ))}
                  </ul>
                  <RemovalsFooter page={page} pages={list.pages} total={list.data.total} onPage={setPage} />
                </>
              )}
              <p id="lock-evidence-hint" className={needEvidence && touched ? 'text-xs text-destructive' : 'text-xs text-muted-foreground'}>
                {selected.length > 0
                  ? `Đã chọn ${selected.length} nội dung`
                  : evidence?.required
                    ? 'Chọn ít nhất một nội dung làm căn cứ'
                    : 'Không bắt buộc'}
              </p>
            </fieldset>
          )}

          <div className="flex flex-col gap-2">
            <Label id="lock-duration-label">Thời hạn</Label>
            <RadioGroup
              aria-labelledby="lock-duration-label"
              value={duration}
              onValueChange={(v) => setDuration(v as LockDuration)}
              className="flex flex-row flex-wrap gap-4"
              disabled={saving}
            >
              {DURATIONS.map((d) => (
                <Label key={d} htmlFor={`lock-d-${d}`} className="gap-2 font-normal">
                  <RadioGroupItem id={`lock-d-${d}`} value={d} />
                  {LOCK_DURATION_LABEL[d]}
                </Label>
              ))}
            </RadioGroup>
          </div>

          <p className="text-sm text-muted-foreground">
            Người dùng sẽ bị đăng xuất khỏi mọi thiết bị, không thể đăng nhập cho đến khi hết hạn hoặc được mở khoá, và nhận email nêu lý do. Các khoá học đang bán (nếu là giảng viên) không bị ảnh hưởng.
          </p>

          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={close} disabled={saving}>
              Huỷ
            </Button>
            <Button type="submit" variant="destructive" disabled={saving || needEvidence} aria-describedby={needEvidence ? 'lock-evidence-hint' : undefined}>
              {saving ? 'Đang khoá…' : 'Khoá tài khoản'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
