'use client';

import { useEffect, useRef, useState } from 'react';
import { textBlocks } from '@/lib/course-text';
import { cn } from '@/lib/utils';

export function CourseDescription({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // Chỉ thu gọn khi phần bị giấu đủ dài để đáng một lần bấm.
  useEffect(() => {
    const el = ref.current;
    if (el) setLong(el.scrollHeight > el.clientHeight + 24);
  }, [text]);

  return (
    <>
      <div
        ref={ref}
        className={cn(
          'flex max-w-[70ch] flex-col gap-4 leading-relaxed text-foreground',
          !open && 'max-h-56 overflow-hidden',
          !open && long && '[mask-image:linear-gradient(to_bottom,black_65%,transparent)]',
        )}
      >
        {textBlocks(text).map((b, i) =>
          b.type === 'p' ? (
            <p key={i} className="text-pretty whitespace-pre-line">{b.text}</p>
          ) : (
            <ul key={i} className="flex list-disc flex-col gap-1.5 pl-5 marker:text-muted-foreground">
              {b.items.map((t, j) => <li key={j}>{t}</li>)}
            </ul>
          ),
        )}
      </div>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="mt-2 min-h-11 cursor-pointer rounded-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {open ? 'Thu gọn' : 'Đọc hết mô tả'}
        </button>
      )}
    </>
  );
}
