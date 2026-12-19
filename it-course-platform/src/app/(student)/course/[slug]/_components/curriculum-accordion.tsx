'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CirclePlay, Code2, FileQuestion, FileText, ListChecks, Play, type LucideIcon } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { useEnrollmentStore } from '@/lib/enrollment-store';
import { isStaff } from '@/lib/instructor-role';
import { cn } from '@/lib/utils';
import { countItems, curriculumSummary, formatHoursMinutes, type CurriculumSection } from '@/types/catalog';
import { formatDuration } from '@/types/curriculum';
import { PreviewDialog } from './preview-dialog';

type Item = CurriculumSection['items'][number];
type Props = { slug: string; courseId: string; sections: CurriculumSection[] };
type Kind = { icon: LucideIcon; tone: string; label?: string; note?: string; path?: string };

const KIND: Record<Item['type'], Kind> = {
  lecture: { icon: CirclePlay, tone: 'text-primary', path: 'lecture' },
  quiz: { icon: FileQuestion, tone: 'text-tertiary', label: 'Quiz', note: 'Trắc nghiệm', path: 'quiz' },
  coding_exercise: { icon: Code2, tone: 'text-brand-accent-strong', label: 'Bài code', note: 'Chấm tự động', path: 'code' },
  practice_test: { icon: ListChecks, tone: 'text-success', label: 'Kiểm tra cuối khoá' },
};
const PDF: Kind = { icon: FileText, tone: 'text-primary', label: 'PDF', path: 'lecture' };

const lectureMeta = (items: Item[]) =>
  `${countItems(items, 'lecture')} bài giảng · ${formatHoursMinutes(items.reduce((n, i) => n + i.durationSec, 0))}`;

// Trang được cache chung nên trạng thái ghi danh lấy ở client. Tài khoản nghiệp vụ không học → bỏ qua.
function useEnrolled(courseId: string) {
  const { data: session } = authClient.useSession();
  const learner = !!session && !isStaff(session.user);
  useEffect(() => {
    if (learner && !useEnrollmentStore.getState().enrollments) useEnrollmentStore.getState().load().catch(() => {});
  }, [learner]);
  return useEnrollmentStore((s) => s.enrollments?.some((e) => e.course.id === courseId) ?? false);
}

function usePreviewDialog(slug: string) {
  const [item, setItem] = useState<Item | null>(null);
  return {
    open: setItem,
    dialog: item && <PreviewDialog slug={slug} itemId={item.id} title={item.title} open onOpenChange={(o) => !o && setItem(null)} />,
  };
}

// Số quiz / bài code của một chương, thấy được cả khi chương đang đóng.
function GradedBadges({ items }: { items: Item[] }) {
  const quiz = countItems(items, 'quiz');
  const code = countItems(items, 'coding_exercise');
  if (!quiz && !code) return null;
  return (
    <span className="flex shrink-0 flex-wrap gap-1.5">
      {code > 0 && <Badge variant="accent"><Code2 data-icon="inline-start" />{code} bài code</Badge>}
      {quiz > 0 && <Badge variant="tertiary"><FileQuestion data-icon="inline-start" />{quiz} quiz</Badge>}
    </span>
  );
}

// Cả dòng là vùng bấm khi bài mở được (xem thử, hoặc đã ghi danh).
function Row({ item, slug, enrolled, onPreview }: {
  item: Item;
  slug: string;
  enrolled: boolean;
  onPreview: (i: Item) => void;
}) {
  const k = item.lectureKind === 'document' ? PDF : KIND[item.type];
  const canPreview = item.isPreview && !enrolled;
  const href = enrolled && k.path ? `/learn/${slug}/${k.path}/${item.id}` : null;
  const Icon = canPreview ? Play : k.icon;
  const cls = cn(
    'flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left text-sm sm:pr-5 sm:pl-17',
    (href || canPreview) && 'cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset',
    canPreview ? 'bg-(--primary-light) hover:bg-accent' : href && 'hover:bg-muted',
  );
  const body = (
    <>
      <Icon className={cn('size-4 shrink-0', k.tone, canPreview && 'fill-current')} aria-hidden />
      <span className="flex min-w-0 flex-1 flex-col gap-x-3 sm:flex-row sm:items-center sm:justify-between">
        <span className={cn('text-pretty text-foreground', k.label && 'font-medium')}>{item.title}</span>
        {k.label && <span className={cn('shrink-0 text-xs font-medium', k.tone)}>{k.label}{k.note && ` · ${k.note}`}</span>}
      </span>
      {canPreview && <span className="shrink-0 font-semibold text-primary">Xem thử</span>}
      {item.durationSec > 0 && <span className="shrink-0 text-right font-mono text-xs text-muted-foreground tabular-nums">{formatDuration(item.durationSec)}</span>}
    </>
  );
  if (href) return <Link href={href} className={cls}>{body}</Link>;
  if (canPreview) return <button type="button" onClick={() => onPreview(item)} className={cls}>{body}</button>;
  return <div className={cls}>{body}</div>;
}

// Danh sách đóng mở: tiêu đề chương mang sẵn số bài chấm điểm.
export function CurriculumAccordion({ slug, courseId, sections }: Props) {
  const enrolled = useEnrolled(courseId);
  const { open: onPreview, dialog } = usePreviewDialog(slug);
  const [open, setOpen] = useState<string[]>(sections[0] ? [sections[0].id] : []);
  const allOpen = open.length === sections.length;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-foreground">Nội dung khoá học</h2>
          <p className="mt-1 text-sm text-muted-foreground">{sections.length} chương · {curriculumSummary(sections.flatMap((s) => s.items))}</p>
        </div>
        <Button variant="ghost" className="-mr-3 text-primary max-sm:-ml-4" onClick={() => setOpen(allOpen ? [] : sections.map((s) => s.id))}>
          {allOpen ? 'Thu gọn tất cả' : 'Mở tất cả'}
        </Button>
      </div>
      <Accordion multiple value={open} onValueChange={setOpen} className="overflow-hidden rounded-xl border bg-card">
        {sections.map((s, i) => (
          <AccordionItem key={s.id} value={s.id}>
            <AccordionTrigger className="items-center gap-4 rounded-none px-4 py-3.5 hover:bg-muted hover:no-underline focus-visible:ring-inset aria-expanded:bg-muted sm:px-5">
              <span
                className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-sm font-bold text-secondary-foreground tabular-nums transition-colors group-aria-expanded/accordion-trigger:bg-primary group-aria-expanded/accordion-trigger:text-primary-foreground"
                aria-hidden
              >
                {i + 1}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-x-4 gap-y-1.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="min-w-0">
                  <span className="block text-base leading-snug font-semibold text-pretty text-foreground">{s.title}</span>
                  <span className="block text-sm font-normal text-muted-foreground">{lectureMeta(s.items)}</span>
                </span>
                <GradedBadges items={s.items} />
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-0 [&_a]:no-underline">
              <ul className="divide-y border-t">
                {s.items.map((it) => (
                  <li key={it.id}><Row item={it} slug={slug} enrolled={enrolled} onPreview={onPreview} /></li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {dialog}
    </>
  );
}
