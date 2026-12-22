'use client';

import { useTheme } from 'next-themes';
import { Controller, useFieldArray, useWatch, type UseFormReturn } from 'react-hook-form';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { z } from 'zod';
import { Markdown } from '@/components/markdown';
import { MarkdownEditor } from '@/components/markdown-input';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  type ExerciseDetail,
  MAX_HINT,
  MAX_HINTS,
  MAX_INSTRUCTIONS,
  MAX_SOLUTION_EXPLANATION,
  type UpdateExercisePayload,
} from '@/types/exercise';

const NONE = 'none';
const n = (v: number) => v.toLocaleString('vi-VN');
// BE đếm .length (UTF-16) nên FE cũng vậy.
const text = (max: number) => z.string().max(max, `Tối đa ${n(max)} ký tự`);

export const statementSchema = z.object({
  instructions: text(MAX_INSTRUCTIONS),
  relatedItemId: z.string(),
  hints: z
    .array(z.object({ value: z.string().trim().min(1, 'Nhập gợi ý hoặc xoá ô này').max(MAX_HINT, `Tối đa ${MAX_HINT} ký tự`) }))
    .max(MAX_HINTS, `Tối đa ${MAX_HINTS} gợi ý`),
  solutionExplanation: text(MAX_SOLUTION_EXPLANATION),
});
export type StatementValues = z.infer<typeof statementSchema>;

export const toStatementValues = (ex: ExerciseDetail): StatementValues => ({
  instructions: ex.instructions,
  relatedItemId: ex.relatedItemId ?? NONE,
  hints: ex.hints.map((value) => ({ value })),
  solutionExplanation: ex.solutionExplanation ?? '',
});

export const toStatementPayload = (v: StatementValues): UpdateExercisePayload => ({
  instructions: v.instructions,
  relatedItemId: v.relatedItemId === NONE ? null : v.relatedItemId,
  hints: v.hints.map((h) => h.value),
  solutionExplanation: v.solutionExplanation.trim() || null,
});

// Path lỗi 400 của BE → tên field trong form (['hints', '2'] → 'hints.2.value'); null = hiện toast.
export const statementField = (path: string[]): string | null =>
  path[0] === 'hints' && path[1] ? `hints.${path[1]}.value` : (path[0] ?? null);

// Đề bài phủ kín khung chứa.
export function StatementField({ form }: { form: UseFormReturn<StatementValues> }) {
  const { resolvedTheme } = useTheme();
  const length = useWatch({ control: form.control, name: 'instructions' }).length;
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <Controller
        control={form.control}
        name="instructions"
        render={({ field, fieldState }) => (
          <>
            <div className="quiz-md quiz-md-bare min-h-0 max-lg:h-112 lg:flex-1" data-color-mode={resolvedTheme === 'dark' ? 'dark' : 'light'}>
              <MarkdownEditor
                compact
                value={field.value}
                onChange={(v) => field.onChange(v ?? '')}
                preview="edit"
                height="100%"
                visibleDragbar={false}
                textareaProps={{
                  'aria-label': 'Đề bài',
                  placeholder: 'Nêu rõ yêu cầu, định dạng input/output và ràng buộc.',
                  maxLength: MAX_INSTRUCTIONS,
                }}
                components={{ preview: (source) => <Markdown>{source}</Markdown> }}
              />
            </div>
            {fieldState.error && (
              <div className="px-7 py-2">
                <FieldError errors={[fieldState.error]} />
              </div>
            )}
          </>
        )}
      />
      <p className="flex shrink-0 justify-between gap-4 border-t px-7 py-2.5 text-xs text-muted-foreground">
        Hỗ trợ Markdown
        <span className="tabular-nums">
          {n(length)}/{n(MAX_INSTRUCTIONS)}
        </span>
      </p>
    </div>
  );
}

