'use client';

import { useId, useState } from 'react';
import { CircleAlert, Tag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Props = {
  code: string | undefined; // mã đang có trên URL
  state: 'checking' | 'applied' | 'invalid' | 'offline';
  onChange: (code: string | undefined) => void;
};

export function CouponField({ code, state, onChange }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(code ?? '');
  const invalid = Boolean(code) && (state === 'invalid' || state === 'offline');

  if (code && !invalid) {
    return (
      <div className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-success-border bg-success-soft py-1 pr-1.5 pl-3 text-sm text-success">
        <span className="flex min-w-0 items-center gap-2" aria-live="polite">
          <Tag className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{state === 'checking' ? 'Đang kiểm tra mã' : 'Đã áp mã'} <b className="font-semibold">{code}</b></span>
        </span>
        <Button type="button" variant="ghost" size="icon-sm" className="shrink-0" onClick={() => onChange(undefined)} aria-label={`Gỡ mã ${code}`}>
          <X aria-hidden />
        </Button>
      </div>
    );
  }

  if (!open && !invalid) {
    return (
      <Button type="button" variant="ghost" className="-my-1 -ml-2 h-10 self-start text-primary" onClick={() => setOpen(true)}>
        <Tag data-icon="inline-start" aria-hidden /> Bạn có mã giảm giá?
      </Button>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const next = draft.trim().toUpperCase();
        if (next) onChange(next);
      }}
    >
      <label htmlFor={id} className="text-sm font-medium text-foreground">Mã giảm giá</label>
      <div className="mt-1.5 flex gap-2">
        <Input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Nhập mã"
          autoComplete="off"
          autoFocus={open}
          aria-invalid={invalid}
          aria-describedby={`${id}-error`}
          className="h-10 min-w-0 flex-1 uppercase placeholder:normal-case"
        />
        <Button type="submit" variant="outline" className="h-10" disabled={!draft.trim()}>Áp dụng</Button>
      </div>
      <p id={`${id}-error`} role="alert" className="text-sm text-danger">
        {invalid && (
          <span className="mt-1.5 flex items-start gap-1.5">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {state === 'offline' ? 'Không thể kiểm tra mã giảm giá. Vui lòng thử lại.' : `Mã ${code} không áp dụng cho khoá này hoặc đã hết hạn.`}
          </span>
        )}
      </p>
    </form>
  );
}
