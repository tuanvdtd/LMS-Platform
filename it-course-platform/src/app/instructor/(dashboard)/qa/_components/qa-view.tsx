'use client';

import { PAGE, PageHeader } from '@/components/layout/instructor-page';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { QaBoard, type QaApi } from '@/components/qa/qa-board';
import { ListFooter } from '@/components/shared/list-controls';
import type { LocalQuestion } from '@/components/qa/qa-thread';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { listCourseOptions } from '@/lib/api/instructor-courses';
import { deleteInstructorAnswer, deleteInstructorQuestion, listInstructorQuestions, postInstructorAnswer } from '@/lib/api/qa';

// Giảng viên không ghi danh khoá mình → dẫn sang trang khoá công khai thay vì /learn.
const context = (q: LocalQuestion) => (
  <p className="pt-3 text-xs text-muted-foreground">
    <Link href={`/course/${q.course.slug}`} className="font-medium text-foreground hover:underline">{q.course.title}</Link>
    {q.item && <> · {q.item.title}</>}
  </p>
);

const ALL = 'all';

type Filter = 'unanswered' | 'all';

// Hỏi đáp của giảng viên: mặc định câu chưa có giảng viên trả lời, lọc theo khoá.
export function QAView() {
  const [filter, setFilter] = useState<Filter>('unanswered');
  const [courseId, setCourseId] = useState(ALL);
  const [courses, setCourses] = useState<Record<string, string>>({ [ALL]: 'Tất cả khoá học' });
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<{ total: number; pageSize: number }>();

  useEffect(() => {
    listCourseOptions().then(
      (l) => setCourses({ [ALL]: 'Tất cả khoá học', ...Object.fromEntries(l.map((c) => [c.id, c.title])) }),
      () => undefined, // không tải được danh sách khoá vẫn xem "Tất cả khoá học" được
    );
  }, []);

  const api = useMemo<QaApi>(
    () => ({
      // Mỗi trang một lần tải (board remount theo key), không có "Xem thêm".
      list: () =>
        listInstructorQuestions({
          courseId: courseId === ALL ? undefined : courseId,
          unanswered: filter === 'unanswered' ? '1' : undefined,
          page,
        }).then((p) => {
          setMeta({ total: p.total, pageSize: p.pageSize });
          return { ...p, nextCursor: null };
        }),
      answer: (qid, body, replyToAnswerId) => postInstructorAnswer(qid, { body, replyToAnswerId }),
      removeQuestion: deleteInstructorQuestion,
      removeAnswer: deleteInstructorAnswer,
    }),
    [courseId, filter, page],
  );

  return (
    <div className={PAGE}>
      <PageHeader
        title="Hỏi đáp"
        actions={
          <>
        <Select items={courses} value={courseId} onValueChange={(v) => { if (v) { setCourseId(v); setPage(1); } }}>
          <SelectTrigger className="h-11 w-full bg-card sm:w-64" aria-label="Lọc theo khoá học">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {Object.entries(courses).map(([id, title]) => (
                <SelectItem key={id} value={id}>
                  {title}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <ToggleGroup
          variant="outline"
          aria-label="Lọc câu hỏi"
          value={[filter]}
          onValueChange={(v) => {
            const f = v[0] as Filter | undefined;
            if (f) { setFilter(f); setPage(1); }
          }}
        >
          {(['unanswered', 'all'] as const).map((f) => (
            <ToggleGroupItem key={f} value={f} className="h-11">
              {f === 'unanswered' ? 'Chưa trả lời' : 'Tất cả'}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
          </>
        }
      />
      <QaBoard
        key={`${filter}-${courseId}-${page}`}
        api={api}
        title="Câu hỏi"
        context={context}
        layout="table"
        empty={filter === 'unanswered' ? 'Không còn câu hỏi nào chờ bạn trả lời.' : 'Chưa có câu hỏi nào.'}
      />
      {meta && <ListFooter page={page} pageSize={meta.pageSize} total={meta.total} unit="câu hỏi" onPage={setPage} />}
    </div>
  );
}
