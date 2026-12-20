'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock, TriangleAlert } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getSales } from '@/lib/api/analytics';
import { fmtNum, fmtPct } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import type { Sales } from '@/types/analytics';
import { getApplication } from '@/lib/api/instructor-application';
import type { ApplicationDisplayStatus } from '@/types/instructor-application';
import { setCoursePrice } from '@/lib/api/instructor-courses';
import { getPayoutAccount } from '@/lib/api/revenue';
import { formatPrice, PRICE_TIERS } from '@/types/instructor-course';
import { formatVnd, type PayoutAccountState } from '@/types/revenue';
import { useCourse, useDirtySync } from './course-provider';
import { PageHeader } from './form-save';

const ITEMS = Object.fromEntries(PRICE_TIERS.map((p) => [String(p), formatPrice(p)]));

// Định giá: chọn bậc giá; bậc > 0 cần giảng viên cao cấp + TK ngân hàng.
const APP_NOTE: Record<ApplicationDisplayStatus, string> = {
  none: 'Đăng ký giảng viên cao cấp để bán khoá trả phí. Khoá miễn phí không cần đăng ký.',
  draft: 'Bạn đang làm dở đơn giảng viên cao cấp. Hoàn tất để bán khoá trả phí.',
  pending: 'Đơn giảng viên cao cấp đang chờ duyệt. Trong thời gian chờ, bạn vẫn có thể xuất bản khoá miễn phí.',
  rejected: 'Đơn giảng viên cao cấp chưa được duyệt. Vui lòng xem lý do, chỉnh sửa và gửi lại.',
  approved: 'Bạn đã là giảng viên cao cấp.',
};
const APP_CTA: Record<ApplicationDisplayStatus, string> = {
  none: 'Đăng ký giảng viên cao cấp',
  draft: 'Tiếp tục đơn',
  pending: 'Xem đơn',
  rejected: 'Xem lý do',
  approved: 'Xem',
};

// Làm tròn xuống giống lúc chia doanh thu ở BE.
function EarnNote({ price, share }: { price: number; share: number | null }) {
  if (!price || share === null) return null;
  return (
    <p className="text-sm text-muted-foreground">
      Mỗi lượt bán đủ giá, bạn nhận{' '}
      <span className="font-semibold text-foreground tabular-nums">{formatVnd(Math.floor((price * share) / 100))}</span> ({share}% số
      tiền học viên trả).
    </p>
  );
}