// Phần học viên mở thêm khi cần: bài giảng liên quan, gợi ý, giải thích lời giải.
export function SupportFields({
  form,
  lectures,
  locked,
}: {
  form: UseFormReturn<StatementValues>;
  lectures: { id: string; title: string }[];
  locked: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const colorMode = resolvedTheme === 'dark' ? 'dark' : 'light';
  const {
    control,
    register,
    formState: { errors },
  } = form;
  const hints = useFieldArray({ control, name: 'hints' });
  const lectureItems: Record<string, string> = { [NONE]: 'Không', ...Object.fromEntries(lectures.map((l) => [l.id, l.title])) };
  const hintsError = errors.hints?.message ?? errors.hints?.root?.message;

  return (
    <FieldGroup className="gap-8">
      <Field data-invalid={!!errors.relatedItemId}>
        <FieldLabel htmlFor="exercise-related">Bài giảng liên quan</FieldLabel>
        <Controller
          control={control}
          name="relatedItemId"
          render={({ field }) => (
            <Select items={lectureItems} value={field.value} onValueChange={(v) => v && field.onChange(v)} disabled={locked}>
              <SelectTrigger id="exercise-related" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {Object.entries(lectureItems).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        />
        <FieldError errors={[errors.relatedItemId]} />
      </Field>

      <FieldSet>
        <FieldLegend variant="label">
          Gợi ý ({hints.fields.length}/{MAX_HINTS})
        </FieldLegend>
        <FieldDescription>Học viên có thể mở lần lượt từng gợi ý. Mỗi gợi ý tối đa {MAX_HINT} ký tự.</FieldDescription>
        <ol className="flex flex-col gap-3">
          {hints.fields.map((f, i) => {
            const error = errors.hints?.[i]?.value;
            return (
              <li key={f.id} className="flex flex-col gap-1.5">
                <div className="flex items-start gap-2">
                  <Textarea
                    rows={2}
                    maxLength={MAX_HINT}
                    aria-label={`Gợi ý ${i + 1}`}
                    placeholder={`Gợi ý ${i + 1}`}
                    aria-invalid={!!error}
                    className="flex-1"
                    {...register(`hints.${i}.value`)}
                  />
                  <div className="flex shrink-0 flex-col sm:flex-row">
                    <IconButton label={`Đưa gợi ý ${i + 1} lên`} disabled={i === 0} onClick={() => hints.swap(i, i - 1)}>
                      <ArrowUp />
                    </IconButton>
                    <IconButton
                      label={`Đưa gợi ý ${i + 1} xuống`}
                      disabled={i === hints.fields.length - 1}
                      onClick={() => hints.swap(i, i + 1)}
                    >
                      <ArrowDown />
                    </IconButton>
                    <IconButton label={`Xoá gợi ý ${i + 1}`} onClick={() => hints.remove(i)}>
                      <Trash2 />
                    </IconButton>
                  </div>
                </div>
                <FieldError errors={[error]} />
              </li>
            );
          })}
        </ol>
        <FieldError errors={hintsError ? [{ message: hintsError }] : []} />
        <div>
          <Button
            type="button"
            variant="outline"
            className="max-sm:h-11"
            disabled={hints.fields.length >= MAX_HINTS}
            onClick={() => hints.append({ value: '' })}
          >
            <Plus data-icon="inline-start" /> Thêm gợi ý
          </Button>
        </div>
      </FieldSet>

      <Field data-invalid={!!errors.solutionExplanation}>
        <FieldLabel htmlFor="exercise-explanation">Giải thích lời giải</FieldLabel>
        <FieldDescription>Chỉ hiển thị với học viên đã làm đúng bài. Tối đa {n(MAX_SOLUTION_EXPLANATION)} ký tự.</FieldDescription>
        <Controller
          control={control}
          name="solutionExplanation"
          render={({ field }) => (
            <div className="quiz-md" data-color-mode={colorMode}>
              <MarkdownEditor
                compact
                value={field.value}
                onChange={(v) => field.onChange(v ?? '')}
                preview="edit"
                height={320}
                textareaProps={{
                  id: 'exercise-explanation',
                  placeholder: 'Ý tưởng, độ phức tạp, lỗi hay gặp…',
                  maxLength: MAX_SOLUTION_EXPLANATION,
                }}
                components={{ preview: (source) => <Markdown>{source}</Markdown> }}
              />
            </div>
          )}
        />
        <FieldError errors={[errors.solutionExplanation]} />
      </Field>
    </FieldGroup>
  );
}

export function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="text-muted-foreground max-sm:size-11"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
