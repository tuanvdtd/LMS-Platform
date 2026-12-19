import { fmtNum, fmtShare } from '@/lib/analytics';
import type { Engagement } from '@/types/analytics';
import { Delta, Num, Scorecard } from '../../_components/scorecard';

export function EngagementKpis({ data }: { data: Engagement }) {
  const { kpis, enrolled } = data;
  const lead =
    kpis.active7d === 0 ? (
      <>Chưa có học viên nào vào học trong 7 ngày qua.</>
    ) : (
      <>
        <Num>{fmtNum(kpis.active7d)}</Num> trong <Num>{fmtNum(enrolled)}</Num> học viên đã vào học trong 7 ngày qua.
      </>
    );
  return (
    <Scorecard
      lead={lead}
      main={{
        label: 'Học viên hoạt động 7 ngày',
        value: fmtNum(kpis.active7d),
        note: <Delta cur={kpis.active7d} prev={kpis.active7dPrev} since="7 ngày trước đó" />,
      }}
      stats={[
        {
          label: 'Bài đã hoàn thành 30 ngày',
          value: fmtNum(kpis.itemsDone30d),
          note: <Delta cur={kpis.itemsDone30d} prev={kpis.itemsDone30dPrev} since="30 ngày trước đó" />,
        },
        { label: 'Hoàn thành khoá', value: fmtShare(kpis.completed / enrolled), note: `${fmtNum(kpis.completed)} / ${fmtNum(enrolled)} học viên` },
      ]}
    />
  );
}
