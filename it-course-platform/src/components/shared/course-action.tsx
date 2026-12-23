'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Loader2, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { openAddedToCart } from '@/components/shared/added-to-cart-host';
import { Button, buttonVariants } from '@/components/ui/button';
import { apiMessage, enroll } from '@/lib/api/checkout';
import { getCourseDetail } from '@/lib/api/catalog-client';
import { authClient } from '@/lib/auth-client';
import { useCartStore } from '@/lib/cart-store';
import { useEnrollmentStore } from '@/lib/enrollment-store';
import { isStaff } from '@/lib/instructor-role';
import { loginUrlFor } from '@/lib/resume-action';
import { cn } from '@/lib/utils';
import type { CourseCard } from '@/types/catalog';

type Props = {
  course: CourseCard;
  addLabel?: string;
  variant?: 'default' | 'outline';
  className?: string;
  onAdded?: () => void; // thay cho hộp thoại "Đã thêm vào giỏ hàng"
};

// Nút mua ngay tại thẻ khoá. Không hiện với chủ khoá và tài khoản nghiệp vụ vì BE chặn cả hai.
export function CourseAction({ course: c, addLabel = 'Thêm vào giỏ', variant = 'outline', className, onAdded }: Props) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const inCart = useCartStore((s) => s.cart?.items.some((i) => i.course.id === c.id) ?? false);
  const enrolled = useEnrollmentStore((s) => s.enrollments?.some((e) => e.course.id === c.id) ?? false);
  const [busy, setBusy] = useState(false);
  const learnLink = useRef<HTMLAnchorElement>(null);
  const justEnrolled = useRef(false);
  const paid = c.priceAmount > 0;

  // Nút vừa bấm bị thay bằng link: đưa focus bàn phím sang link thay vì rơi về body.
  useEffect(() => {
    if (enrolled && justEnrolled.current) learnLink.current?.focus({ preventScroll: true });
    justEnrolled.current = false;
  }, [enrolled]);

  if (session && (isStaff(session.user) || session.user.id === c.instructor.id)) return null;

  const base = cn('relative h-9 max-sm:h-11', className);
  if (enrolled) {
    return (
      <Link ref={learnLink} href={`/learn/${c.slug}`} aria-label={`Vào học: ${c.title}`} className={buttonVariants({ variant: 'outline', className: base })}>
        Vào học
      </Link>
    );
  }
  if (inCart) {
    return (
      <Link href="/cart" data-course-action={c.id} aria-label={`Đến giỏ hàng: ${c.title}`} className={buttonVariants({ variant: 'outline', className: base })}>
        <Check className="text-success" aria-hidden /> Đến giỏ hàng
      </Link>
    );
  }

  async function take() {
    if (!session) return router.push(loginUrlFor(`/course/${c.slug}`, '', paid ? 'add-to-cart' : 'enroll'));
    setBusy(true);
    try {
      if (paid) {
        if (!onAdded) void getCourseDetail(c.slug).catch(() => {}); // tải trước gợi ý cho hộp thoại
        await useCartStore.getState().add(c.id);
        if (onAdded) onAdded();
        else await openAddedToCart(c, session.user.id);
      } else {
        await enroll(c.id);
        justEnrolled.current = true;
        await useEnrollmentStore.getState().load().catch(() => {});
        toast.success(`Đã ghi danh “${c.title}”`);
      }
    } catch (e) {
      toast.error(apiMessage(e));
      // Khoá có thể đã được thêm hoặc ghi danh ở tab khác: tải lại để nút về đúng trạng thái.
      useCartStore.getState().refresh().catch(() => {});
      useEnrollmentStore.getState().load().catch(() => {});
    } finally {
      setBusy(false);
    }
  }

  const label = paid ? addLabel : 'Ghi danh ngay';
  return (
    <Button
      variant={variant}
      className={base}
      disabled={busy || isPending}
      aria-busy={busy}
      aria-label={`${label}: ${c.title}`}
      data-course-action={c.id}
      onClick={take}
    >
      {busy ? <Loader2 className="animate-spin" aria-hidden /> : paid && <ShoppingCart aria-hidden />}
      {label}
    </Button>
  );
}
