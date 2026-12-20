'use client';

import { BellRing, Check, History, Hourglass, MessageCircle, MoreHorizontal, Users } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useOpenConversation } from '@/components/messages/message-button';
import { ClientPagination } from '@/components/shared/client-pagination';
import { SearchBox, useUrlParams, useUrlSearch } from '@/components/shared/list-controls';
import { AnalyticsStudentsBody, AnalyticsStudentsSkeleton } from '@/components/skeletons/analytics-students-skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { fmtDate, fmtNum, fmtPct, lastActiveText, RISK_META } from '@/lib/analytics';
import { ALL_COURSES, getStudents } from '@/lib/api/analytics';
import { cn } from '@/lib/utils';
import type { StudentFilter, StudentRow, StudentsAnalytics, StudentSort } from '@/types/analytics';
import { AnalyticsEmpty, RetryEmpty } from '../../_components/analytics-shell';
import { CourseScopedPage } from '../../_components/course-select';
import { Num, Scorecard } from '../../_components/scorecard';
import { RiskBadge } from '../../_components/status-badge';
import { useKeyed } from '../../_components/use-keyed';
import { NudgeDialog } from './nudge-dialog';
import { codeText, itemsText, nudgedRecently, StudentSheet } from './student-sheet';

const FILTERS: StudentFilter[] = ['all', 'high', 'watch', 'ok', 'new', 'done'];
const SORTS: Record<StudentSort, string> = {
  priority: 'Cần liên hệ trước',
  inactive: 'Vắng lâu nhất',
  progress: 'Tiến độ thấp nhất',
  quiz: 'Quiz thấp nhất',
  recent: 'Mới ghi danh',
};
const isSort = (v: string | null): v is StudentSort => !!v && v in SORTS;

// key = "<courseId>|<mức>|<sắp xếp>|<trang>|<từ khoá>": loader cấp module (ổn định) để useKeyed tải đúng trang / bộ lọc.
function loadStudents(key: string) {
  const [courseId, level, sort, page, ...q] = key.split('|');
  return getStudents(courseId, { level: level as StudentFilter, sort: sort as StudentSort, page: Number(page), q: q.join('|') });
}

function studentsLead({ high, watch }: StudentsAnalytics['summary']) {
  if (!high && !watch) return <>Chưa có học viên nào cần theo dõi.</>;
  if (!high) {
    return (
      <>
        Không có học viên nguy cơ cao. <Num>{fmtNum(watch)}</Num> học viên cần theo dõi.
      </>
    );
  }
  return (
    <>
      <Num>{fmtNum(high)}</Num> học viên nguy cơ cao, nên liên hệ sớm.
      {watch > 0 && (
        <>
          {' '}
          <Num>{fmtNum(watch)}</Num> học viên khác cần theo dõi.
        </>
      )}
    </>
  );
}

export function StudentsView() {
  return (
    <CourseScopedPage
      title="Học viên"
      description="Danh sách học viên theo thời gian chưa vào học. Vắng từ 7 đến 21 ngày cần theo dõi, trên 21 ngày có nguy cơ cao."
      allowAll
      skeleton={<AnalyticsStudentsSkeleton />}
    >
      {(course) => <Students key={course.id} courseId={course.id} />}
    </CourseScopedPage>
  );
}

type RowProps = {
  all: boolean;
  picked: Map<string, StudentRow>;
  onPick: (list: StudentRow[], on: boolean) => void;
  onView: (s: StudentRow) => void;
  onNudge: (s: StudentRow) => void;
};

const nudgeable = (s: StudentRow) => s.risk.level !== 'done';

