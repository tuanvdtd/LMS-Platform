// src/app/instructor/(dashboard)/_components/overview-numbers.tsx
import { Minus, Star, TrendingDown, TrendingUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { deltaPct, fmtNum } from '@/lib/analytics';
import { formatVnd } from '@/types/revenue';
import type { InstructorOverview } from '@/types/analytics';

const SELL_SUB = {
  not_premium: 'Chưa là giảng viên cao cấp',
  missing_payout: 'Chưa khai tài khoản nhận tiền',
  no_paid_course: 'Chưa có khoá có phí',
  ready: undefined,
};

function Delta({ cur, prev, since }: { cur: number; prev: number; since: string }) {
  const d = deltaPct(cur, prev);
  if (d === undefined) return null;
  const [Icon, tone, word] = d > 0 ? [TrendingUp, 'text-success', 'Tăng'] : d < 0 ? [TrendingDown, 'text-danger', 'Giảm'] : [Minus, 'text-muted-foreground', 'Không đổi'];
  return (
    <p className={`flex items-start gap-1 text-xs font-medium ${tone}`}>
      <Icon className="mt-px size-3.5 shrink-0" aria-hidden />
      {word}{d !== 0 && ` ${fmtNum(Math.abs(d))}%`} so với {since}
    </p>
  );
}

function Stat({ label, value, children }: { label: string; value: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 bg-card p-4 sm:px-5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="flex items-center gap-1.5 text-2xl font-bold tabular-nums text-foreground">{value}</dd>
      {children && <dd>{children}</dd>}
    </div>
  );
}

// gap-px trên nền border vẽ vạch ngăn giữa các ô, đúng cả khi lưới 2×2 (mobile) lẫn 1×4.
export function OverviewNumbers({ data }: { data: InstructorOverview }) {
  const { kpis: k } = data;
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border shadow-sm lg:grid-cols-4">
      <Stat label="Bạn nhận tháng này" value={data.canSell ? formatVnd(k.earnedMonth) : '—'}>
        {data.canSell ? (
          <Delta cur={k.earnedMonth} prev={k.earnedPrevMonth} since="tháng trước" />
        ) : (
          <p className="text-xs text-muted-foreground">{SELL_SUB[data.sellStatus]}</p>
        )}
      </Stat>
      <Stat label="Ghi danh mới 30 ngày" value={fmtNum(k.enrollments30d)}>
        <Delta cur={k.enrollments30d} prev={k.enrollmentsPrev30d} since="30 ngày trước đó" />
      </Stat>
      <Stat label="Học viên hoạt động 7 ngày" value={fmtNum(k.active7d)}>
        <Delta cur={k.active7d} prev={k.active7dPrev} since="7 ngày trước đó" />
      </Stat>
      <Stat
        label="Đánh giá trung bình"
        value={
          k.rating === null ? '—' : (
            <>
              {k.rating.toFixed(1).replace('.', ',')}
              <Star className="size-5 fill-rating text-rating" aria-label="sao" />
            </>
          )
        }
      >
        <p className="text-xs text-muted-foreground">{fmtNum(k.reviewCount)} đánh giá</p>
      </Stat>
    </dl>
  );
}
