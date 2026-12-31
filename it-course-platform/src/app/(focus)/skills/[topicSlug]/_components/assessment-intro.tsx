'use client';

import Link from 'next/link';
import { ArrowLeft, CircleHelp, Hourglass, Play, Timer, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { fmt } from '@/lib/date';
import { formatClock, MASTERY_LABEL, masteryLevel, nextMark } from '@/lib/skills';
import type { SkillTopic } from '@/types/skills';
import { RatingRuler } from './rating-ruler';
import { useCountdown } from './use-countdown';

const RULES = [
  { icon: Timer, title: 'Thời gian chạy liên tục', text: 'Kể cả khi bạn rời trang hoặc tải lại.' },
  { icon: Undo2, title: 'Mỗi câu chỉ trả lời một lần', text: 'Bạn không thể quay lại câu trước.' },
  { icon: CircleHelp, title: 'Có thể chọn “Tôi không biết”', text: 'Điểm sẽ sát với năng lực của bạn hơn.' },
  { icon: Hourglass, title: 'Làm lại được sau 24 giờ', text: 'Tính từ lúc bắt đầu bài.' },
];

export const BACK_LINK = 'Về hồ sơ năng lực';

// Lượt dở: deadline (ms, giờ server) + độ lệch đồng hồ + câu đang dừng.
export type Resume = { deadlineMs: number; offsetMs: number; position: number; total: number };

export function AssessmentIntro({
  topic,
  nextAvailableAt,
  resume,
  busy,
  onStart,
  onShowResult,
}: {
  topic: SkillTopic;
  nextAvailableAt: string | null;
  resume: Resume | null;
  busy: boolean;
  onStart: () => void;
  onShowResult: () => void;
}) {
  // Hook gọi vô điều kiện; không có lượt dở / chờ thì tham số chỉ là giá trị đệm.
  const resumeLeft = useCountdown(resume?.deadlineMs ?? 0, resume?.offsetMs ?? 0);
  const waitLeft = useCountdown(nextAvailableAt ? Date.parse(nextAvailableAt) : 0, 0);

  const resuming = resume !== null && resumeLeft > 0;
  const waiting = !resuming && nextAvailableAt !== null && waitLeft > 0;
  const hasResult = !resuming && topic.lastAttemptId !== null;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 lg:py-8">
      <Link href="/skills" className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> {BACK_LINK}
      </Link>

      <div className="mt-2 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-10 max-lg:contents">
          <section className="flex flex-col gap-3">
            <h1 className="text-3xl font-extrabold text-foreground">Đánh giá {'kỹ\u00a0năng'} {topic.name}</h1>
            <p className="text-muted-foreground"><Standing rating={topic.rating} /></p>
            <RatingRuler to={topic.rating} pin className="mt-2" />
          </section>
          {topic.domains.length > 0 && (
            <section aria-labelledby="content-heading" className="flex flex-col gap-3 max-lg:order-3">
              <div>
                <h2 id="content-heading" className="text-lg font-bold text-foreground">Nội dung đánh giá</h2>
                <p className="text-sm text-muted-foreground">20 câu chia đều cho {topic.domains.length} phần</p>
              </div>
              <ul className="divide-y border-y">
                {topic.domains.map((d) => <li key={d} className="py-2.5 font-medium text-foreground">{d}</li>)}
              </ul>
            </section>
          )}
        </div>

        <aside aria-label="Bắt đầu bài đánh giá" className="flex h-fit flex-col gap-6 rounded-xl border bg-card p-6 shadow-sm max-lg:order-2">
          <p className="text-lg text-foreground"><strong className="font-bold">20 câu</strong> trong <strong className="font-bold">25 phút</strong></p>
          <div className="flex flex-col gap-2">
            {!waiting && (
              <Button size="lg" isLoading={busy} onClick={onStart}>
                {resuming && <Play data-icon="inline-start" aria-hidden />}
                {resuming ? `Làm tiếp câu ${resume.position}` : topic.rating === null ? 'Bắt đầu' : 'Làm lại bài đánh giá'}
              </Button>
            )}
            {hasResult && (
              <Button size="lg" variant={waiting ? 'default' : 'outline'} disabled={busy} onClick={onShowResult}>Xem kết quả gần nhất</Button>
            )}
            {resuming && (
              <p className="text-sm text-foreground">
                Còn <span className="font-mono font-semibold">{formatClock(resumeLeft)}</span>, đã làm {resume.position - 1} trên {resume.total} câu
              </p>
            )}
            {waiting && <p className="text-sm text-muted-foreground">Có thể làm lại từ {fmt(nextAvailableAt, 'HH:mm, dd/MM')}</p>}
          </div>
          <ul className="flex flex-col gap-4 border-t pt-6">
            {RULES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="font-semibold text-foreground">{title}</p>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
  );
}

function Standing({ rating }: { rating: number | null }) {
  if (rating === null) return 'Bạn chưa đo kỹ năng này. Kết quả đầu tiên sẽ là mốc để theo dõi tiến bộ.';
  const next = nextMark(rating);
  if (!next) return 'Bạn đang ở mức Vững, mức cao nhất của bài đánh giá.';
  return (
    <>
      Bạn đang ở mức {MASTERY_LABEL[masteryLevel(rating)]}, còn <strong className="font-semibold text-foreground">{next.left} điểm</strong> nữa để lên {MASTERY_LABEL[next.level]}.
    </>
  );
}

export function AssessmentIntroSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 lg:py-8" role="status" aria-busy="true" aria-label="Đang tải">
      <Skeleton className="my-3 h-5 w-40" />
      <div className="mt-2 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-10 max-lg:contents">
          <div className="flex flex-col gap-3">
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-6 w-3/5" />
            <Skeleton className="mt-11 h-2.5 w-full rounded-full" />
            <Skeleton className="h-8 w-full" />
          </div>
          <div className="flex flex-col gap-4 max-lg:order-3">
            <Skeleton className="h-7 w-44" />
            {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-7 w-full" />)}
          </div>
        </div>
        <div className="flex h-fit flex-col gap-6 rounded-xl border bg-card p-6 max-lg:order-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-11 w-full" />
          <div className="flex flex-col gap-4 border-t pt-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="size-5 shrink-0" />
                <div className="flex flex-1 flex-col gap-1.5"><Skeleton className="h-5 w-4/5" /><Skeleton className="h-4 w-full" /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