function Students({ courseId }: { courseId: string }) {
  // Mức lọc, cách xếp, từ khoá và trang nằm trên URL: link từ tổng quan mở đúng bộ lọc, Back/Forward khôi phục đúng chỗ.
  const url = useUrlParams();
  const { params, setParams } = url;
  const { q, search, setSearch } = useUrlSearch(url);
  const initial = params.get('level');
  const filter: StudentFilter = FILTERS.includes(initial as StudentFilter) ? (initial as StudentFilter) : 'all';
  const rawSort = params.get('sort');
  const all = courseId === ALL_COURSES;
  // Xem mọi khoá không có cột quiz nên cũng không xếp theo quiz.
  const sorts = (Object.keys(SORTS) as StudentSort[]).filter((k) => !all || k !== 'quiz');
  const sort: StudentSort = isSort(rawSort) && sorts.includes(rawSort) ? rawSort : 'priority';
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  const { data, error, loading, reload } = useKeyed(`${courseId}|${filter}|${sort}|${page}|${q}`, loadStudents, { keepPrevious: true });
  // Giữ cả dòng (không chỉ id) để nhắc được học viên đã chọn ở các trang khác.
  const [picked, setPicked] = useState<Map<string, StudentRow>>(() => new Map());
  const [nudging, setNudging] = useState<StudentRow[] | null>(null);
  const [viewing, setViewing] = useState<StudentRow | null>(null);
  if (error) return <RetryEmpty title="Không thể tải danh sách học viên" onRetry={reload} />;
  if (!data) return <AnalyticsStudentsBody />;

  const { summary, counts, students: rows, total, pageSize } = data;
  const { done, total: enrollments } = summary.enrollments;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const onPick = (list: StudentRow[], on: boolean) =>
    setPicked((prev) => {
      const next = new Map(prev);
      for (const s of list) {
        if (on) next.set(s.userId, s);
        else next.delete(s.userId);
      }
      return next;
    });
  const rowProps: RowProps = { all, picked, onPick, onView: setViewing, onNudge: (s) => setNudging([s]) };
  const from = total ? (data.page - 1) * pageSize + 1 : 0;
  const to = Math.min(total, data.page * pageSize);

  return (
    <div className="flex flex-col gap-6">
      <Scorecard
        lead={studentsLead(summary)}
        main={{ label: 'Nguy cơ cao', value: fmtNum(summary.high) }}
        stats={[
          { label: 'Cần theo dõi', value: fmtNum(summary.watch) },
          { label: 'Hoạt động 7 ngày qua', value: fmtNum(summary.active7d) },
          { label: 'Tỷ lệ hoàn thành', value: fmtPct(enrollments ? (done / enrollments) * 100 : null), note: `${fmtNum(done)} trên ${fmtNum(enrollments)} lượt ghi danh` },
          { label: 'Đã ghi danh', value: fmtNum(summary.enrolled) },
        ]}
      />
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <SearchBox value={search} onChange={setSearch} label="Tìm học viên theo tên" className="lg:w-80" inputClassName="h-11 bg-card sm:h-8" />
          <div className="flex items-center gap-2">
            <Select items={SORTS} value={sort} onValueChange={(v) => v && setParams({ sort: v === 'priority' ? null : v, page: null })}>
              <SelectTrigger className="h-11 min-w-0 flex-1 bg-card sm:h-8 sm:w-52 sm:flex-none" aria-label="Sắp xếp học viên">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {sorts.map((k) => (
                    <SelectItem key={k} value={k}>
                      {SORTS[k]}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {picked.size > 0 && (
              <Button size="sm" variant="ghost" className="h-11 sm:h-8" onClick={() => setPicked(new Map())}>
                Bỏ chọn
              </Button>
            )}
            <Button size="sm" className="h-11 sm:h-8" disabled={!picked.size} onClick={() => setNudging([...picked.values()])}>
              <BellRing data-icon="inline-start" />
              {picked.size ? `Nhắc ${picked.size} học viên` : 'Chọn học viên để nhắc'}
            </Button>
          </div>
        </div>
        <ToggleGroup
          variant="outline"
          size="sm"
          className="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1 [scrollbar-width:none]"
          aria-label="Lọc theo mức nguy cơ"
          value={[filter]}
          onValueChange={(v) => {
            const f = v[0] as StudentFilter | undefined;
            if (f) setParams({ level: f === 'all' ? null : f, page: null });
          }}
        >
          {FILTERS.map((f) => (
            <ToggleGroupItem key={f} value={f} className="gap-1.5 aria-pressed:border-primary/40 aria-pressed:bg-primary-soft aria-pressed:text-primary">
              {f === 'all' ? 'Tất cả' : RISK_META[f].label}
              <span className="tabular-nums opacity-70">{counts[f]}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {total === 0 ? (
        <AnalyticsEmpty icon={Users} title={q ? `Không tìm thấy học viên tên "${q}"` : 'Không có học viên ở mức này'} />
      ) : (
        <div className="flex flex-col gap-3">
          {/* Bảng cần ~1000px mới hiện đủ cột nguy cơ; hẹp hơn thì dùng danh sách. */}
          <div className={cn('transition-opacity', loading && 'opacity-60')} aria-busy={loading}>
            <div className="hidden overflow-hidden rounded-xl border bg-card xl:block">
              <StudentTable rows={rows} {...rowProps} />
            </div>
            <StudentList rows={rows} className="xl:hidden" {...rowProps} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Hiển thị <span className="font-mono text-foreground">{from}–{to}</span> / {fmtNum(total)} học viên
            </p>
            {pageCount > 1 && <ClientPagination page={data.page} pageCount={pageCount} onPageChange={(p) => setParams({ page: p > 1 ? String(p) : null })} />}
          </div>
        </div>
      )}
      <StudentSheet
        courseId={courseId}
        student={viewing}
        onClose={() => setViewing(null)}
        onNudge={(s) => {
          setViewing(null);
          setNudging([s]);
        }}
      />
      <NudgeDialog
        courseId={courseId}
        students={nudging}
        onClose={() => setNudging(null)}
        onSent={() => {
          setPicked(new Map());
          reload();
        }}
      />
    </div>
  );
}

function RowMenu({ s, onView, onNudge }: { s: StudentRow; onView: (s: StudentRow) => void; onNudge: (s: StudentRow) => void }) {
  const { open, busy } = useOpenConversation('/instructor/messages');
  const recent = nudgedRecently(s);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" className="relative z-10 shrink-0" aria-label={`Thao tác với ${s.name}`} />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuItem onClick={() => onView(s)}>
          <History />
          Xem hoạt động
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!nudgeable(s) || recent} onClick={() => onNudge(s)}>
          <BellRing />
          Nhắc học viên
          {recent && <span className="ml-auto text-xs text-muted-foreground">Đã nhắc trong 7 ngày</span>}
        </DropdownMenuItem>
        {s.canMessage && (
          <DropdownMenuItem disabled={busy} onClick={() => open(s.userId)}>
            <MessageCircle />
            Nhắn tin
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function PickBox({ s, picked, onPick, className }: { s: StudentRow; className?: string } & Pick<RowProps, 'picked' | 'onPick'>) {
  return (
    <Checkbox
      checked={picked.has(s.userId)}
      disabled={!nudgeable(s)}
      onCheckedChange={(v) => onPick([s], v === true)}
      aria-label={`Chọn ${s.name}`}
      className={cn('after:-inset-3.5', className)}
    />
  );
}

function PickAll({ rows, picked, onPick }: { rows: StudentRow[] } & Pick<RowProps, 'picked' | 'onPick'>) {
  const list = rows.filter(nudgeable);
  const all = list.length > 0 && list.every((s) => picked.has(s.userId));
  return <Checkbox checked={all} disabled={!list.length} onCheckedChange={(v) => onPick(list, v === true)} aria-label="Chọn tất cả học viên ở trang này" className="after:-inset-3.5" />;
}

function NudgeResult({ returned }: { returned: boolean }) {
  return returned ? (
    <Badge variant="success">
      <Check aria-hidden />
      Đã quay lại học
    </Badge>
  ) : (
    <Badge variant="secondary">
      <Hourglass aria-hidden />
      Chưa quay lại
    </Badge>
  );
}

// Ô chọn và menu nằm trong dòng bấm được: chặn click (kể cả từ menu render qua portal) khỏi mở drawer.
const stop = (e: React.MouseEvent) => e.stopPropagation();

function MoreCourses({ s }: { s: StudentRow }) {
  if (s.courses.length < 2) return null;
  return <p className="text-xs text-muted-foreground">và {s.courses.length - 1} khoá khác</p>;
}

function StudentTable({ rows, all, picked, onPick, onView, onNudge }: { rows: StudentRow[] } & RowProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10">
            <PickAll rows={rows} picked={picked} onPick={onPick} />
          </TableHead>
          <TableHead className="min-w-44">Học viên</TableHead>
          {all && <TableHead className="min-w-56">Khoá học gần nhất</TableHead>}
          <TableHead className="min-w-36">Tiến độ</TableHead>
          <TableHead className="whitespace-nowrap">Hoạt động cuối</TableHead>
          {!all && (
            <>
              <TableHead className="whitespace-nowrap text-right">Bài đã học</TableHead>
              <TableHead className="whitespace-nowrap text-right">Quiz lượt đầu</TableHead>
              <TableHead className="whitespace-nowrap text-right">Bài code</TableHead>
            </>
          )}
          <TableHead className="whitespace-nowrap">Mức nguy cơ</TableHead>
          <TableHead className="whitespace-nowrap">Nhắc gần nhất</TableHead>
          <TableHead className="w-12">
            <span className="sr-only">Thao tác</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((s) => {
          const c = s.courses[0];
          return (
            <TableRow key={s.userId} className="group cursor-pointer" onClick={() => onView(s)}>
              <TableCell onClick={stop}>
                <PickBox s={s} picked={picked} onPick={onPick} />
              </TableCell>
              <TableCell>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onView(s);
                  }}
                  className="rounded-sm text-left font-medium text-foreground outline-none group-hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {s.name}
                </button>
                <p className="whitespace-nowrap text-xs text-muted-foreground">Ghi danh {fmtDate(c.enrolledAt)}</p>
              </TableCell>
              {all && (
                <TableCell className="whitespace-normal">
                  <p className="line-clamp-2 text-sm">{c.courseTitle}</p>
                  <MoreCourses s={s} />
                </TableCell>
              )}
              <TableCell>
                <span className="flex items-center gap-2">
                  <Progress value={c.progressPct} className="flex-1" aria-label={`Tiến độ ${fmtPct(c.progressPct)}`} />
                  <span className="w-12 text-right font-mono text-xs">{fmtPct(c.progressPct)}</span>
                </span>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">{lastActiveText(s.lastActiveAt)}</TableCell>
              {!all && (
                <>
                  <TableCell className="text-right font-mono">{itemsText(c)}</TableCell>
                  <TableCell className="text-right font-mono">{fmtPct(c.quiz.avgFirstPct)}</TableCell>
                  <TableCell className="text-right font-mono">{codeText(c)}</TableCell>
                </>
              )}
              <TableCell>
                <RiskBadge level={s.risk.level} />
              </TableCell>
              <TableCell className="text-sm">
                {s.lastNudge ? (
                  <span className="flex flex-col items-start gap-1">
                    {fmtDate(s.lastNudge.at)}
                    <NudgeResult returned={s.lastNudge.returned} />
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell onClick={stop}>
                <RowMenu s={s} onView={onView} onNudge={onNudge} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      <dt>{label}</dt>
      <dd className="flex items-center gap-1.5 font-medium text-foreground">{children}</dd>
    </div>
  );
}

function StudentList({ rows, className, ...props }: { rows: StudentRow[]; className?: string } & RowProps) {
  return (
    <div className={cn('overflow-hidden rounded-xl border bg-card', className)}>
      <div className="flex items-center gap-3 border-b px-4 py-2.5 text-sm text-muted-foreground">
        <PickAll rows={rows} picked={props.picked} onPick={props.onPick} />
        Chọn cả trang
      </div>
      <ul>
        {rows.map((s) => (
          <StudentItem key={s.userId} s={s} {...props} />
        ))}
      </ul>
    </div>
  );
}

function StudentItem({ s, all, picked, onPick, onView, onNudge }: { s: StudentRow } & RowProps) {
  const c = s.courses[0];
  return (
    <li className="relative flex gap-3 border-b px-4 py-3.5 transition-colors last:border-b-0 hover:bg-primary-soft/50">
      <PickBox s={s} picked={picked} onPick={onPick} className="relative z-10 mt-1" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <button
            type="button"
            onClick={() => onView(s)}
            className="rounded-sm text-left font-semibold text-foreground outline-none after:absolute after:inset-0 after:content-[''] hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {s.name}
          </button>
          <RiskBadge level={s.risk.level} />
        </div>
        {all && (
          <div>
            <p className="text-sm text-foreground">{c.courseTitle}</p>
            <MoreCourses s={s} />
          </div>
        )}
        <dl className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <Meta label="Tiến độ">
            <Progress value={c.progressPct} className="w-14" aria-hidden />
            <span className="font-mono">{fmtPct(c.progressPct)}</span>
          </Meta>
          <Meta label="Hoạt động cuối">{lastActiveText(s.lastActiveAt)}</Meta>
          {!all && (
            <>
              <Meta label="Bài đã học">
                <span className="font-mono">{itemsText(c)}</span>
              </Meta>
              <Meta label="Quiz lượt đầu">
                <span className="font-mono">{fmtPct(c.quiz.avgFirstPct)}</span>
              </Meta>
              <Meta label="Bài code">
                <span className="font-mono">{codeText(c)}</span>
              </Meta>
            </>
          )}
          <Meta label="Ghi danh">{fmtDate(c.enrolledAt)}</Meta>
          {s.lastNudge && (
            <Meta label="Nhắc">
              {fmtDate(s.lastNudge.at)}
              <NudgeResult returned={s.lastNudge.returned} />
            </Meta>
          )}
        </dl>
      </div>
      <RowMenu s={s} onView={onView} onNudge={onNudge} />
    </li>
  );
}
