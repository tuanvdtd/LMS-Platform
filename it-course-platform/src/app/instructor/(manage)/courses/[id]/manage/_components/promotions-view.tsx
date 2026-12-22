'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { addDays, startOfDay } from 'date-fns';
import { vi } from 'react-day-picker/locale';
import { fmt, fmtDate, fmtDateTime, nowVN, toVN } from '@/lib/date';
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
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { apiMessage } from '@/lib/api/checkout';
import { cn } from '@/lib/utils';
import { createCoupon, disableCoupon, listCoupons } from '@/lib/api/coupons';
import { getApplication } from '@/lib/api/instructor-application';
import { COUPON_TYPE_LABEL, isCouponLive, type Coupon, type CouponList } from '@/types/checkout';
import { PRICE_TIERS } from '@/types/instructor-course';
import { formatVnd } from '@/types/revenue';
import { COUPON_MAX_DAYS, durationText, instantOf, nextSlot, startPassed, TIMES, windowProblem } from './coupon-window';
import { useCourse } from './course-provider';
import { PageHeader } from './form-save';

const isToday = (d: Date) => fmtDate(d) === fmtDate(new Date());
const weekday = (d: Date) => {
  const s = fmt(d, 'EEEE');
  return (isToday(d) ? 'Hôm nay, ' : '') + s[0].toUpperCase() + s.slice(1);
};

type Moment = { day: Date; time: string };
const defaultEnd = (start: Date, type: 'fixed_price' | 'free'): Moment => ({
  day: addDays(start, COUPON_MAX_DAYS[type] - 1),
  time: '23:59',
});

