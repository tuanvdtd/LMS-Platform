'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { startOfDay } from 'date-fns';
import { vi } from 'react-day-picker/locale';
import { fmt, fmtDate, fmtDateTime, nowVN } from '@/lib/date';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Ban, CalendarDays, CalendarX, TicketPercent } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiMessage } from '@/lib/api/checkout';
import { createCoupon, disableCoupon, listCoupons } from '@/lib/api/coupons';
import { COUPON_TYPE_LABEL, type Coupon, type CouponList } from '@/types/checkout';
import { PRICE_TIERS } from '@/types/instructor-course';
import { formatVnd } from '@/types/revenue';
import { useCourse } from './course-provider';
import { PageHeader } from './form-save';

const DAY = 86_400_000;
// Ô ngày giờ của trình duyệt hiện theo locale máy (MM/dd, AM/PM) nên dùng lịch riêng và chỉ chọn ngày.
// Chọn hôm nay thì coupon chạy ngay lúc tạo; ngày sau bắt đầu lúc 00:00 giờ VN.
const isToday = (d: Date) => fmtDate(d) === fmtDate(new Date());
const startOf = (d: Date) => (isToday(d) ? new Date() : startOfDay(d));
const dayLabel = (d: Date) => {
  const s = fmt(d, 'EEEE, dd/MM/yyyy');
  return (isToday(d) ? 'Hôm nay, ' : '') + s[0].toUpperCase() + s.slice(1);
};

