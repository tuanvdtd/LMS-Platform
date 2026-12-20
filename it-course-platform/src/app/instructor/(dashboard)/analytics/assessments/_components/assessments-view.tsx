'use client';

import { ChevronRight, ClipboardCheck } from 'lucide-react';
import Link from 'next/link';
import { AnalyticsAssessmentsBody, AnalyticsAssessmentsSkeleton } from '@/components/skeletons/analytics-assessments-skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fmtNum, fmtPct } from '@/lib/analytics';
import { getAssessments } from '@/lib/api/analytics';
import { AnalyticsEmpty, Panel, RetryEmpty } from '../../_components/analytics-shell';
import { CourseScopedPage } from '../../_components/course-select';
import { useKeyed } from '../../_components/use-keyed';
import { VerdictBar, VerdictKey } from '../../_components/verdict-bar';

export function AssessmentsView() {
  return (
    <CourseScopedPage
      title="Chất lượng bài kiểm tra"
      description="Thống kê đáp án theo từng câu hỏi và các bài code học viên đang gặp khó khăn. Số liệu tính trên lượt làm đầu tiên của mỗi học viên."
      skeleton={<AnalyticsAssessmentsSkeleton />}
    >
      {(course) => <Overview key={course.id} courseId={course.id} />}
    </CourseScopedPage>
  );
}

const detail = 'inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline';

function Overview({ courseId }: { courseId: string }) {
  const { data, error, reload } = useKeyed(courseId, getAssessments);
  if (error) return <RetryEmpty title="Không thể tải số liệu" onRetry={reload} />;
  if (!data) return <AnalyticsAssessmentsBody />;
  if (!data.quizzes.length && !data.exercises.length) {
    return (
      <AnalyticsEmpty icon={ClipboardCheck} title="Khoá chưa có quiz hay bài code">
        Thêm quiz hoặc bài code trong chương trình học để xem phân tích.
      </AnalyticsEmpty>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      {data.quizzes.length > 0 && (
        <Panel title="Quiz">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quiz</TableHead>
                <TableHead className="text-right">Đã làm</TableHead>
                <TableHead className="text-right">Điểm TB lượt đầu</TableHead>
                <TableHead className="text-right">Đạt ngay lượt đầu</TableHead>
                <TableHead className="text-right">Đạt sau cùng</TableHead>
                <TableHead>
                  <span className="sr-only">Chi tiết</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.quizzes.map((q) => (
                <TableRow key={q.quizId}>
                  <TableCell>
                    <p className="font-medium text-foreground">{q.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {q.sectionTitle} · {q.questionCount} câu
                    </p>
                  </TableCell>
                  <TableCell className="text-right font-mono">{fmtNum(q.learners)}</TableCell>
                  <TableCell className="text-right font-mono">{fmtPct(q.firstAttempt.meanPct)}</TableCell>
                  <TableCell className="text-right font-mono">{fmtPct(q.firstAttempt.passRatePct)}</TableCell>
                  <TableCell className="text-right font-mono">{fmtPct(q.finalPassRatePct)}</TableCell>
                  <TableCell className="text-right">
                    <Link href={`/instructor/analytics/assessments/quizzes/${q.quizId}`} className={detail}>
                      Chi tiết
                      <ChevronRight className="size-4" aria-hidden />
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      )}
      {data.exercises.length > 0 && (
        <Panel title="Bài code" description="Mắc kẹt: đã nộp từ 3 lần nhưng chưa đạt.">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bài code</TableHead>
                <TableHead className="text-right">Đã nộp</TableHead>
                <TableHead className="text-right">Đã đạt</TableHead>
                <TableHead className="text-right">Lần nộp TB đến khi đạt</TableHead>
                <TableHead className="text-right">Đang mắc kẹt</TableHead>
                <TableHead className="min-w-48">Kết quả các bài nộp</TableHead>
                <TableHead>
                  <span className="sr-only">Chi tiết</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.exercises.map((e) => (
                <TableRow key={e.exerciseId}>
                  <TableCell className="font-medium text-foreground">{e.title}</TableCell>
                  <TableCell className="text-right font-mono">{fmtNum(e.learners)}</TableCell>
                  <TableCell className="text-right font-mono">{fmtPct(e.passRatePct)}</TableCell>
                  <TableCell className="text-right font-mono">{e.avgSubmissionsToPass === null ? '—' : fmtNum(e.avgSubmissionsToPass)}</TableCell>
                  <TableCell className="text-right font-mono">{fmtNum(e.stuck)}</TableCell>
                  <TableCell>
                    <VerdictBar verdicts={e.verdicts} legend="short" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/instructor/analytics/assessments/exercises/${e.exerciseId}`} className={detail}>
                      Chi tiết
                      <ChevronRight className="size-4" aria-hidden />
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <VerdictKey />
        </Panel>
      )}
    </div>
  );
}
