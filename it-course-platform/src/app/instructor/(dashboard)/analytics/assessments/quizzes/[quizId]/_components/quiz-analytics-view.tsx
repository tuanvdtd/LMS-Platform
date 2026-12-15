'use client';

import { PAGE, PAGE_TITLE } from '@/components/layout/instructor-page';
import { AlertTriangle, ArrowLeft, Check, Pencil } from 'lucide-react';
import Link from 'next/link';
import { AnalyticsQuizSkeleton } from '@/components/skeletons/analytics-quiz-skeleton';
import { fmtNum, fmtPct } from '@/lib/analytics';
import { getQuizAnalytics } from '@/lib/api/analytics';
import { cn } from '@/lib/utils';
import type { QuestionAnalytics, QuizAnalytics } from '@/types/analytics';
import { AnalyticsEmpty, Panel } from '../../../../_components/analytics-shell';
import { Num, Scorecard } from '../../../../_components/scorecard';
import { useKeyed } from '../../../../_components/use-keyed';
import { ScoreHistogram } from './score-histogram';

function quizLead(s: QuizAnalytics['summary']) {
  if (s.n === 0) return <>Chưa có học viên nào làm quiz này.</>;
  return (
    <>
      <Num>{fmtPct(s.passRateFirstPct)}</Num> học viên đạt ngay lượt đầu, sau cùng <Num>{fmtPct(s.passRateFinalPct)}</Num> đạt.
    </>
  );
}

export function QuizAnalyticsView({ quizId }: { quizId: string }) {
  const { data, error } = useKeyed(quizId, getQuizAnalytics);
  if (error) {
    return (
      <div className={PAGE}>
        <AnalyticsEmpty icon={AlertTriangle} title="Không tìm thấy quiz">Quiz đã bị xoá hoặc không thuộc khoá của bạn.</AnalyticsEmpty>
      </div>
    );
  }
  if (!data) return <AnalyticsQuizSkeleton />;
  const { quiz, summary } = data;
  return (
    <div className={PAGE}>
      <div className="flex flex-col gap-2">
        <Link
          href={`/instructor/analytics/assessments?course=${quiz.courseId}`}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Chất lượng bài kiểm tra
        </Link>
        <h1 className={PAGE_TITLE}>{quiz.title}</h1>
        <p className="text-sm text-muted-foreground">
          Lượt làm đầu tiên của {fmtNum(summary.n)} học viên · điểm đạt {quiz.passScorePct}%
        </p>
      </div>
      <Scorecard
        lead={quizLead(summary)}
        main={{ label: 'Đạt ngay lượt đầu', value: fmtPct(summary.passRateFirstPct) }}
        stats={[
          { label: 'Đạt sau cùng', value: fmtPct(summary.passRateFinalPct) },
          { label: 'Điểm TB lượt đầu', value: fmtPct(summary.meanPct), note: `Trung vị ${fmtPct(summary.medianPct)}` },
          { label: 'Số lượt TB đến khi đạt', value: summary.avgAttemptsToPass === null ? '—' : fmtNum(summary.avgAttemptsToPass) },
        ]}
      />
      <Panel title="Phân bố điểm lượt đầu" description={`Cột xanh: khoảng điểm từ ${quiz.passScorePct}% trở lên (đạt).`}>
        <ScoreHistogram bins={data.histogram} passPct={quiz.passScorePct} />
      </Panel>
      <Panel title="Từng câu hỏi" description="Tỉ lệ học viên chọn từng phương án ở lượt làm đầu tiên.">
        <ol className="flex flex-col gap-3">
          {data.questions.map((q) => (
            <QuestionCard key={q.id} q={q} quiz={quiz} />
          ))}
        </ol>
      </Panel>
    </div>
  );
}

function QuestionCard({ q, quiz }: { q: QuestionAnalytics; quiz: QuizAnalytics['quiz'] }) {
  return (
    <li className="flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-start gap-3">
        <span className="font-mono text-sm text-muted-foreground">#{q.position + 1}</span>
        <p className="line-clamp-2 min-w-0 flex-1 font-medium text-foreground">{q.stem}</p>
        <Link
          href={`/instructor/courses/${quiz.courseId}/manage/quizzes/${quiz.itemId}?question=${q.id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <Pencil className="size-3.5" aria-hidden />
          Sửa câu
        </Link>
      </div>
      <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div className="flex gap-1.5">
          <dt className="text-muted-foreground">Lượt</dt>
          <dd className="font-mono">{q.n}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-muted-foreground">Trả lời đúng</dt>
          <dd className="font-mono">{q.p === null ? '—' : fmtPct(q.p * 100)}</dd>
        </div>
        {q.relatedItem && (
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">Bài giảng liên quan</dt>
            <dd>{q.relatedItem.title}</dd>
          </div>
        )}
      </dl>
      <ul className="flex flex-col gap-1.5" aria-label="Tỉ lệ chọn từng phương án">
        {q.options.map((o) => (
          <li key={o.id} className="grid grid-cols-[1fr_minmax(6rem,12rem)_4.5rem] items-center gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-1.5">
              {o.isCorrect ? <Check className="size-4 shrink-0 text-success" aria-label="Đáp án đúng" /> : <span className="size-4 shrink-0" aria-hidden />}
              <span className="truncate">{o.content}</span>
            </span>
            <span className="h-2 overflow-hidden rounded-full bg-secondary">
              <span className={cn('block h-full', o.isCorrect ? 'bg-success' : 'bg-muted-foreground/50')} style={{ width: `${o.pickedPct}%` }} />
            </span>
            <span className="text-right font-mono text-xs">{fmtPct(o.pickedPct)}</span>
          </li>
        ))}
      </ul>
    </li>
  );
}
