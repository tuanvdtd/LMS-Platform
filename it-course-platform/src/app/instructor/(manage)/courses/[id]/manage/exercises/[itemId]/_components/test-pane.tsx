'use client';

import { Controller, useFieldArray, useWatch, type UseFormReturn } from 'react-hook-form';
import { Check, CircleAlert, EyeOff, Plus, Trash2, X } from 'lucide-react';
import { VerdictBadge } from '@/components/shared/product-ui';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { LANGUAGES, MAX_IO_BYTES, MAX_TESTS, verdictOf, type VerifyReport } from '@/types/exercise';
import type { CodeValues } from './code-form';
import { IconButton } from './statement-tab';

// Danh sách test bên trái, soạn một test bên phải. Sau khi kiểm tra lời giải, mỗi dòng mang luôn kết quả.
export function TestPane({
  form,
  locked,
  report,
  index,
  onIndex,
}: {
  form: UseFormReturn<CodeValues>;
  locked: boolean;
  report: VerifyReport | null;
  index: number;
  onIndex: (i: number) => void;
}) {
  const {
    control,
    register,
    setFocus,
    setValue,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({ control, name: 'tests' });
  const tests = useWatch({ control, name: 'tests' });
  // useWatch cập nhật sau fields một nhịp khi thêm test.
  const i = Math.min(index, fields.length - 1, tests.length - 1);
  const test = tests[i];
  const e = errors.tests?.[i];
  const total = tests.reduce((sum, t) => sum + (Number.isFinite(t.points) ? t.points : 0), 0);
  const listError = errors.tests?.message ?? errors.tests?.root?.message;

  const runsOf = (testId?: string) =>
    (testId &&
      report?.languages.flatMap((l) => l.tests.filter((t) => t.testCaseId === testId).map((t) => ({ ...t, language: l.language })))) ||
    [];
  const runs = runsOf(test?.testId);
  const failed = runs.filter((r) => r.status !== 'accepted');

  const add = (
    <Button
      type="button"
      variant="ghost"
      className="justify-start text-primary max-sm:h-11"
      disabled={locked || fields.length >= MAX_TESTS}
      onClick={() => {
        append({ input: '', expectedOutput: '', isPublic: fields.length === 0, points: 10 }, { shouldFocus: false });
        onIndex(fields.length);
        // Ô của test mới chỉ có sau khi đổi index.
        setTimeout(() => setFocus(`tests.${fields.length}.input`), 50);
      }}
    >
      <Plus data-icon="inline-start" />
      Thêm test
    </Button>
  );

  if (!test) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="text-sm text-muted-foreground">Chưa có test nào. Thêm test với input và output mong đợi để chấm bài.</p>
        {add}
        <FieldError errors={listError ? [{ message: listError }] : []} />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col sm:flex-row">
      <div className="flex shrink-0 flex-col gap-1 p-3 max-sm:border-b sm:w-48 sm:overflow-y-auto sm:border-r">
        <ol className="flex gap-1 max-sm:flex-wrap sm:flex-col" aria-label="Danh sách test">
          {fields.map((f, k) => {
            const r = runsOf(tests[k]?.testId);
            const passed = r.length > 0 && r.every((x) => x.status === 'accepted' && !x.slow);
            const bad = r.length > 0 && !passed;
            const invalid = !!errors.tests?.[k];
            const Mark = invalid ? CircleAlert : bad ? X : passed ? Check : null;
            const hidden = tests[k] && !tests[k].isPublic;
            return (
              <li key={f.id}>
                <button
                  type="button"
                  aria-current={k === i || undefined}
                  aria-label={`Test ${k + 1}${hidden ? ', ẩn' : ', công khai'}${invalid ? ', có lỗi' : bad ? ', không đạt' : passed ? ', đạt' : ''}`}
                  onClick={() => onIndex(k)}
                  className={cn(
                    'flex h-10 items-center gap-2 rounded-lg px-3 text-sm tabular-nums transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:h-11 sm:w-full',
                    k === i && 'bg-primary-soft font-semibold text-primary hover:bg-primary-soft',
                  )}
                >
                  Test {k + 1}
                  {Mark && (
                    <Mark className={cn('size-4', passed && !invalid ? 'text-success' : 'text-destructive')} strokeWidth={2.5} aria-hidden />
                  )}
                  {hidden && <EyeOff className="ml-auto size-4 text-muted-foreground" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ol>
        {add}
        <FieldError errors={listError ? [{ message: listError }] : []} />
        <p className="px-3 pt-2 text-xs text-muted-foreground tabular-nums sm:mt-auto">Tổng {total} điểm</p>
      </div>

      <div key={fields[i].id} className="@container flex min-w-0 flex-1 flex-col gap-5 p-6 sm:overflow-y-auto">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Controller
            control={control}
            name={`tests.${i}.isPublic`}
            render={({ field }) => (
              <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                <Switch checked={field.value} disabled={locked} onCheckedChange={field.onChange} />
                {field.value ? 'Công khai, học viên chạy thử được' : 'Ẩn, chỉ dùng khi nộp bài'}
              </label>
            )}
          />
          <Field orientation="horizontal" className="w-auto" data-invalid={!!e?.points}>
            <FieldLabel htmlFor={`test-${i}-points`}>Điểm</FieldLabel>
            <Input
              id={`test-${i}-points`}
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              className="h-9 w-18"
              aria-invalid={!!e?.points}
              disabled={locked}
              {...register(`tests.${i}.points`, { valueAsNumber: true })}
            />
          </Field>
          <div className="ml-auto flex">
            <IconButton
              label={`Xoá test ${i + 1}`}
              disabled={locked}
              onClick={() => {
                remove(i);
                onIndex(Math.max(0, i - 1));
              }}
            >
              <Trash2 />
            </IconButton>
          </div>
        </div>
        <FieldError errors={[e?.points]} />
        {runs.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {runs.map((r) => (
              <span key={r.language} className="flex items-center gap-2 text-sm">
                {runs.length > 1 && <span className="font-semibold">{LANGUAGES[r.language]}</span>}
                <VerdictBadge verdict={verdictOf(r.status)} />
                {r.timeMs !== null && (
                  <span className={cn('font-mono text-xs text-muted-foreground', r.slow && 'text-destructive')}>
                    {r.timeMs} ms{r.slow && ', quá sát giới hạn'}
                  </span>
                )}
              </span>
            ))}
          </div>
        )}
        <div className="grid min-h-0 flex-1 gap-5 @lg:grid-cols-2">
          {(['input', 'expectedOutput'] as const).map((k) => (
            <Field key={k} data-invalid={!!e?.[k]} className="min-h-0">
              <FieldLabel htmlFor={`test-${i}-${k}`}>{k === 'input' ? 'Input' : 'Output mong đợi'}</FieldLabel>
              <Textarea
                id={`test-${i}-${k}`}
                maxLength={MAX_IO_BYTES}
                spellCheck={false}
                readOnly={locked}
                className="field-sizing-fixed min-h-40 flex-1 resize-none p-4 font-mono text-sm leading-6"
                aria-invalid={!!e?.[k]}
                {...register(`tests.${i}.${k}`)}
              />
              <FieldError errors={[e?.[k]]} />
            </Field>
          ))}
        </div>
        {failed.map((r) => (
          <div key={r.language} className="flex min-w-0 shrink-0 flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">Output thật{failed.length > 1 && ` (${LANGUAGES[r.language]})`}</span>
              {r.status === 'wrong_answer' && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-primary"
                  disabled={locked}
                  onClick={() => setValue(`tests.${i}.expectedOutput`, r.stdout, { shouldDirty: true, shouldValidate: true })}
                >
                  Dùng output này
                </Button>
              )}
            </div>
            <pre className="max-h-48 overflow-auto rounded-md bg-destructive/5 p-4 font-mono text-sm leading-6 whitespace-pre-wrap">
              {r.stdout || '(không in ra gì)'}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
