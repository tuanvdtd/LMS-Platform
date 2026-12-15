'use client';

import { PAGE, PAGE_TITLE } from '@/components/layout/instructor-page';
import { AlertTriangle, ArrowLeft, Pencil } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { MessageButton } from '@/components/messages/message-button';
import { UserAvatar } from '@/components/messages/user-avatar';
import { AnalyticsExerciseSkeleton } from '@/components/skeletons/analytics-exercise-skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fmtNum, fmtPct } from '@/lib/analytics';
import { getExerciseAnalytics } from '@/lib/api/analytics';
import { timeAgo } from '@/lib/time-ago';
import { DIFFICULTY_LABEL } from '@/lib/skills';
import type { ExerciseAnalytics } from '@/types/analytics';
import { AnalyticsEmpty, Panel } from '../../../../_components/analytics-shell';
import { Num, Scorecard } from '../../../../_components/scorecard';
import { useKeyed } from '../../../../_components/use-keyed';
import { VerdictBar } from '../../../../_components/verdict-bar';

type TestStat = ExerciseAnalytics['tests'][number];
const testName = (t: TestStat) => `Test ${t.isPublic ? 'công khai' : 'ẩn'} #${t.position + 1}`;
const STUCK_SHOWN = 5;

function StuckPanel({ learners }: { learners: ExerciseAnalytics['stuck'] }) {
  const [all, setAll] = useState(false);
  const shown = all ? learners : learners.slice(0, STUCK_SHOWN);
  return (
    <Panel title="Học viên đang mắc kẹt" description="Nộp từ 3 lần vẫn chưa đạt. Người nộp gần nhất ở trên.">
      <ul className="flex flex-col divide-y">
        {shown.map((l) => (
          <li key={l.userId} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
            <UserAvatar user={{ id: l.userId, name: l.name, image: l.image }} size="sm" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium text-foreground">{l.name}</span>
              <span className="text-xs text-muted-foreground">
                {fmtNum(l.submissions)} lần nộp · lần cuối {timeAgo(l.lastSubmittedAt)}
              </span>
            </div>
            <MessageButton userId={l.userId} canMessage={l.canMessage} basePath="/instructor/messages" />
          </li>
        ))}
      </ul>
      {learners.length > STUCK_SHOWN && (
        <button type="button" onClick={() => setAll((v) => !v)} className="w-fit text-sm font-medium text-primary hover:underline">
          {all ? 'Thu gọn' : `Xem cả ${fmtNum(learners.length)} người`}
        </button>
      )}
    </Panel>
  );
}

function exerciseLead({ learners, passed, stuck }: ExerciseAnalytics['summary']) {
  if (learners === 0) return <>Chưa có học viên nào nộp bài này.</>;
  return (
    <>
      <Num>{fmtNum(passed)}</Num> trong <Num>{fmtNum(learners)}</Num> học viên đã đạt.
      {stuck > 0 && (
        <>
          {' '}
          <Num>{fmtNum(stuck)}</Num> người đang mắc kẹt.
        </>
      )}
    </>
  );
}

export function ExerciseAnalyticsView({ exerciseId }: { exerciseId: string }) {
  const { data, error } = useKeyed(exerciseId, getExerciseAnalytics);
  if (error) {
    return (
      <div className={PAGE}>
        <AnalyticsEmpty icon={AlertTriangle} title="Không tìm thấy bài code">Bài code đã bị xoá hoặc không thuộc khoá của bạn.</AnalyticsEmpty>
      </div>
    );
  }
  if (!data) return <AnalyticsExerciseSkeleton />;
  const { exercise, summary, tests, minSample } = data;
  const enough = summary.learners >= minSample;
  const worst = tests.reduce<TestStat | null>((w, t) => (t.failRatePct !== null && (!w || t.failRatePct > (w.failRatePct ?? -1)) ? t : w), null);
  return (
    <div className={PAGE}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Link
            href={`/instructor/analytics/assessments?course=${exercise.courseId}`}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Chất lượng bài kiểm tra
          </Link>
          <h1 className={PAGE_TITLE}>{exercise.title}</h1>
          <p className="text-sm text-muted-foreground">Bài code · độ khó {DIFFICULTY_LABEL[exercise.difficulty]}</p>
        </div>
        <Link
          href={`/instructor/courses/${exercise.courseId}/manage/exercises/${exercise.itemId}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <Pencil className="size-4" aria-hidden />
          Sửa bài code
        </Link>
      </div>
      <Scorecard
        lead={exerciseLead(summary)}
        main={{ label: 'Đã đạt', value: fmtPct(summary.passRatePct) }}
        stats={[
          { label: 'Đang mắc kẹt', value: fmtNum(summary.stuck), note: 'Nộp từ 3 lần, chưa đạt' },
          { label: 'Lần nộp TB đến khi đạt', value: summary.avgSubmissionsToPass === null ? '—' : fmtNum(summary.avgSubmissionsToPass) },
          { label: 'Học viên đã nộp', value: fmtNum(summary.learners) },
          { label: 'Bài nộp đã chấm', value: fmtNum(summary.submissions) },
        ]}
      />
      {data.stuck.length > 0 && <StuckPanel learners={data.stuck} />}
      <Panel title="Kết quả các bài nộp">
        <VerdictBar verdicts={data.verdicts} legend />
      </Panel>
      {!enough && (
        <Alert variant="warning">
          <AlertTriangle aria-hidden />
          <AlertTitle>
            Chưa đủ dữ liệu ({summary.learners}/{minSample} học viên đã nộp)
          </AlertTitle>
          <AlertDescription>Tỉ lệ từng test chỉ để tham khảo. Lớp nhỏ thì vài bài nộp sai cũng đủ đẩy tỉ lệ lên cao.</AlertDescription>
        </Alert>
      )}
      {enough && worst && worst.failRatePct !== null && worst.failRatePct >= 30 && (
        <Alert variant="warning">
          <AlertTriangle aria-hidden />
          <AlertTitle>
            {testName(worst)} làm {fmtPct(worst.failRatePct)} bài nộp không qua
          </AlertTitle>
          <AlertDescription>
            {worst.isPublic
              ? 'Học viên thấy test này mà vẫn sai: xem đề đã mô tả đủ trường hợp này chưa.'
              : 'Học viên không thấy test ẩn: có thể đề chưa nói rõ trường hợp biên mà test này kiểm. Cân nhắc thêm gợi ý hoặc ví dụ.'}
          </AlertDescription>
        </Alert>
      )}
      <Panel title="Từng test" description="Tỉ lệ bài nộp đã chấm không qua test đó.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Test</TableHead>
              <TableHead>Loại</TableHead>
              <TableHead className="text-right">Đã chấm</TableHead>
              <TableHead className="text-right">Không qua</TableHead>
              <TableHead className="min-w-48">Tỉ lệ không qua</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tests.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-mono">#{t.position + 1}</TableCell>
                <TableCell>
                  <Badge variant={t.isPublic ? 'info' : 'secondary'}>{t.isPublic ? 'Công khai' : 'Ẩn'}</Badge>
                </TableCell>
                <TableCell className="text-right font-mono">{fmtNum(t.graded)}</TableCell>
                <TableCell className="text-right font-mono">{fmtNum(t.failed)}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                      <span className="block h-full bg-danger" style={{ width: `${t.failRatePct ?? 0}%` }} />
                    </span>
                    <span className="w-14 text-right font-mono text-xs">{fmtPct(t.failRatePct)}</span>
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </div>
  );
}
