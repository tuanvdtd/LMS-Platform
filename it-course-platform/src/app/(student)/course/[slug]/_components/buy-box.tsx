'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CircleCheck, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { isStaff } from '@/lib/instructor-role';
import { useCartStore } from '@/lib/cart-store';
import { useEnrollmentStore } from '@/lib/enrollment-store';
import { withoutSeen } from '@/lib/recommendations';
import { loginUrlFor, parseAction, withoutAction, type ResumeAction } from '@/lib/resume-action';
import { apiMessage, enroll, getBuyStatus, previewCoupon, startCheckout } from '@/lib/api/checkout';
import type { CourseCard } from '@/types/catalog';
import type { CouponPreview, CourseBuyStatus } from '@/types/checkout';
import { formatPrice } from '@/types/instructor-course';
import { formatVnd } from '@/types/revenue';
import { AddedToCartDialog, type AddedCourse } from './added-to-cart-dialog';
import { CouponField } from './coupon-field';
import { RefundNote } from '@/components/shared/refund-note';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type Props = { course: AddedCourse & { slug: string; alsoEnrolled: CourseCard[] } };

// Header tải giỏ ngay khi vào trang nên store thường đã có, chỉ phải chờ khi vừa đăng nhập xong.
// load() dùng lại request đang chạy (kể cả request add() vừa gọi) thay vì gọi thêm.
async function cartIds() {
  if (!useCartStore.getState().cart) await useCartStore.getState().load().catch(() => {});
  return useCartStore.getState().cart?.items.map((i) => i.course.id);
}

async function enrolledIds() {
  if (!useEnrollmentStore.getState().enrollments) await useEnrollmentStore.getState().load().catch(() => {});
  return useEnrollmentStore.getState().enrollments?.map((e) => e.course.id);
}

