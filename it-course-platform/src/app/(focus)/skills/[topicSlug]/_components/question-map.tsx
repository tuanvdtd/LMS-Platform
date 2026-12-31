'use client';

import { type ReactNode, useState } from 'react';
import { Check, Minus, X } from 'lucide-react';
import { Markdown } from '@/components/markdown';
import { Badge } from '@/components/ui/badge';
import { byDomain } from '@/lib/skills';
import { cn } from '@/lib/utils';
import type { AttemptResult } from '@/types/skills';
import { CODE_TEXT } from './code-text';

type Item = AttemptResult['items'][number];

const MARK = {
  right: { label: 'Đúng', Icon: Check, cls: 'border-success-border bg-success-soft text-success' },
  wrong: { label: 'Sai', Icon: X, cls: 'border-danger-border bg-danger-soft text-danger' },
  skipped: { label: 'Bỏ qua', Icon: Minus, cls: 'border-border bg-secondary text-muted-foreground' },
  unseen: { label: 'Chưa làm', Icon: null, cls: 'border-dashed border-input text-muted-foreground' },
} as const;
const markOf = (it: Item) => MARK[it.isCorrect === null ? 'unseen' : it.skipped ? 'skipped' : it.isCorrect ? 'right' : 'wrong'];

// Mỗi hàng một phần kiến thức, mỗi ô một câu; bấm ô để đọc lại đề. Không bao giờ nói đáp án đúng là gì.
// review: phần thêm cho các phần nên ôn, khoá là tên phần.
export function QuestionMap({ items, review }: { items: Item[]; review: Map<string, ReactNode> }) {
  const [open, setOpen] = useState<number | null>(null);
  const isWeak = (name: string | null) => name !== null && review.has(name);
  const groups = byDomain(items).sort((a, b) => Number(isWeak(b.name)) - Number(isWeak(a.name)));
  return (
    <ul className="divide-y rounded-xl border bg-card">
      {groups.map((g) => {
        const seen = g.items.filter((it) => it.isCorrect !== null);
        const skipped = seen.filter((it) => it.skipped).length;
        const shown = g.items.find((it) => it.position === open);
        return (
          <li key={g.name ?? ''} className="flex flex-col gap-3 p-4 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-foreground">
                  {g.name ?? 'Phần khác'}
                  {isWeak(g.name) && <Badge variant="accent">Nên ôn</Badge>}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {seen.length ? `Đúng ${seen.filter((it) => it.isCorrect).length} trên ${seen.length} câu${skipped ? `, bỏ qua ${skipped} câu` : ''}` : 'Chưa làm câu nào'}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {g.items.map((it) => {
                  const { label, Icon, cls } = markOf(it);
                  const on = open === it.position;
                  return (
                    <button
                      key={it.position}
                      type="button"
                      disabled={it.isCorrect === null}
                      aria-expanded={on}
                      aria-label={`Câu ${it.position}, ${label.toLowerCase()}`}
                      title={`Câu ${it.position}: ${label}`}
                      onClick={() => setOpen(on ? null : it.position)}
                      className={cn(
                        'grid size-11 place-items-center rounded-lg border transition-shadow outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 disabled:hover:shadow-none sm:size-10',
                        cls,
                        on && 'ring-2 ring-foreground',
                      )}
                    >
                      {Icon ? <Icon className="size-4.5" strokeWidth={2.5} aria-hidden /> : <span className="font-mono text-xs">{it.position}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
            {shown && (
              <div className="rounded-lg bg-muted p-4">
                <p className="mb-2 text-sm font-semibold text-foreground">Câu {shown.position}: {markOf(shown).label}</p>
                <Markdown className={cn('text-foreground', CODE_TEXT)}>{shown.stem}</Markdown>
              </div>
            )}
            {g.name !== null && review.get(g.name)}
          </li>
        );
      })}
    </ul>
  );
}
