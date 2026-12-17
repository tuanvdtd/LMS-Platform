import { Check, ListChecks, TriangleAlert } from 'lucide-react';
import { Markdown } from '@/components/markdown';
import { Badge } from '@/components/ui/badge';
import type { QuizDetail } from '@/types/curriculum';

export function QuizReview({ quiz }: { quiz: QuizDetail }) {
  const rules = [
    `Đạt từ ${quiz.passScorePct}%`,
    quiz.timeLimitMin ? `${quiz.timeLimitMin} phút` : 'Không giới hạn thời gian',
    quiz.maxAttempts ? `${quiz.maxAttempts} lượt trong 24 giờ` : 'Không giới hạn lượt làm',
    quiz.shuffle && 'Xáo thứ tự câu và đáp án',
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium tabular-nums">{rules.join(' · ')}</p>
        {quiz.description && <Markdown className="max-w-[75ch] text-muted-foreground">{quiz.description}</Markdown>}
      </div>
      {quiz.questions.length === 0 ? (
        <p className="flex items-center gap-2 text-sm font-medium text-warning">
          <TriangleAlert className="size-4 shrink-0" aria-hidden />
          Quiz chưa có câu hỏi.
        </p>
      ) : (
        <ol className="divide-y border-t">
          {quiz.questions.map((q, i) => (
            <li key={q.id} className="flex gap-3 py-5 last:pb-0">
              <span className="w-5 shrink-0 text-right text-sm leading-relaxed font-semibold text-muted-foreground tabular-nums">{i + 1}.</span>
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <Markdown className="max-w-[75ch] font-medium text-foreground">{q.stem}</Markdown>
                {q.type === 'multiple_choice' && (
                  <Badge variant="tertiary">
                    <ListChecks aria-hidden />
                    Nhiều đáp án
                  </Badge>
                )}
                <ul className="flex flex-col gap-2.5">
                  {q.options.map((o) => (
                    <li key={o.id} className="flex items-start gap-2.5 text-sm">
                      <span className="grid h-[1.625em] w-4 shrink-0 place-items-center">
                        {o.isCorrect ? (
                          <Check className="size-4 text-success" strokeWidth={2.5} aria-label="Đáp án đúng" />
                        ) : (
                          <span className="size-1.5 rounded-full bg-muted-foreground/50" aria-hidden />
                        )}
                      </span>
                      <div className="flex min-w-0 max-w-[75ch] flex-1 flex-col gap-0.5">
                        <Markdown className={o.isCorrect ? 'font-medium text-success' : 'text-foreground'}>{o.content}</Markdown>
                        {o.explanation && <Markdown className="text-xs text-muted-foreground">{o.explanation}</Markdown>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