// Khối giá + nút mua. Trạng thái riêng từng người lấy ở client vì trang được cache.
export function BuyBox({ course }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get('couponCode')?.trim().toUpperCase() || undefined;
  const action = parseAction(searchParams.get('action'));
  const { data: session, isPending } = authClient.useSession();
  // Tài khoản nghiệp vụ không mua/ghi danh (BE trả 403) → chỉ hiện giá, không gọi status.
  const staff = isStaff(session?.user);
  const [status, setStatus] = useState<CourseBuyStatus | null>(null);
  const [preview, setPreview] = useState<{ code: string; data: CouponPreview } | null>(null);
  const [previewDone, setPreviewDone] = useState<string | null>(null); // mã đã preview xong (thành công hoặc lỗi)
  const [previewOffline, setPreviewOffline] = useState(false); // lỗi gần nhất là do mạng, không phải do mã
  const [previewTry, setPreviewTry] = useState(0); // gửi lại đúng mã cũ sau khi lỗi mạng
  const coupon = preview && preview.code === code ? preview.data : null; // bỏ preview của mã cũ
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState<{ open: boolean; suggestions: CourseCard[] }>({ open: false, suggestions: [] });
  const [errorNonce, setErrorNonce] = useState(0);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [ctaInView, setCtaInView] = useState(true);
  const progress = useEnrollmentStore((s) => s.enrollments?.find((e) => e.course.id === course.id));
  // Key mới khi đổi coupon hoặc gặp lỗi nghiệp vụ; double-click / retry mạng dùng lại.
  const idemKey = useMemo(() => crypto.randomUUID(), [code, errorNonce]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Không hỏi được trạng thái thì vẫn cho mua: BE tự chặn khoá đã ghi danh.
    if (session && !staff) getBuyStatus(course.id).then(setStatus, () => setStatus({ enrolled: false, isOwner: false, inCart: false }));
  }, [session, staff, course.id]);
  useEffect(() => {
    if (status?.enrolled && !useEnrollmentStore.getState().enrollments) useEnrollmentStore.getState().load().catch(() => {});
  }, [status?.enrolled]);
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCtaInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [staff]);
  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    previewCoupon(course.slug, code).then(
      (c) => { if (!cancelled) { setPreview({ code, data: c }); setPreviewDone(code); } },
      (e: { response?: unknown }) => { if (!cancelled) { setPreviewOffline(!e.response); setPreviewDone(code); } },
    );
    return () => { cancelled = true; };
  }, [code, course.slug, previewTry]);

  const price = coupon?.type === 'free' ? 0 : (coupon?.priceAmount ?? course.priceAmount);
  const discounted = price < course.priceAmount;
  const couponReady = !code || previewDone === code;
  const cartHref = code ? `/cart?couponCode=${encodeURIComponent(code)}` : '/cart';

  // URL là nơi giữ mã: chia sẻ link, đăng nhập rồi quay lại hay sang giỏ hàng đều còn mã.
  function changeCode(next: string | undefined) {
    if (next === code) {
      setPreviewDone(null);
      setPreviewTry((n) => n + 1);
      return;
    }
    const url = new URL(window.location.href);
    if (next) url.searchParams.set('couponCode', next);
    else url.searchParams.delete('couponCode');
    window.history.replaceState(null, '', url);
  }

  function requireLogin(next: ResumeAction) {
    if (session) return false;
    router.push(loginUrlFor(window.location.pathname, window.location.search, next));
    return true;
  }

  async function run(next: ResumeAction, fn: () => Promise<void>) {
    if (busy || requireLogin(next)) return;
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      const s = (e as { response?: { status?: number } }).response?.status;
      if (s && s >= 400 && s < 500) setErrorNonce((n) => n + 1);
      toast.error(apiMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const doEnroll = () =>
    run('enroll', async () => {
      await enroll(course.id, coupon?.type === 'free' ? code : undefined);
      useEnrollmentStore.getState().load().catch(() => {});
      toast.success('Đã ghi danh');
      router.push('/my-learning');
    });

  const doAddToCart = () =>
    run('add-to-cart', async () => {
      await useCartStore.getState().add(course.id);
      setStatus((s) => ({ enrolled: false, isOwner: false, ...s, inCart: true }));
      const [inCart, enrolled] = await Promise.all([cartIds(), enrolledIds()]);
      // Không biết chắc khoá nào đã có thì thà không gợi ý còn hơn gợi ý trùng.
      const suggestions = inCart && enrolled
        ? withoutSeen(course.alsoEnrolled ?? [], [course.id, ...inCart, ...enrolled]).filter((c) => c.instructor.id !== session?.user.id).slice(0, 2)
        : [];
      // Chốt danh sách lúc mở: thêm một gợi ý vào giỏ không làm hàng đó biến mất khỏi hộp thoại.
      setAdded({ open: true, suggestions });
    });

  const doBuyNow = () =>
    run('buy-now', async () => {
      const { url } = await startCheckout(idemKey, { courseId: course.id, couponCode: coupon ? code : undefined });
      window.location.assign(url);
    });

  // Sau đăng nhập: chạy lại hành động dở đúng một lần, khi đã có status và coupon (nếu có) đã preview xong.
  const resumed = useRef(false);
  useEffect(() => {
    if (!action || resumed.current || !session || !status || !couponReady) return;
    resumed.current = true;
    router.replace(withoutAction(window.location.pathname, window.location.search), { scroll: false });
    if (status.enrolled || status.isOwner) return;
    // Handler gọi setBusy → không gọi đồng bộ trong effect (react-hooks/set-state-in-effect của eslint-config-next 16).
    queueMicrotask(() => {
      if (action === 'add-to-cart' && price > 0 && !status.inCart) doAddToCart();
      else if (action === 'enroll' && price === 0) doEnroll();
      // Mã coupon không hợp lệ: không tự thanh toán giá gốc, để người dùng xem lại rồi bấm.
      else if (action === 'buy-now' && price > 0 && (!code || coupon)) doBuyNow();
    });
  }, [action, session, status, couponReady]); // eslint-disable-line react-hooks/exhaustive-deps

  const priceBlock = (
    <div className="shrink-0">
      <p className="text-3xl leading-tight font-extrabold text-foreground">{formatPrice(price)}</p>
      {discounted && (
        <p className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground line-through">{formatVnd(course.priceAmount)}</span>
          <span className="font-semibold text-success">-{Math.round((1 - price / course.priceAmount) * 100)}%</span>
        </p>
      )}
    </div>
  );
  const disabled = busy || isPending || (!!session && !status);

  // CTA chính dùng chung cho khối mua và thanh dính đáy (mobile); `bar` = bản gọn trong thanh.
  function primaryCta(bar: boolean) {
    const size = bar ? 'default' : 'lg';
    // Nút lấp phần còn lại của hàng giá; giá dài thì nút tự xuống hàng và rộng hết khối.
    const width = bar ? 'h-10' : 'grow px-4';
    // Chủ khoá: xét trước "enrolled" vì xem trước cũng tạo ghi danh.
    if (status?.isOwner) {
      return <Link href={`/learn/${course.slug}`} className={buttonVariants({ size, variant: 'outline', className: width })}>Xem trước khoá học</Link>;
    }
    if (status?.enrolled) {
      const label = progress?.completedAt ? 'Xem lại khoá học' : Number(progress?.progressPct) > 0 ? 'Học tiếp' : 'Vào học';
      return <Link href={`/learn/${course.slug}`} className={buttonVariants({ size, className: width })}>{label}</Link>;
    }
    if (price === 0) {
      return (
        <Button size={size} className={width} disabled={disabled}
          onClick={doEnroll}>
          Ghi danh ngay
        </Button>
      );
    }
    if (status?.inCart) {
      return (
        <Link href={cartHref} className={buttonVariants({ variant: 'accent', size, className: width })}>
          <ShoppingCart data-icon="inline-start" aria-hidden /> Đến giỏ hàng
        </Link>
      );
    }
    return (
      <Button variant="accent" size={size} className={width} disabled={disabled}
        onClick={doAddToCart}>
        <ShoppingCart data-icon="inline-start" aria-hidden /> Thêm vào giỏ
      </Button>
    );
  }

  const enrolledNote = (
    <p className="flex items-center gap-1.5 text-sm font-semibold text-success">
      <CircleCheck className="size-4" aria-hidden /> Bạn đã ghi danh
    </p>
  );
  const showBuyNow = price > 0 && !status?.enrolled && !status?.isOwner;

  if (staff) {
    return (
      <>
        {priceBlock}
        <p className="text-sm text-muted-foreground">Tài khoản nghiệp vụ không mua hoặc ghi danh khoá học.</p>
      </>
    );
  }

  const learning = status?.enrolled && !status.isOwner;
  const waiting = isPending || (!!session && !status);
  const pct = progress ? Math.round(Number(progress.progressPct)) : 0;
  const barPrice = learning ? enrolledNote : <p className="text-xl font-extrabold text-foreground">{formatPrice(price)}</p>;

  return (
    <>
      <div ref={ctaRef} className="flex flex-col gap-3">
        {waiting ? (
          <div className="flex flex-col gap-3" role="status" aria-label="Đang tải trạng thái khoá học">
            <div className="flex gap-3">
              <Skeleton className="h-11 w-32" />
              <Skeleton className="h-11 flex-1" />
            </div>
            <Skeleton className="h-11 w-full" />
          </div>
        ) : (
          <>
            {learning ? (
              <>
                {enrolledNote}
                {progress && (
                  <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                    <span className="flex justify-between gap-2">
                      <span>Đã học {progress.itemsDone}/{progress.itemsTotal} bài</span>
                      <b className="font-semibold text-foreground tabular-nums">{pct}%</b>
                    </span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-muted-foreground/15">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </span>
                  </div>
                )}
                {progress?.nextItemTitle && (
                  <p className="text-sm text-pretty text-muted-foreground">
                    Bài tiếp theo: <span className="font-medium text-foreground">{progress.nextItemTitle}</span>
                  </p>
                )}
                {primaryCta(false)}
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                {priceBlock}
                {primaryCta(false)}
              </div>
            )}
            {showBuyNow && (
              <Button variant="outline" size="lg" className="w-full border-foreground/60 hover:border-foreground" disabled={disabled}
                onClick={doBuyNow}>
                Mua ngay
              </Button>
            )}
            {(showBuyNow || coupon?.type === 'free') && !learning && (
              <CouponField
                code={code}
                state={!couponReady ? 'checking' : coupon ? 'applied' : previewOffline ? 'offline' : 'invalid'}
                onChange={changeCode}
              />
            )}
            {showBuyNow && <RefundNote className="text-left" />}
          </>
        )}
      </div>
      <AddedToCartDialog
        course={course}
        price={price}
        suggestions={added.suggestions}
        cartHref={cartHref}
        open={added.open}
        onOpenChange={(open) => setAdded((a) => ({ ...a, open }))}
      />
      {/* Thanh dính đáy chỉ ở mobile, hiện khi nút chính đã trôi khỏi màn hình. */}
      <div className={cn(
        'fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t bg-card px-4 py-3 lg:hidden',
        (ctaInView || waiting) && 'hidden',
      )}>
        <div className="min-w-0 whitespace-nowrap">{barPrice}</div>
        {primaryCta(true)}
      </div>
    </>
  );
}
