'use client';

import { useEffect, useRef, useState } from 'react';
import { preload } from 'react-dom';
import { Check, Clock, CornerDownLeft, X } from 'lucide-react';
import { Markdown } from '@/components/markdown';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { formatClock, hasCode, shortOptions } from '@/lib/skills';
import { cn } from '@/lib/utils';
import type { AttemptState } from '@/types/skills';
import { CODE_TEXT } from './code-text';
import { ProgressTrail } from './progress-trail';
import { useCountdown } from './use-countdown';

type QuestionState = Extract<AttemptState, { state: 'question' }>;

const LOW_MS = 2 * 60_000;

// Đổi đề (kể cả câu được sửa giữa chừng) → key đổi → mount lại, xoá lựa chọn cũ.
const questionKey = (s: QuestionState) => s.question.id + s.question.options.map((o) => o.id).join();

export function AssessmentRunner({
  state,
  offsetMs,
  busy,
  onAnswer,
  onLeave,
  expireFailed,
  onExpire,
}: {
  state: QuestionState;
  offsetMs: number;
  busy: boolean;
  onAnswer: (optionIds: string[]) => void;
  onLeave: () => void;
  expireFailed: boolean;
  onExpire: () => void;
}) {
  const msLeft = useCountdown(Date.parse(state.deadlineAt), offsetMs);
  const expired = msLeft <= 0;
  const low = !expired && msLeft < LOW_MS;
  const [leaving, setLeaving] = useState(false);
  const stay = useRef<HTMLButtonElement>(null);

  // Hết giờ → để cha lấy kết quả (cha tự thử lại nếu server chưa chốt).
  const expireRef = useRef(onExpire);
  useEffect(() => { expireRef.current = onExpire; });
  useEffect(() => { if (expired) expireRef.current(); }, [expired]);

  // Tải sẵn cảnh Lumi của màn kết quả để khung hình không trống lúc vừa nộp xong.
  const last = state.position === state.total;
  useEffect(() => {
    if (!last) return;
    preload('/rive/lumi.riv', { as: 'fetch', crossOrigin: 'anonymous' });
    void import('@/components/shared/lumi-moment');
  }, [last]);

  // Cho trình đọc màn hình: chuỗi chỉ đổi đúng 2 lần (mốc 5 phút, 1 phút).
  // Chỉ báo mốc đồng hồ vừa đi qua lúc đang mở (vào lại khi còn 3:00 thì không báo "Còn 5 phút").
  const [startLeft] = useState(msLeft);
  const announce =
    msLeft <= 0 ? ''
      : msLeft <= 60_000 ? (startLeft > 60_000 ? 'Còn 1 phút' : '')
        : msLeft <= 5 * 60_000 ? (startLeft > 5 * 60_000 ? 'Còn 5 phút' : '')
          : '';

  return (
    <div data-focus-mode className="fixed inset-0 z-40 flex flex-col bg-primary-soft">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-card px-3 sm:px-5">
        <Button variant="ghost" size="icon" className="size-11" aria-label="Rời bài đánh giá" onClick={() => setLeaving(true)}><X aria-hidden /></Button>
        <p className="min-w-0 flex-1 truncate font-semibold text-foreground"><span className="max-sm:hidden">Đánh giá kỹ năng </span>{state.topic.name}</p>
        <p className="shrink-0 text-sm text-muted-foreground"><span className="max-sm:sr-only">Câu </span><span className="font-semibold text-foreground">{state.position}</span>/{state.total}</p>
        <p
          role="timer"
          aria-label="Thời gian còn lại"
          className={cn('flex shrink-0 items-center gap-1.5 rounded-full border bg-card px-3 py-1 font-mono text-sm font-semibold text-foreground', low && 'border-warning bg-warning-soft')}
        >
          <Clock className={cn('size-4', low && 'text-warning')} aria-hidden />
          {formatClock(msLeft)}
          {low && <span className="font-sans text-xs max-sm:sr-only">Sắp hết giờ</span>}
        </p>
        <p aria-live="polite" className="sr-only">{announce}</p>
      </header>

      <Question key={questionKey(state)} state={state} busy={busy} expired={expired} expireFailed={expireFailed} onAnswer={onAnswer} onExpire={onExpire} />
      <ProgressTrail done={state.position - 1} total={state.total} />

      <AlertDialog open={leaving && !expired} onOpenChange={setLeaving}>
        <AlertDialogContent initialFocus={stay}>
          <AlertDialogHeader>
            <AlertDialogTitle>Rời bài đánh giá?</AlertDialogTitle>
            <AlertDialogDescription>
              Thời gian vẫn tiếp tục chạy, hiện còn {formatClock(msLeft)}. Bạn có thể quay lại làm tiếp câu {state.position} trước khi hết giờ.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={onLeave}>Rời bài</AlertDialogCancel>
            <AlertDialogAction ref={stay} onClick={() => setLeaving(false)}>Tiếp tục làm bài</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Question({
  state,
  busy,
  expired,
  expireFailed,
  onAnswer,
  onExpire,
}: {
  state: QuestionState;
  busy: boolean;
  expired: boolean;
  expireFailed: boolean;
  onAnswer: (optionIds: string[]) => void;
  onExpire: () => void;
}) {
  const q = state.question;
  const multi = q.type === 'multiple_choice';
  const code = hasCode(q.stem);
  const [selected, setSelected] = useState<string[]>([]);
  const [skipping, setSkipping] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const card = useRef<HTMLElement>(null);
  const locked = busy || expired;

  // Focus về câu mới (nút vừa bấm đã unmount); không cuộn, để mép trên của thẻ không dính vào thanh đầu trang.
  useEffect(() => { card.current?.focus({ preventScroll: true }); }, []);

  // Phím 1–9 chọn đáp án và đưa tiêu điểm tới đó, để Enter nộp luôn qua form.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('[role=alertdialog]')) return;
      const input = form.current?.querySelectorAll<HTMLInputElement>('input[name=answer]:enabled')[Number(e.key) - 1];
      if (!input) return;
      e.preventDefault();
      input.focus();
      input.click();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function toggle(id: string) {
    if (locked) return;
    setSelected((cur) => (!multi ? [id] : cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }

  function send(ids: string[]) {
    if (locked) return;
    setSkipping(ids.length === 0);
    onAnswer(ids);
  }

  return (
    <form ref={form} onSubmit={(e) => { e.preventDefault(); if (selected.length) send(selected); }} className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-6 sm:pb-5">
        <main
          ref={card}
          tabIndex={-1}
          aria-label={`Câu ${state.position}`}
          className={cn(
            'm-auto w-full rounded-2xl bg-card p-5 shadow-lg outline-none animate-in duration-300 ease-out fade-in-0 slide-in-from-bottom-3 motion-reduce:animate-none sm:p-6',
            code ? 'grid max-w-6xl items-center gap-x-8 gap-y-6 lg:grid-cols-[1.15fr_1fr]' : 'flex max-w-3xl flex-col gap-5',
          )}
        >
          <Markdown
            className={cn(
              'min-w-0 leading-relaxed! text-foreground [&_pre]:mt-4! [&_pre]:p-4!',
              CODE_TEXT,
              code ? 'text-lg!' : 'text-xl! font-semibold sm:text-2xl! [&_code]:text-[0.9em]!',
            )}
          >
            {q.stem}
          </Markdown>
          {/* Đang gửi thì không disabled: ô bị disabled mất tiêu điểm, gửi lỗi xong bấm Enter không nộp lại được. */}
          <fieldset disabled={expired} className="min-w-0">
            <legend className="mb-3 text-sm font-medium text-muted-foreground">{multi ? 'Chọn tất cả đáp án đúng' : 'Chọn một đáp án'}</legend>
            <div className={cn('grid gap-2.5', !code && shortOptions(q.options) && 'sm:grid-cols-2')}>
              {q.options.map((opt, i) => {
                const on = selected.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={cn(
                      'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border bg-card px-4 py-2 transition-colors duration-150 has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                      on ? 'border-primary bg-primary-soft ring-1 ring-primary' : 'border-input hover:bg-secondary',
                      locked && 'cursor-default opacity-70',
                    )}
                  >
                    <input type={multi ? 'checkbox' : 'radio'} name="answer" checked={on} onChange={() => toggle(opt.id)} className="sr-only" />
                    <span
                      aria-hidden
                      className={cn(
                        'grid size-7 shrink-0 place-items-center border text-sm font-semibold',
                        multi ? 'rounded-md' : 'rounded-full',
                        on ? 'border-primary bg-primary text-primary-foreground' : 'border-input text-muted-foreground',
                      )}
                    >
                      {on ? <Check className="size-4" strokeWidth={3} /> : i < 9 ? i + 1 : null}
                    </span>
                    <Markdown className={cn('min-w-0 flex-1 text-base! text-foreground [&_:not(pre)>code]:bg-transparent! [&_:not(pre)>code]:p-0! [&_code]:break-words', CODE_TEXT)}>
                      {opt.content}
                    </Markdown>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </main>
      </div>

      {/* row-reverse: Tab từ đáp án tới "Trả lời" trước "Tôi không biết". */}
      <div className="mx-auto flex min-h-14 w-full max-w-3xl shrink-0 flex-row-reverse items-center justify-between gap-3 px-3 pb-3 sm:px-6">
        {expired ? (
          expireFailed ? (
            <div role="alert" className="flex flex-1 flex-wrap items-center justify-between gap-3 text-sm text-foreground">
              Đã hết giờ. Không thể tải kết quả, vui lòng thử lại.
              <Button type="button" variant="outline" size="lg" onClick={onExpire}>Thử lại</Button>
            </div>
          ) : (
            <p role="status" className="flex-1 text-center text-sm text-secondary-foreground">Đã hết giờ, đang tính kết quả…</p>
          )
        ) : (
          <>
            <Button type="submit" size="lg" className="min-w-40" disabled={!selected.length || (busy && skipping)} isLoading={busy && !skipping}>
              {state.position === state.total ? 'Nộp bài' : 'Trả lời'}
              <CornerDownLeft data-icon="inline-end" className="opacity-70 max-sm:hidden" aria-hidden />
            </Button>
            <Button type="button" variant="ghost" size="lg" className="px-4 text-secondary-foreground hover:bg-card" disabled={busy && !skipping} isLoading={busy && skipping} onClick={() => send([])}>
              Tôi không biết
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
