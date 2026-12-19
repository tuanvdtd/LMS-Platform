'use client';

import { BellRing, BookCheck, ClipboardCheck, Code2, Send, UserPlus } from 'lucide-react';
import { MessageButton } from '@/components/messages/message-button';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { fmtDate, fmtPct, lastActiveText, NUDGE_TEMPLATES, VERDICT_META, withinDays } from '@/lib/analytics';
import { getStudentDetail } from '@/lib/api/analytics';
import type { StudentCourse, StudentRow, TimelineEvent } from '@/types/analytics';
import { RiskBadge } from '../../_components/status-badge';
import { useKeyed } from '../../_components/use-keyed';
import { StudyDaysChart } from './study-days-chart';

const EVENT_ICON = { enrolled: UserPlus, lecture_completed: BookCheck, quiz: ClipboardCheck, submission: Code2, nudge: Send } as const;

function eventText(e: TimelineEvent): string {
  switch (e.kind) {
    case 'enrolled':
      return 'Ghi danh khoá học';
    case 'lecture_completed':
      return `Hoàn thành bài giảng "${e.title}"`;
    case 'quiz':
      return `Nộp "${e.title}" lần ${e.attemptNo}: ${fmtPct(e.scorePct)} · ${e.passed ? 'Đạt' : 'Chưa đạt'}`;
    case 'submission':
      return `Nộp bài code "${e.title}": ${VERDICT_META[e.status].label} · ${e.score} điểm`;
    case 'nudge':
      return `Được nhắc (${NUDGE_TEMPLATES[e.nudgeKind].label.toLowerCase()})`;
  }
}

// BE chặn nhắc lại cùng học viên trong 7 ngày.
export const nudgedRecently = (s: StudentRow) => !!s.lastNudge && withinDays(s.lastNudge.at, 7);

export const codeText = ({ code }: StudentCourse) => (code.total ? `${code.passed}/${code.total}` : '—');

export const itemsText = ({ items }: StudentCourse) => (items.total ? `${items.done}/${items.total}` : '—');

function CourseStats({ c, titled }: { c: StudentCourse; titled: boolean }) {
  return (
    <li className="flex flex-col gap-2.5 py-4 first:pt-0 last:pb-0">
      {titled && <h3 className="text-sm font-semibold text-foreground">{c.courseTitle}</h3>}
      <div className="flex items-center gap-3">
        <Progress value={c.progressPct} className="flex-1" aria-label={`Tiến độ ${fmtPct(c.progressPct)}`} />
        <span className="font-mono text-sm">{fmtPct(c.progressPct)}</span>
      </div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div>
          <dt className="text-muted-foreground">Ghi danh</dt>
          <dd>{fmtDate(c.enrolledAt)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Hoạt động cuối</dt>
          <dd>{lastActiveText(c.lastActiveAt)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Bài đã học</dt>
          <dd className="font-mono">{itemsText(c)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Quiz lượt đầu TB</dt>
          <dd className="font-mono">{fmtPct(c.quiz.avgFirstPct)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Bài code đạt</dt>
          <dd className="font-mono">{codeText(c)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{c.completedAt ? 'Hoàn thành khoá' : 'Đang dừng ở'}</dt>
          <dd>{c.completedAt ? fmtDate(c.completedAt) : (c.lastItem?.title ?? 'Chưa mở bài nào')}</dd>
        </div>
      </dl>
    </li>
  );
}

// Chỉ dữ liệu trong khoá: tiến độ, quiz, bài code, lần nhắc. Không có email, không có điểm kỹ năng Elo cá nhân.
export function StudentSheet({
  courseId,
  student,
  onClose,
  onNudge,
}: {
  courseId: string;
  student: StudentRow | null;
  onClose: () => void;
  onNudge: (s: StudentRow) => void;
}) {
  const { data } = useKeyed(student ? `${courseId}/${student.userId}` : null, getStudentDetail);
  const recent = !!student && nudgedRecently(student);
  const many = !!student && student.courses.length > 1;
  return (
    <Sheet open={!!student} onOpenChange={(o) => { if (!o) onClose(); }}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        {student && (
          <>
            <SheetHeader>
              <SheetTitle>{student.name}</SheetTitle>
              <SheetDescription>
                {many ? `Ghi danh ${student.courses.length} khoá của bạn` : student.courses[0].courseTitle}
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 flex flex-col gap-5 overflow-y-auto px-4">
              <RiskBadge level={student.risk.level} />
              <ul className="flex flex-col divide-y">
                {student.courses.map((c) => (
                  <CourseStats key={c.courseId} c={c} titled={many} />
                ))}
              </ul>
              <section className="flex flex-col gap-2">
                <h3 className="font-semibold text-foreground">Số ngày học mỗi tuần</h3>
                {data ? <StudyDaysChart weekly={data.weekly} /> : <Skeleton className="h-32 w-full" />}
              </section>
              <section className="flex flex-col gap-2">
                <h3 className="font-semibold text-foreground">Hoạt động gần đây</h3>
                {!data ? (
                  <div className="flex flex-col gap-2">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Skeleton key={i} className="h-8 w-full" />
                    ))}
                  </div>
                ) : (
                  <ol className="flex flex-col gap-2.5">
                    {data.timeline.map((e, i) => {
                      const Icon = EVENT_ICON[e.kind];
                      return (
                        <li key={i} className="flex gap-2.5 text-sm">
                          <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                          <span className="min-w-0 flex-1">
                            <span className="block">{eventText(e)}</span>
                            <span className="block text-xs text-muted-foreground">
                              {fmtDate(e.at)}
                              {many && ` · ${e.courseTitle}`}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>
            </div>
            <SheetFooter className="border-t">
              <div className="flex flex-wrap gap-2">
                <Button disabled={student.risk.level === 'done' || recent} onClick={() => onNudge(student)}>
                  <BellRing data-icon="inline-start" />
                  Nhắc học viên này
                </Button>
                <MessageButton userId={student.userId} canMessage={student.canMessage} basePath="/instructor/messages" size="default" className="sm:h-9" />
              </div>
              {recent && <p className="text-xs text-muted-foreground">Đã nhắc trong 7 ngày qua.</p>}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
