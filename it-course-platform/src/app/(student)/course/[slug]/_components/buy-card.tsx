'use client';

import { Suspense, useState } from 'react';
import Image from 'next/image';
import { Award, CirclePlay, Code2, FileQuestion, Play, type LucideIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { countItems, formatHoursMinutes, type CourseDetail, type CurriculumSection } from '@/types/catalog';
import { formatPrice } from '@/types/instructor-course';
import { BuyBox } from './buy-box';

type Props = { course: CourseDetail; sections: CurriculumSection[] };
type Fact = { icon: LucideIcon; tone: string; label: string; note: string };

function facts({ course, sections }: Props): Fact[] {
  const items = sections.flatMap((s) => s.items);
  const code = countItems(items, 'coding_exercise');
  const quiz = countItems(items, 'quiz');
  const out: Fact[] = [
    { icon: CirclePlay, tone: 'text-primary', label: `${formatHoursMinutes(course.totalDurationSec)} video`, note: `${course.lectureCount} bài giảng` },
  ];
  if (code) out.push({ icon: Code2, tone: 'text-brand-accent-strong', label: `${code} bài code`, note: 'Chấm tự động' });
  if (quiz) out.push({ icon: FileQuestion, tone: 'text-tertiary', label: `${quiz} quiz`, note: 'Trắc nghiệm' });
  if (countItems(items, 'practice_test')) out.push({ icon: Award, tone: 'text-success', label: 'Chứng chỉ', note: 'Có mã QR' });
  return out;
}

function Cover({ course }: { course: CourseDetail }) {
  const [open, setOpen] = useState(false);
  const image = (
    <Image
      src={course.thumbnailUrl}
      alt=""
      fill
      unoptimized
      sizes="(min-width:1024px) 360px, 100vw"
      className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
    />
  );
  if (!course.promoVideoUrl) return <div className="relative aspect-video bg-muted">{image}</div>;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Xem giới thiệu khoá học"
        className="group relative block aspect-video w-full cursor-pointer overflow-hidden bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {image}
        {/* Nhãn nằm góc dưới để không che chữ trên ảnh bìa. */}
        <span className="absolute bottom-3 left-3 inline-flex h-10 items-center gap-2 rounded-full bg-white pr-4 pl-1.5 text-sm font-semibold text-ink shadow-lg" aria-hidden>
          <span className="grid size-7 place-items-center rounded-full bg-ink text-white transition-colors group-hover:bg-primary">
            <Play className="size-3.5 translate-x-px fill-current" />
          </span>
          Xem giới thiệu
        </span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="pr-8">Giới thiệu khoá học</DialogTitle>
          </DialogHeader>
          <video src={course.promoVideoUrl} controls autoPlay playsInline className="aspect-video w-full rounded-md bg-black" aria-label={`Video giới thiệu: ${course.title}`} />
        </DialogContent>
      </Dialog>
    </>
  );
}

export function BuyCard(p: Props) {
  const list = facts(p);
  // Bốn cột trong 360px thì chữ rớt dòng so le → xếp 2 × 2.
  const grid = list.length > 3;
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-lg lg:sticky lg:top-header-4 lg:max-h-[calc(100dvh-var(--header-offset)-2rem)] lg:overflow-y-auto">
      <Cover course={p.course} />
      <dl
        aria-label="Khoá học gồm"
        className={cn('grid border-b', grid ? 'grid-cols-2 gap-x-3 gap-y-3.5 px-5 py-4' : 'auto-cols-fr grid-flow-col divide-x text-center')}
      >
        {list.map((f) => (
          <div key={f.label} className={grid ? 'relative pl-7.5' : 'flex flex-col items-center gap-1 px-1 py-3.5'}>
            <f.icon className={cn('size-5', f.tone, grid && 'absolute top-0 left-0')} aria-hidden />
            <dt className="text-sm leading-snug font-semibold text-balance text-foreground">{f.label}</dt>
            <dd className="text-xs text-muted-foreground">{f.note}</dd>
          </div>
        ))}
      </dl>
      <div className="p-5">
        {/* useSearchParams cần Suspense khi trang được prerender tĩnh */}
        <Suspense fallback={<p className="text-3xl leading-tight font-extrabold text-foreground">{formatPrice(p.course.priceAmount)}</p>}>
          <BuyBox course={p.course} />
        </Suspense>
      </div>
    </div>
  );
}