// Ô ngày giờ của trình duyệt hiện theo locale máy (MM/dd, AM/PM) nên dùng lịch và danh sách giờ 24h riêng.
function MomentField({
  id,
  label,
  value,
  onChange,
  now,
  from,
  to,
  invalid = false,
}: {
  id: string;
  label: string;
  value: Moment;
  onChange: (v: Moment) => void;
  now: number;
  from: Date;
  to?: Date;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const timesOf = (day: Date) => TIMES.filter((t) => instantOf(startOfDay(day).getTime(), t) > now);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              aria-label={`${label}: ${value.time}, ${weekday(value.day)}, ${fmtDate(value.day)}`}
              aria-invalid={invalid || undefined}
              className="w-full justify-start font-normal tabular-nums"
            />
          }
        >
          <CalendarDays data-icon="inline-start" className="text-muted-foreground" />
          <span className="truncate">
            <span className="max-sm:hidden">{weekday(value.day)}, </span>
            {fmtDate(value.day)}, {value.time}
          </span>
        </PopoverTrigger>
        <PopoverContent align="start" className="flex w-auto flex-row gap-0 p-0">
          <Calendar
            mode="single"
            required
            className="[--cell-size:--spacing(9)]"
            locale={vi}
            timeZone="Asia/Ho_Chi_Minh"
            selected={value.day}
            defaultMonth={value.day}
            disabled={to ? [{ before: from }, { after: to }] : { before: from }}
            onSelect={(day) => {
              const next = timesOf(day);
              onChange({ day, time: next.includes(value.time) ? value.time : (next[0] ?? '23:59') });
            }}
          />
          <TimeColumn
            label={`Giờ ${label.toLowerCase()}`}
            times={timesOf(value.day)}
            value={value.time}
            onChange={(time) => {
              onChange({ ...value, time });
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

function TimeColumn({
  label,
  times,
  value,
  onChange,
}: {
  label: string;
  times: string[];
  value: string;
  onChange: (time: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const selected = box.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (box.current && selected) box.current.scrollTop = selected.offsetTop - box.current.clientHeight / 2;
  }, []);
  return (
    // Cột giờ cuộn riêng, cao bằng lịch.
    <div className="relative w-22 shrink-0 border-l">
      <div ref={box} className="absolute inset-0 overflow-y-auto p-1.5">
        <ToggleGroup
          orientation="vertical"
          spacing={0.5}
          aria-label={label}
          className="w-full"
          value={[value]}
          onValueChange={([time]) => onChange(time ?? value)}
        >
          {times.map((t) => (
            <ToggleGroupItem
              key={t}
              value={t}
              className="w-full justify-center font-normal tabular-nums aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-primary-foreground"
            >
              {t}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  );
}

// Coupon giảng viên: 2 loại, tối đa 3 mã mỗi tháng.
export function PromotionsView() {
  const { course, setLiveCoupons } = useCourse();
  const [data, setData] = useState<CouponList | null>(null);
  const [type, setType] = useState<'fixed_price' | 'free'>('fixed_price');
  const [code, setCode] = useState('');
  const [price, setPrice] = useState<string>('');
  const [share, setShare] = useState<number | null>(null);
  const [picked, setPicked] = useState<Moment | null>(null);
  const [end, setEnd] = useState<Moment>(() => defaultEnd(startOfDay(nowVN()), 'fixed_price'));
  const [maxRedemptions, setMax] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const [saving, setSaving] = useState(false);
  const [disabling, setDisabling] = useState(false);
  const [toDisable, setToDisable] = useState<Coupon | null>(null);

  const load = useCallback(
    () =>
      listCoupons(course.id).then(
        (d) => {
          setData(d);
          setLiveCoupons(d.items.filter((c) => isCouponLive(c)).length);
        },
        () => toast.error('Không thể tải coupon'),
      ),
    [course.id, setLiveCoupons],
  );
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    // Lỗi tải bỏ qua: chỉ thiếu dòng số tiền nhận được.
    getApplication().then((v) => setShare(v.revenueSharePct), () => undefined);
  }, []);

  // Mốc giờ đã qua phải rời khỏi danh sách khi form mở lâu.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const tiers = PRICE_TIERS.filter((p) => p > 0 && p < course.priceAmount);
  // Chưa chọn giờ bắt đầu thì lấy mốc kế tiếp, tự dời khi form mở lâu.
  const start = picked ?? { day: startOfDay(toVN(nextSlot(now))), time: fmt(nextSlot(now), 'HH:mm') };
  const msOf = (m: Moment) => instantOf(startOfDay(m.day).getTime(), m.time);
  const startMs = msOf(start);
  const endMs = msOf(end);
  const rangeError = windowProblem(startMs, endMs, type, now);
  const outOfQuota = data?.monthlyLeft === 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (rangeError) return;
    setSaving(true);
    try {
      await createCoupon(course.id, {
        code: code.trim().toUpperCase(),
        type,
        priceAmount: type === 'fixed_price' ? Number(price) : undefined,
        startsAt: new Date(startMs).toISOString(),
        endsAt: new Date(endMs).toISOString(),
        maxRedemptions: maxRedemptions ? Number(maxRedemptions) : undefined,
      });
      toast.success('Đã tạo coupon');
      setCode('');
      setPicked(null);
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
              const next = v as typeof type;
              setType(next);
              setEnd(defaultEnd(start.day, next));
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
            <p className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
              {price
                ? `Giảm ${Math.round((1 - Number(price) / course.priceAmount) * 100)}% so với ${formatVnd(course.priceAmount)}${share === null ? '' : `, bạn nhận ${formatVnd(Math.floor((Number(price) * share) / 100))} mỗi lượt bán`}`
                : `Giá hiện tại ${formatVnd(course.priceAmount)}`}
            </p>
          </div>
        ) : null}
        <div className="flex flex-col gap-2">
          <Label htmlFor="max">Số lượt tối đa{type === 'free' ? '' : ' (bỏ trống = không giới hạn)'}</Label>
          <Input id="max" type="number" min={1} value={maxRedemptions} onChange={(e) => setMax(e.target.value)} required={type === 'free'} />
        </div>
        <div className="min-w-0 sm:col-start-1">
          <MomentField
            id="start"
            label="Bắt đầu"
            value={start}
            now={now}
            from={startOfDay(nowVN())}
            invalid={startPassed(startMs, now)}
            onChange={(m) => {
              setPicked(m);
              if (windowProblem(msOf(m), endMs, type, msOf(m))) setEnd(defaultEnd(m.day, type));
            }}
          />
        </div>
        <MomentField
          id="end"
          label="Kết thúc"
          value={end}
          now={now}
          onChange={setEnd}
          from={start.day}
          to={addDays(start.day, COUPON_MAX_DAYS[type])}
          invalid={!!rangeError && !startPassed(startMs, now)}
        />
        <p className={cn('text-sm text-muted-foreground sm:col-span-2', rangeError && 'font-medium text-destructive')} aria-live="polite">
          {rangeError ?? `Coupon có hiệu lực trong ${durationText(endMs - startMs)} (tối đa ${COUPON_MAX_DAYS[type]} ngày), theo giờ Việt Nam.`}
        </p>
        </CardContent>
        <CardFooter className="flex-wrap justify-between gap-3 border-t bg-muted/50 py-4">
          {data && (
            <p className={outOfQuota ? 'text-sm font-medium text-warning' : 'text-sm text-muted-foreground'}>
              {outOfQuota
                ? `Đã dùng hết ${data.monthlyLimit} mã của tháng ${fmt(nowVN(), 'M')}. Bạn có thể tạo thêm vào tháng sau.`
                : `Còn ${data.monthlyLeft}/${data.monthlyLimit} mã trong tháng ${fmt(nowVN(), 'M')}`}
            </p>
          )}
          <Button type="submit" isLoading={saving} disabled={outOfQuota || !!rangeError || (type === 'fixed_price' && !price)} className="ml-auto">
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
                const active = isCouponLive(c);
                return (
                  <TableRow key={c.id}>
                    <TableCell className="pl-6 font-mono font-semibold">{c.code}</TableCell>
                    <TableCell>{COUPON_TYPE_LABEL[c.type]}</TableCell>
                    <TableCell className="tabular-nums">{c.priceAmount ? formatVnd(c.priceAmount) : 'Miễn phí'}</TableCell>
                    <TableCell className="tabular-nums">
                      {fmtDateTime(c.startsAt)} – {fmtDateTime(c.endsAt)}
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