// Coupon giảng viên: 2 loại, tối đa 3/tháng, fixed ≤31 ngày, free ≤5 ngày.
export function PromotionsView() {
  const { course } = useCourse();
  const [data, setData] = useState<CouponList | null>(null);
  const [type, setType] = useState<'fixed_price' | 'free'>('fixed_price');
  const [code, setCode] = useState('');
  const [price, setPrice] = useState<string>('');
  const [startDay, setStartDay] = useState<Date>(() => startOfDay(nowVN()));
  const [pickOpen, setPickOpen] = useState(false);
  const [days, setDays] = useState('30');
  const [maxRedemptions, setMax] = useState('');
  const [saving, setSaving] = useState(false);
  const [disabling, setDisabling] = useState(false);
  const [toDisable, setToDisable] = useState<Coupon | null>(null);

  const load = useCallback(
    () => listCoupons(course.id).then(setData, () => toast.error('Không thể tải coupon')),
    [course.id],
  );
  useEffect(() => {
    load();
  }, [load]);

  const tiers = PRICE_TIERS.filter((p) => p > 0 && p < course.priceAmount);
  const maxDays = type === 'free' ? 5 : 31;
  const startMs = startOf(startDay).getTime();
  const validity = Number(days) > 0 ? [fmtDateTime(startMs), fmtDateTime(startMs + Number(days) * DAY)] : null;
  const outOfQuota = data?.monthlyLeft === 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const start = startOf(startDay);
    try {
      await createCoupon(course.id, {
        code: code.trim().toUpperCase(),
        type,
        priceAmount: type === 'fixed_price' ? Number(price) : undefined,
        startsAt: start.toISOString(),
        endsAt: new Date(start.getTime() + Number(days) * DAY).toISOString(),
        maxRedemptions: maxRedemptions ? Number(maxRedemptions) : undefined,
      });
      toast.success('Đã tạo coupon');
      setCode('');
      load();
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function disable(id: string) {
    setDisabling(true);
    await disableCoupon(course.id, id).then(
      () => {
        setToDisable(null);
        toast.success('Đã tắt coupon');
        return load();
      },
      (e) => toast.error(apiMessage(e)),
    );
    setDisabling(false);
  }

  async function copyLink(c: string) {
    await navigator.clipboard.writeText(`${window.location.origin}/course/${data!.courseSlug}?couponCode=${c}`);
    toast.success('Đã sao chép liên kết');
  }

  if (course.status !== 'published' || course.priceAmount === 0) {
    return (
      <>
        <PageHeader title="Khuyến mại" description="Tạo mã giảm giá để chia sẻ khoá học." />
        <Alert>
          <AlertDescription className="text-foreground">Coupon chỉ áp dụng cho khoá có phí đã xuất bản.</AlertDescription>
        </Alert>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Khuyến mại"
        description="Tạo mã giảm giá (giá cố định hoặc miễn phí) và chia sẻ liên kết. Tối đa 3 coupon mỗi tháng."
      />
      <form onSubmit={submit}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tạo coupon</CardTitle>
          <CardDescription>Giá sau giảm được hiển thị trên trang khoá học khi học viên mở liên kết kèm mã.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="coupon-type">Loại</Label>
          <Select
            value={type}
            items={COUPON_TYPE_LABEL}
            onValueChange={(v) => {
              if (!v) return;
              setType(v as typeof type);
              setDays(v === 'free' ? '5' : '30');
            }}
          >
            <SelectTrigger id="coupon-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="fixed_price">Giá cố định</SelectItem>
                <SelectItem value="free">Miễn phí</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="code">Mã</Label>
          <Input id="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="VD: SALE.OCT" pattern="[A-Z0-9._-]{6,20}" title="6–20 ký tự: A-Z, 0-9, dấu . - _" required />
          <p className="text-xs text-muted-foreground">6–20 ký tự: A-Z, 0-9, dấu . - _</p>
        </div>
        {type === 'fixed_price' ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="coupon-price">Giá sau giảm</Label>
            <Select
              value={price}
              onValueChange={(v) => v && setPrice(v)}
              items={Object.fromEntries(tiers.map((p) => [String(p), formatVnd(p)]))}
            >
              <SelectTrigger id="coupon-price" className="w-full">
                <SelectValue placeholder="Chọn mức giá" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {tiers.map((p) => (
                    <SelectItem key={p} value={String(p)}>
                      {formatVnd(p)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        ) : null}
        <div className="flex flex-col gap-2">
          <Label htmlFor="max">Số lượt tối đa{type === 'free' ? '' : ' (bỏ trống = không giới hạn)'}</Label>
          <Input id="max" type="number" min={1} value={maxRedemptions} onChange={(e) => setMax(e.target.value)} required={type === 'free'} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="start">Bắt đầu</Label>
          <Popover open={pickOpen} onOpenChange={setPickOpen}>
            <PopoverTrigger
              render={
                <Button
                  id="start"
                  type="button"
                  variant="outline"
                  aria-label={`Bắt đầu: ${dayLabel(startDay)}`}
                  className="w-full justify-start font-normal"
                />
              }
            >
              <CalendarDays data-icon="inline-start" className="text-muted-foreground" />
              {dayLabel(startDay)}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
              <Calendar
                mode="single"
                required
                className="[--cell-size:--spacing(9)]"
                locale={vi}
                timeZone="Asia/Ho_Chi_Minh"
                selected={startDay}
                defaultMonth={startDay}
                disabled={{ before: startOfDay(nowVN()) }}
                onSelect={(d) => {
                  setStartDay(d);
                  setPickOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="days">Số ngày (tối đa {maxDays})</Label>
          <Input id="days" type="number" min={1} max={maxDays} value={days} onChange={(e) => setDays(e.target.value)} required />
        </div>
        {validity && (
          <p className="text-sm text-muted-foreground sm:col-span-2" aria-live="polite">
            Hiệu lực từ <span className="font-medium text-foreground tabular-nums">{validity[0]}</span> đến{' '}
            <span className="font-medium text-foreground tabular-nums">{validity[1]}</span>
          </p>
        )}
        </CardContent>
        <CardFooter className="flex-wrap justify-between gap-3 border-t bg-muted/50 py-4">
          {data && (
            <p className={outOfQuota ? 'text-sm font-medium text-warning' : 'text-sm text-muted-foreground'}>
              {outOfQuota
                ? `Đã dùng hết ${data.monthlyLimit} mã của tháng ${fmt(nowVN(), 'M')}. Bạn có thể tạo thêm vào tháng sau.`
                : `Còn ${data.monthlyLeft}/${data.monthlyLimit} mã trong tháng ${fmt(nowVN(), 'M')}`}
            </p>
          )}
          <Button type="submit" isLoading={saving} disabled={outOfQuota || (type === 'fixed_price' && !price)} className="ml-auto">
            Tạo coupon
          </Button>
        </CardFooter>
      </Card>
      </form>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Coupon đã tạo</CardTitle>
        </CardHeader>
        {data && data.items.length === 0 ? (
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary-soft text-primary">
              <TicketPercent className="size-5" aria-hidden />
            </span>
            <p className="text-sm font-semibold">Chưa có coupon nào</p>
            <p className="max-w-sm text-sm text-muted-foreground">Coupon đã tạo được hiển thị tại đây cùng số lượt sử dụng và liên kết chia sẻ.</p>
          </CardContent>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Mã</TableHead>
                <TableHead>Loại</TableHead>
                <TableHead>Giá</TableHead>
                <TableHead>Hiệu lực</TableHead>
                <TableHead className="text-right">Đã dùng</TableHead>
                <TableHead className="pr-6">
                  <span className="sr-only">Thao tác</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.items.map((c) => {
                const ended = new Date(c.endsAt) <= new Date() || (!!c.maxRedemptions && c.redeemedCount >= c.maxRedemptions);
                const active = !c.disabledAt && !ended;
                return (
                  <TableRow key={c.id}>
                    <TableCell className="pl-6 font-mono font-semibold">{c.code}</TableCell>
                    <TableCell>{COUPON_TYPE_LABEL[c.type]}</TableCell>
                    <TableCell className="tabular-nums">{c.priceAmount ? formatVnd(c.priceAmount) : 'Miễn phí'}</TableCell>
                    <TableCell className="tabular-nums">
                      {fmtDate(c.startsAt)} – {fmtDate(c.endsAt)}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {c.redeemedCount}
                      {c.maxRedemptions ? `/${c.maxRedemptions}` : ''}
                    </TableCell>
                    <TableCell className="pr-6">
                      <div className="flex justify-end gap-2">
                        {active ? (
                          <>
                            <Button size="sm" variant="outline" onClick={() => copyLink(c.code)}>
                              Sao chép link
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setToDisable(c)}>
                              Tắt
                            </Button>
                          </>
                        ) : (
                          <Badge variant="secondary">
                            {c.disabledAt ? <Ban aria-hidden /> : <CalendarX aria-hidden />}
                            {c.disabledAt ? 'Đã tắt' : 'Đã kết thúc'}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      <AlertDialog open={!!toDisable} onOpenChange={(o) => !o && !disabling && setToDisable(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tắt coupon {toDisable?.code}?</AlertDialogTitle>
            <AlertDialogDescription>
              Coupon đã có {toDisable?.redeemedCount ?? 0} lượt dùng. Sau khi tắt, liên kết đã chia sẻ không còn được giảm giá và không thể bật lại coupon.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost" disabled={disabling}>
              Giữ coupon
            </AlertDialogCancel>
            <Button variant="destructive" isLoading={disabling} onClick={() => toDisable && void disable(toDisable.id)}>
              Tắt coupon
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
