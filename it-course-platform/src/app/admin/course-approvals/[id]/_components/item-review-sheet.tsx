'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { type CurriculumItem, ITEM_TYPE_LABEL, type QuizDetail } from '@/types/curriculum';
import { ExerciseReview } from './exercise-review';
import { QuizReview } from './quiz-review';

export type ReviewEntry = { item: CurriculumItem; no: number; section: string };

export function ItemReviewSheet({
  approvalId,
  entries,
  quizzes,
  itemId,
  open,
  onSelect,
  onClose,
}: {
  approvalId: string;
  entries: ReviewEntry[];
  quizzes: Record<string, QuizDetail>;
  itemId: string | null;
  open: boolean;
  onSelect: (itemId: string) => void;
  onClose: () => void;
}) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const index = entries.findIndex((e) => e.item.id === itemId);
  const entry = entries[index];
  const prev = entries[index - 1];
  const next = entries[index + 1];
  const quiz = entry && quizzes[entry.item.id];

  return (
    <Sheet open={open && !!entry} onOpenChange={(o) => !o && onClose()}>
      <SheetContent initialFocus={bodyRef} className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[50rem]">
        {entry && (
          <>
            <SheetHeader className="border-b pr-14 sm:px-6">
              <SheetTitle className="text-pretty">
                {entry.no}. {entry.item.title}
              </SheetTitle>
              <SheetDescription>
                {ITEM_TYPE_LABEL[entry.item.type]} · {entry.section}
              </SheetDescription>
            </SheetHeader>
            {/* key: sang bài khác thì cuộn về đầu và mở lại tab Đề bài. */}
            <div key={entry.item.id} ref={bodyRef} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 outline-none sm:px-6">
              {quiz ? <QuizReview quiz={quiz} /> : <ExerciseReview approvalId={approvalId} itemId={entry.item.id} verified={entry.item.isPublished} />}
            </div>
            <nav aria-label="Chuyển bài" className="flex items-center justify-between gap-3 border-t px-4 py-3 sm:px-6">
              {/* focusableWhenDisabled: lùi về bài đầu thì nút vừa bấm không mất focus. */}
              <Button
                variant="outline"
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50 max-sm:h-11"
                disabled={!prev}
                focusableWhenDisabled
                onClick={() => prev && onSelect(prev.item.id)}
              >
                <ChevronLeft data-icon="inline-start" />
                Bài trước
              </Button>
              <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
                <span className="sr-only">Bài </span>
                {index + 1}/{entries.length}
              </p>
              {next ? (
                <Button className="max-sm:h-11" onClick={() => onSelect(next.item.id)}>
                  Bài sau
                  <ChevronRight data-icon="inline-end" />
                </Button>
              ) : (
                <Button className="max-sm:h-11" onClick={onClose}>
                  Xem xong
                </Button>
              )}
            </nav>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
