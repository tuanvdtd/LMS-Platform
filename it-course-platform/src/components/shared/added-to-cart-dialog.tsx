'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, CircleCheck, Loader2, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { CourseThumb } from '@/components/shared/course-thumb';
import { Button, buttonVariants } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { apiMessage, enroll } from '@/lib/api/checkout';
import { useCartStore } from '@/lib/cart-store';
import { useEnrollmentStore } from '@/lib/enrollment-store';
import type { CourseCard } from '@/types/catalog';
import { formatPrice } from '@/types/instructor-course';

export type AddedCourse = { id: string; title: string; thumbnailUrl: string; priceAmount: number };

// Báo khoá đã vào giỏ, kèm các khoá hay được học cùng để lấy luôn.
export function AddedToCartDialog({ course, price, suggestions, cartHref, open, onOpenChange, finalFocus }: {
  course: AddedCourse;
  price: number;
  suggestions: CourseCard[];
  cartHref: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  finalFocus?: React.ComponentProps<typeof DialogContent>['finalFocus'];
}) {
  const cartLink = useRef<HTMLAnchorElement>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        initialFocus={cartLink}
        finalFocus={finalFocus}
        // Link có thể trỏ về đúng trang đang mở: không có chuyển trang nào để đóng hộp thoại.
        onClick={(e) => { if ((e.target as Element).closest('a')) onOpenChange(false); }}
        className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-xl"
      >
        <div className="flex flex-col gap-4 p-5">
          <DialogTitle className="flex items-center gap-2 pr-8">
            <CircleCheck className="size-5 shrink-0 text-success" aria-hidden /> Đã thêm vào giỏ hàng
          </DialogTitle>
          <div className="flex items-center gap-4">
            <CourseThumb src={course.thumbnailUrl} size="sm" className="max-sm:w-20" />
            <p className="line-clamp-2 min-w-0 flex-1 leading-snug font-semibold text-foreground">{course.title}</p>
            <p className="shrink-0 font-bold text-foreground tabular-nums">{formatPrice(price)}</p>
          </div>
        </div>

        {suggestions.length > 0 && (
          <section aria-labelledby="added-also" className="border-t bg-muted/60 px-5 pt-4 pb-1">
            <h3 id="added-also" className="text-sm font-bold text-foreground">Thường được học cùng</h3>
            <ul className="divide-y">
              {suggestions.map((c) => <Suggestion key={c.id} course={c} cartHref={cartHref} />)}
            </ul>
          </section>
        )}

        <div className="flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-end">
          <DialogClose render={<Button variant="ghost" className="h-11" />}>Xem tiếp</DialogClose>
          <Link ref={cartLink} href={cartHref} className={buttonVariants({ variant: 'accent', className: 'h-11 px-5' })}>
            Xem giỏ hàng
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Store có thể cũ (thêm ở tab khác): BE báo đã có thì cũng là xong.
const DONE_CODES = new Set(['ALREADY_IN_CART', 'ALREADY_ENROLLED']);

// Giỏ không nhận khoá miễn phí nên khoá 0đ được ghi danh thẳng.
function Suggestion({ course: c, cartHref }: { course: CourseCard; cartHref: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const doneLink = useRef<HTMLAnchorElement>(null);
  // Nút vừa bấm bị thay bằng link: đưa focus bàn phím sang link thay vì rơi về body.
  useEffect(() => { if (state === 'done') doneLink.current?.focus(); }, [state]);
  const paid = c.priceAmount > 0;
  const action = paid ? 'Thêm vào giỏ' : 'Ghi danh miễn phí';

  async function take() {
    setState('busy');
    try {
      if (paid) await useCartStore.getState().add(c.id);
      else await enroll(c.id);
    } catch (e) {
      const code = (e as { response?: { data?: { code?: unknown } } }).response?.data?.code;
      if (typeof code !== 'string' || !DONE_CODES.has(code)) {
        setState('idle');
        toast.error(apiMessage(e));
        return;
      }
    }
    setState('done');
    if (!paid) useEnrollmentStore.getState().load().catch(() => {});
  }

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3">
      <CourseThumb src={c.thumbnailUrl} size="sm" className="max-sm:w-20" />
      <div className="min-w-0 flex-1">
        <Link
          href={`/course/${c.slug}`}
          className="line-clamp-2 rounded-sm leading-snug font-semibold text-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {c.title}
        </Link>
        <p className="mt-1 text-sm font-bold text-foreground tabular-nums">{formatPrice(c.priceAmount)}</p>
      </div>
      {state === 'done' ? (
        <Link ref={doneLink} href={paid ? cartHref : `/learn/${c.slug}`} className={buttonVariants({ variant: 'outline', className: 'h-10 max-sm:w-full' })}>
          <Check className="text-success" aria-hidden /> {paid ? 'Đến giỏ hàng' : 'Vào học'}
        </Link>
      ) : (
        <Button variant="outline" className="h-10 max-sm:w-full" disabled={state === 'busy'} aria-busy={state === 'busy'} aria-label={`${action}: ${c.title}`} onClick={take}>
          {state === 'busy' ? <Loader2 className="animate-spin" aria-hidden /> : paid && <ShoppingCart aria-hidden />}
          {action}
        </Button>
      )}
    </li>
  );
}
