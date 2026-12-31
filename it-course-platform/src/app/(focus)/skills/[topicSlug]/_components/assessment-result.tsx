'use client';

import { type ReactNode, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, BookOpen, TrendingDown, TrendingUp, TriangleAlert } from 'lucide-react';
import { LevelBadge } from '@/app/(student)/skills/_components/skill-parts';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { fmt } from '@/lib/date';
import { formatDuration, levelChange, MASTERY_LABEL, masteryLevel, nextMark, RATING_MIN, retryAt } from '@/lib/skills';
import { cn } from '@/lib/utils';
import type { AttemptResult } from '@/types/skills';
import { BACK_LINK } from './assessment-intro';
import { QuestionMap } from './question-map';
import { RatingRuler } from './rating-ruler';

const ExaminerLumi = dynamic(() => import('@/components/shared/lumi-moment').then((m) => m.ExaminerLumi), { ssr: false });

type WeakDomain = AttemptResult['weakDomains'][number];

function headline({ topic, answered, ratingBefore, ratingAfter }: AttemptResult): string {
  if (!answered) return 'Chưa có kết quả cho lượt này';
  const level = MASTERY_LABEL[masteryLevel(ratingAfter)];
  const change = levelChange(ratingBefore, ratingAfter);
  if (change === 'first') return `${topic.name} của bạn đang ở mức ${level}`;
  if (change === 'up') return `Bạn đã lên mức ${level}`;
  if (change === 'down') return `${topic.name} trở về mức ${level}`;
  const delta = ratingAfter - ratingBefore!;
  return delta > 0 ? `Bạn tăng ${delta} điểm ${topic.name}` : delta < 0 ? `Bạn giảm ${-delta} điểm ${topic.name}` : `Điểm ${topic.name} không đổi`;
}

export function AssessmentResult({ result }: { result: AttemptResult }) {
  const { topic, answered, correct, ratingBefore, ratingAfter, weakDomains, reviewAttempts } = result;
  const [now] = useState(() => Date.now());
  const again = retryAt(result.startedAt);
  const delta = ratingBefore === null ? null : ratingAfter - ratingBefore;
  const lumiMood = answered === 0 ? -1 : delta === null ? 0 : delta > 0 ? 1 : delta < 0 ? 2 : 3;
  const next = nextMark(ratingAfter);
  const first = weakDomains.find((d) => d.courses.length > 0);
  const duration = formatDuration(Date.parse(result.finishedAt) - Date.parse(result.startedAt));
  const review = new Map<string, ReactNode>(weakDomains.map((d) => [d.name, <Review key={d.id} domain={d} attempts={reviewAttempts} />]));

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-x-12 gap-y-10 px-4 py-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:py-10">
      <section aria-labelledby="result-heading" className="flex h-fit flex-col gap-4 lg:sticky lg:top-24">
        <div className="aspect-4/3 w-52 max-w-full">
          <ExaminerLumi mood={lumiMood} from={ratingBefore ?? RATING_MIN} to={ratingAfter} className="size-full" />
        </div>
        <h1 id="result-heading" className="text-2xl font-extrabold text-foreground">{headline(result)}</h1>
        {answered > 0 && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-4xl font-semibold text-foreground">{ratingAfter}</span>
            <span className="font-mono text-lg text-muted-foreground">Elo</span>
            {delta !== null && delta !== 0 && (
              <span className={cn('inline-flex items-center gap-1 font-semibold', delta > 0 ? 'text-success' : 'text-danger')}>
                {delta > 0 ? <TrendingUp className="size-5" aria-hidden /> : <TrendingDown className="size-5" aria-hidden />}
                {delta > 0 ? 'Tăng' : 'Giảm'} {Math.abs(delta)}
              </span>
            )}
            {levelChange(ratingBefore, ratingAfter) === 'same' && <LevelBadge rating={ratingAfter} />}
          </p>
        )}
        {result.status === 'expired' && answered > 0 && (
          <Alert>
            <TriangleAlert aria-hidden />
            <AlertTitle>Đã hết giờ, kết quả dựa trên {answered} câu đã làm</AlertTitle>
          </Alert>
        )}
        {answered > 0 && <RatingRuler from={ratingBefore} to={ratingAfter} />}
        <p className="text-muted-foreground">
          {answered === 0 ? 'Bạn chưa trả lời câu hỏi nào.'
            : next ? <>Còn <strong className="font-semibold text-foreground">{next.left} điểm</strong> để đạt mức {MASTERY_LABEL[next.level]}.</>
              : 'Đây là mức cao nhất của bài đánh giá.'}
        </p>
        {answered > 0 && <p className="text-sm text-muted-foreground">Đúng {correct} trên {answered} câu, làm trong {duration}</p>}
        <div className="flex flex-col gap-2 pt-2">
          <Link href={first ? `/course/${first.courses[0].slug}` : `/topic/${topic.slug}`} className={buttonVariants({ size: 'lg', className: 'max-w-full' })}>
            <span className="truncate">{first ? `Ôn ${first.name}` : `Xem khoá học ${topic.name}`}</span>
            <ArrowRight data-icon="inline-end" aria-hidden />
          </Link>
          <Link href="/skills" className={buttonVariants({ variant: 'outline', size: 'lg' })}>{BACK_LINK}</Link>
        </div>
      </section>

      <section aria-labelledby="map-heading" className="min-w-0">
        <h2 id="map-heading" className="text-xl font-bold text-foreground">Kết quả theo từng phần</h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          Chọn một ô để đọc lại câu hỏi.{again.getTime() > now && ` Có thể làm lại bài từ ${fmt(again, 'HH:mm, dd/MM')}.`}
        </p>
        <QuestionMap items={result.items} review={review} />
      </section>
    </main>
  );
}

function Review({ domain, attempts }: { domain: WeakDomain; attempts: number }) {
  return (
    <div className="flex flex-col gap-2">
      {attempts > 1 && <p className="text-sm text-muted-foreground">Tính cả {attempts} lượt gần nhất: đúng {domain.correct} trên {domain.answered} câu</p>}
      {domain.courses.length === 0 ? (
        <p className="text-sm text-muted-foreground">Chưa có khoá học mới phù hợp cho phần này.</p>
      ) : (
        <ul aria-label={`Khoá học có dạy ${domain.name}`} className="flex flex-col gap-2">
          {domain.courses.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/course/${c.slug}`}
                className="group flex min-h-12 items-center gap-3 rounded-lg border px-3 py-2 text-sm font-semibold text-foreground transition-colors outline-none hover:border-primary/40 hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <BookOpen className="size-4.5 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0 flex-1">{c.title}</span>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AssessmentResultSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-x-12 gap-y-10 px-4 py-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:py-10" role="status" aria-busy="true" aria-label="Đang tải kết quả">
      <div className="flex flex-col gap-4">
        <Skeleton className="aspect-4/3 w-52" />
        <Skeleton className="h-8 w-4/5" />
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-6 w-3/5" />
        <Skeleton className="mt-2 h-11 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
      <div>
        <Skeleton className="h-7 w-56" />
        <Skeleton className="mt-2 mb-4 h-5 w-72 max-w-full" />
        <div className="divide-y rounded-xl border bg-card">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 p-4 sm:px-5">
              <Skeleton className="h-10 w-44" />
              <Skeleton className="h-10 w-44 max-sm:hidden" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
