'use client';

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { weekLabel } from '@/lib/analytics';
import type { StudentWeek } from '@/types/analytics';

const TICK = { fontSize: 11, fill: 'var(--muted-foreground)' };

export function StudyDaysChart({ weekly }: { weekly: StudentWeek[] }) {
  if (weekly.every((w) => !w.days)) return <p className="text-sm text-muted-foreground">Không học buổi nào trong {weekly.length} tuần qua.</p>;
  const current = weekly.at(-1)?.weekStart;
  return (
    <div>
      <div className="h-32" role="img" aria-label={`Số ngày học mỗi tuần, ${weekly.length} tuần gần nhất`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weekly} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="weekStart" tickFormatter={weekLabel} tick={TICK} interval="preserveStartEnd" minTickGap={16} />
            <YAxis domain={[0, 7]} ticks={[0, 7]} tick={TICK} width={20} />
            <Tooltip
              cursor={{ fill: 'var(--muted)' }}
              content={({ active, payload }) => {
                const w = active ? (payload?.[0]?.payload as StudentWeek | undefined) : undefined;
                if (!w) return null;
                return (
                  <div className="rounded-lg border bg-card px-3 py-2 text-xs shadow-sm">
                    <p className="font-medium text-foreground">
                      Tuần từ {weekLabel(w.weekStart)}
                      {w.weekStart === current && ' (đang diễn ra)'}
                    </p>
                    <p className="text-muted-foreground">
                      Học <span className="font-mono text-foreground">{w.days}</span> ngày
                    </p>
                  </div>
                );
              }}
            />
            <Bar dataKey="days" name="Số ngày học" radius={[4, 4, 0, 0]} maxBarSize={20}>
              {weekly.map((w) => (
                <Cell key={w.weekStart} fill="var(--primary)" fillOpacity={w.weekStart === current ? 0.45 : 1} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Số ngày học mỗi tuần</caption>
        <thead>
          <tr>
            <th>Tuần từ</th>
            <th>Số ngày học</th>
          </tr>
        </thead>
        <tbody>
          {weekly.map((w) => (
            <tr key={w.weekStart}>
              <td>{weekLabel(w.weekStart)}</td>
              <td>{w.days}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