// Tiền giảng viên nhận ở từng bậc giá, để so trước khi chọn.
function EarnTable({ current, share }: { current: number; share: number }) {
  return (
    <Table className="sm:max-w-md">
      <TableHeader>
        <TableRow>
          <TableHead>Học viên trả</TableHead>
          <TableHead className="text-right">Bạn nhận ({share}%)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {PRICE_TIERS.filter((p) => p > 0).map((p) => (
          <TableRow key={p} className={cn(p === current && 'bg-primary-soft hover:bg-primary-soft')}>
            <TableCell className="tabular-nums">
              {formatVnd(p)}
              {p === current && <span className="ml-2 text-xs font-semibold text-primary">Đang chọn</span>}
            </TableCell>
            <TableCell className="text-right font-semibold tabular-nums">{formatVnd(Math.floor((p * share) / 100))}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

// Khoá đã cố định giá: thay bảng giá bằng kết quả bán thật của khoá trong 12 tháng.
function CourseSales({ courseId }: { courseId: string }) {
  const [row, setRow] = useState<Sales['courses'][number] | null | undefined>(undefined);
  useEffect(() => {
    getSales('12m').then(
      (s) => setRow(s.courses.find((c) => c.courseId === courseId) ?? null),
      () => setRow(null),
    );
  }, [courseId]);
  if (row === null) return null;
  const stats = row && [
    { label: 'Lượt bán', value: fmtNum(row.sales) },
    { label: 'Bạn đã nhận', value: formatVnd(row.earned) },
    { label: 'Người xem trang', value: fmtNum(row.visitors) },
    { label: 'Tỉ lệ mua', value: fmtPct(row.conversion) },
  ];
  const body = !stats ? (
    <Skeleton className="h-24 w-full" />
  ) : (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
      {stats.map((x) => (
        <div key={x.label} className="flex flex-col gap-0.5">
          <dt className="text-sm text-muted-foreground">{x.label}</dt>
          <dd className="text-xl font-bold tabular-nums">{x.value}</dd>
        </div>
      ))}
    </dl>
  );
  return (
    <div className="mt-2 flex flex-col gap-3 border-t pt-4">
      <p className="text-sm font-semibold">Kết quả bán 12 tháng qua</p>
      {body}
      <Link href="/instructor/analytics/revenue" className="w-fit text-sm font-medium text-primary underline-offset-4 hover:underline">
        Xem doanh thu chi tiết
      </Link>
    </div>
  );
}

export function PricingForm() {
  const { course, setCourse, patchCourse } = useCourse();
  const [account, setAccount] = useState<PayoutAccountState | null>(null);
  const [appStatus, setAppStatus] = useState<ApplicationDisplayStatus | null>(null);
  const [share, setShare] = useState<number | null>(null);
  const [price, setPrice] = useState(course.priceAmount);
  const [saving, setSaving] = useState(false);
  const locked = course.status === 'in_review';
  const priceLocked = !!course.publishedAt;
  const canSell = !!account?.verified && !!account.account;

  useEffect(() => {
    getPayoutAccount().then(setAccount, () => toast.error('Không thể tải thông tin giảng viên'));
    // Lỗi tải đơn bỏ qua: link vẫn hiện chữ mặc định.
    getApplication().then(
      (v) => {
        setAppStatus(v.displayStatus);
        setShare(v.revenueSharePct);
      },
      () => undefined,
    );
  }, []);

  async function save() {
    setSaving(true);
    try {
      const c = await setCoursePrice(course.id, price);
      setCourse(c);
      toast.success('Đã lưu giá');
      return true;
    } catch (e) {
      const data = axios.isAxiosError(e) ? e.response?.data : undefined;
      if (data?.code === 'COURSE_LOCKED') patchCourse({ status: 'in_review' });
      toast.error(data?.message ?? 'Lưu thất bại, vui lòng thử lại');
      return false;
    } finally {
      setSaving(false);
    }
  }

  useDirtySync(!priceLocked && price !== course.priceAmount, save, () => setPrice(course.priceAmount));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Định giá"
        description={
          priceLocked
            ? 'Không thể thay đổi giá sau lần xuất bản đầu tiên.'
            : 'Chọn mức giá cho khoá học. Không thể thay đổi giá sau lần xuất bản đầu tiên.'
        }
      />
      {priceLocked ? (
        <Card className="max-w-4xl">
          <CardHeader>
            <CardTitle className="text-base">Giá bán</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl font-extrabold tracking-tight tabular-nums">{formatPrice(course.priceAmount)}</span>
              <span className="flex items-center gap-1 rounded-full border bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
                <Lock className="size-3" aria-hidden />
                Đã khoá
              </span>
            </div>
            <EarnNote price={course.priceAmount} share={share} />
            {course.priceAmount > 0 && (
              <p className="text-sm text-muted-foreground">
                Để giảm giá, hãy tạo coupon trong mục{' '}
                <Link href={`/instructor/courses/${course.id}/manage/promotions`} className="font-medium text-primary underline-offset-4 hover:underline">
                  Khuyến mại
                </Link>
                .
              </p>
            )}
            <CourseSales courseId={course.id} />
          </CardContent>
        </Card>
      ) : (
        <>
          {account && !account.verified && (
            <Alert>
              <AlertDescription className="flex flex-wrap items-center justify-between gap-3 text-foreground">
                {APP_NOTE[appStatus ?? 'none']}
                <Link href="/instructor/verification" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                  {APP_CTA[appStatus ?? 'none']}
                </Link>
              </AlertDescription>
            </Alert>
          )}
          {account?.verified && !account.account && (
            <Alert>
              <AlertDescription className="flex flex-wrap items-center justify-between gap-3 text-foreground">
                Bổ sung tài khoản ngân hàng nhận doanh thu trước khi bán khoá trả phí.
                <Link href="/instructor/payout" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                  Khai tài khoản ngân hàng
                </Link>
              </AlertDescription>
            </Alert>
          )}
          <Card className="max-w-4xl">
            <CardHeader>
              <CardTitle className="text-base">Giá bán</CardTitle>
              <CardDescription>Đơn vị VND. Giá trả phí dành cho giảng viên cao cấp đã có tài khoản ngân hàng.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Label htmlFor="price">Mức giá</Label>
              <Select items={ITEMS} value={String(price)} onValueChange={(v) => v && setPrice(Number(v))} disabled={locked}>
                <SelectTrigger id="price" className="w-full sm:w-72">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {PRICE_TIERS.map((p) => (
                      <SelectItem key={p} value={String(p)} disabled={p > 0 && !canSell}>
                        {formatPrice(p)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <EarnNote price={price} share={share} />
              {share !== null && (
                <div className="mt-2 border-t pt-4">
                  <p className="mb-2 text-sm font-semibold">Bạn nhận ở từng mức giá</p>
                  <EarnTable current={price} share={share} />
                </div>
              )}
              <Alert variant="warning" className="mt-2">
                <TriangleAlert aria-hidden />
                <AlertDescription>
                  Không thể thay đổi giá sau khi khoá học được duyệt. Bạn có thể dùng coupon để giảm giá.
                </AlertDescription>
              </Alert>
            </CardContent>
            <CardFooter className="justify-end border-t bg-muted/50 py-4">
              <Button onClick={save} isLoading={saving} disabled={locked || price === course.priceAmount}>
                Lưu giá
              </Button>
            </CardFooter>
          </Card>
        </>
      )}
    </div>
  );
}
