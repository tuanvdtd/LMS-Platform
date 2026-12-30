import dynamic from 'next/dynamic';
import Link from 'next/link';
import { BookOpen, CircleCheck, CircleHelp, CircleMinus, CircleX, TrendingDown, TrendingUp, Minus, TriangleAlert } from 'lucide-react';
import { Markdown } from '@/components/markdown';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { buttonVariants } from '@/components/ui/button';
import { formatDuration, MASTERY_COLOR, MASTERY_LABEL, masteryLevel } from '@/lib/skills';
import { cn } from '@/lib/utils';
import type { AttemptResult } from '@/types/skills';
import { BACK_LINK } from './assessment-intro';

const ExaminerLumi = dynamic(() => import('@/components/shared/lumi-moment').then((m) => m.ExaminerLumi), { ssr: false });

const MINUS = '−';
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `${MINUS}${-n}` : '0');

// Nhãn + icon cho từng câu. Không bao giờ nói đáp án đúng là gì.
function itemStatus(it: AttemptResult['items'][number]) {
  if (it.isCorrect === null) return { label: 'Không tính', Icon: CircleHelp, tone: 'text-muted-foreground' };
  if (it.skipped) return { label: 'Bỏ qua', Icon: CircleMinus, tone: 'text-muted-foreground' };
  return it.isCorrect
    ? { label: 'Đúng', Icon: CircleCheck, tone: 'text-(--skill-strong)' }
    : { label: 'Sai', Icon: CircleX, tone: 'text-(--skill-weak)' };
}

export function AssessmentResult({ result }: { result: AttemptResult }) {
  const level = masteryLevel(result.pctAfter);
  const delta = result.pctBefore === null ? null : result.pctAfter - result.pctBefore;
  const DeltaIcon = delta === null ? null : delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
  const eloDelta = result.ratingAfter - result.ratingBefore;
  const duration = formatDuration(Date.parse(result.finishedAt) - Date.parse(result.startedAt));
  const lumiMood = result.answered === 0 ? -1 : delta === null ? 0 : delta > 0 ? 1 : delta < 0 ? 2 : 3;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10">
      <section aria-labelledby="result-heading" className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6 text-center shadow-sm">
        <div className="aspect-4/3 w-64 max-w-full">
          <ExaminerLumi mood={lumiMood} from={result.pctBefore ?? 0} to={result.pctAfter} className="size-full" />
        </div>
        <h1 id="result-heading" className="text-sm font-medium text-muted-foreground">Kết quả đánh giá {result.topic.name}</h1>

        {result.answered === 0 ? (
          <p className="text-base font-medium text-foreground">Chưa có kết quả vì bạn chưa trả lời câu hỏi nào.</p>
        ) : (
        <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-3xl font-extrabold text-foreground sm:text-4xl">
          <span className="font-mono">
            {result.pctBefore === null ? `${result.pctAfter}%` : `${result.pctBefore}% → ${result.pctAfter}%`}
          </span>
          {delta !== null && DeltaIcon && (
            <span className="inline-flex items-center gap-1 text-xl">
              <DeltaIcon className={cn('size-5', delta > 0 && 'text-(--skill-strong)', delta < 0 && 'text-(--skill-weak)')} aria-hidden />
              ({signed(delta)})
            </span>
          )}
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-2 text-xl">
            <span aria-hidden className="size-3 rounded-full" style={{ background: MASTERY_COLOR[level] }} />
            {MASTERY_LABEL[level]}
          </span>
        </p>
        )}

        <p className="text-sm text-muted-foreground">
          {result.answered === 0 ? duration : `Đúng ${result.correct}/${result.answered} · ${duration}`}
        </p>
        {result.answered > 0 && (
          <p className="text-xs text-muted-foreground/80">
            Điểm Elo: {result.ratingAfter} ({signed(eloDelta)})
          </p>
        )}

        {result.status === 'expired' && (
          <Alert className="mt-2 text-left">
            <TriangleAlert aria-hidden />
            <AlertTitle>Hết giờ, kết quả dựa trên {result.answered} câu đã làm</AlertTitle>
          </Alert>
        )}

        <div className="mt-2 flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row">
          <Link href="/skills" className={cn(buttonVariants(), 'h-11 w-full sm:w-auto')}>{BACK_LINK}</Link>
          <Link
            href={`/topic/${result.topic.slug}`}
            className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Xem khoá học {result.topic.name}
          </Link>
        </div>
      </section>

      {result.weakDomains.length > 0 && (
        <section aria-labelledby="review-heading" className="mt-8 flex flex-col gap-3">
          <h2 id="review-heading" className="text-lg font-semibold text-foreground">Nên ôn trước</h2>
          <p className="text-sm text-muted-foreground">
            {result.reviewAttempts > 1
              ? `Số câu đúng theo từng phần được tính từ ${result.reviewAttempts} lượt làm gần nhất, tính đến bài này.`
              : 'Gợi ý dựa trên các câu bạn đã trả lời trong bài này.'}
          </p>
          <ol className="divide-y rounded-lg border bg-card">
            {result.weakDomains.map((d) => (
              <li key={d.id} className="flex flex-col gap-1.5 p-4">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-semibold text-foreground">{d.name}</h3>
                  <p className="shrink-0 text-sm text-muted-foreground">
                    Đúng <span className="font-mono font-semibold text-foreground">{d.correct}/{d.answered}</span> câu
                  </p>
                </div>
                {d.courses.length > 0 ? (
                  <ul aria-label={`Khoá học có dạy ${d.name}`} className="flex flex-col">
                    {d.courses.map((c) => (
                      <li key={c.slug}>
                        <Link
                          href={`/course/${c.slug}`}
                          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline sm:min-h-8"
                        >
                          <BookOpen className="size-4 shrink-0" aria-hidden />
                          {c.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">Chưa có khoá học mới phù hợp cho phần này.</p>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="items-heading" className="mt-8 flex flex-col gap-3">
        <h2 id="items-heading" className="text-lg font-semibold text-foreground">Từng câu trong lượt này</h2>
        <ol className="flex flex-col gap-2">
          {result.items.map((it) => {
            const { label, Icon, tone } = itemStatus(it);
            return (
              <li key={it.position} className="flex items-start gap-3 rounded-lg border bg-card p-3">
                <span className="w-14 shrink-0 text-sm font-semibold text-foreground">Câu {it.position}</span>
                <div className="min-w-0 flex-1 overflow-hidden">
                  <Markdown className="line-clamp-2 max-h-12 overflow-hidden text-foreground">{it.stem.replace(/```[\s\S]*?```|\s+/g, ' ').trim()}</Markdown>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-foreground">
                  <Icon className={cn('size-4', tone)} aria-hidden />
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
