'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { PreviewCard } from '@base-ui/react/preview-card';
import { Check } from 'lucide-react';
import { CourseAction } from '@/components/shared/course-action';
import { CoursePrice } from '@/components/shared/course-price';
import { Skeleton } from '@/components/ui/skeleton';
import { getCourseDetail } from '@/lib/api/catalog-client';
import { cn } from '@/lib/utils';
import type { CourseCard } from '@/types/catalog';

const GOALS = 4;
const HEADER_CLEAR = { top: 76, right: 16, bottom: 16, left: 16 }; // không đè lên header dính 64px

// Link tới trang khoá, rê chuột (hoặc focus bàn phím) thì mở khung xem nhanh. Màn cảm ứng không có rê chuột nên bấm là vào thẳng trang khoá.
export function CourseQuickLook({ course: c, className, children }: { course: CourseCard; className?: string; children: ReactNode }) {
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger
        // Tải trước lúc khung còn đang chờ mở; lỗi thì QuickLook tự xử lý.
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') void getCourseDetail(c.slug).catch(() => {}); }}
        delay={350} closeDelay={150}
        render={<Link href={`/course/${c.slug}`} />}
        // Chuột đã sang khung thì thẻ vẫn nổi, để thấy khung đang nói về khoá nào.
        className={cn(className, 'data-popup-open:border-foreground/35 data-popup-open:bg-(--card-hover) data-popup-open:shadow-md')}
      >
        {children}
      </PreviewCard.Trigger>
      <PreviewCard.Portal>
        <PreviewCard.Positioner
          side="right"
          align="center"
          sideOffset={20}
          collisionPadding={HEADER_CLEAR}
          arrowPadding={24}
          // Thiếu chỗ bên phải thì trượt vào đè lên cột giá, không lật sang trái che cột bộ lọc.
          collisionAvoidance={{ side: 'shift', align: 'shift', fallbackAxisSide: 'none' }}
          className="z-50"
        >
          <PreviewCard.Popup className="w-80 rounded-xl border border-foreground/35 bg-popover p-5 text-popover-foreground shadow-xl outline-none transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0">
            <PreviewCard.Arrow className="-left-3.5">
              <span className="block size-7 rotate-45 rounded-bl-sm border-b border-l border-foreground/35 bg-popover" />
            </PreviewCard.Arrow>
            <QuickLook course={c} />
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}

function QuickLook({ course: c }: { course: CourseCard }) {
  const [goals, setGoals] = useState<string[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    getCourseDetail(c.slug).then(
      (d) => { if (!cancelled) setGoals(d.learningObjectives); },
      () => { if (!cancelled) setGoals([]); },
    );
    return () => { cancelled = true; };
  }, [c.slug]);

  return (
    <div className="flex flex-col gap-4">
      {goals?.length === 0 ? (
        <p className="text-sm text-pretty">{c.subtitle ?? c.title}</p>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="font-bold">Bạn sẽ học được</p>
          {goals ? (
            <ul className="flex flex-col gap-2.5 text-sm">
              {goals.slice(0, GOALS).map((g) => (
                <li key={g} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  <span className="line-clamp-3 text-pretty">{g}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col gap-2.5" aria-hidden>
              {Array.from({ length: GOALS }, (_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <CoursePrice courseId={c.id} priceAmount={c.priceAmount} className="text-lg font-extrabold" />
        <CourseAction course={c} addLabel="Thêm vào giỏ hàng" variant="default" className="h-11 grow px-3" />
      </div>
    </div>
  );
}
