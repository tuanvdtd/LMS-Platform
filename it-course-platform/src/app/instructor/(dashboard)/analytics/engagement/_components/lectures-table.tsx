// src/app/instructor/(dashboard)/analytics/engagement/_components/lectures-table.tsx
'use client';

import { Fragment, useState } from 'react';
import { ChevronRight, Video } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fmtClock, fmtNum, fmtShare } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import type { Engagement, Retention } from '@/types/analytics';
import { AnalyticsEmpty, Panel } from '../../_components/analytics-shell';
import { RetentionPanel } from './retention-panel';

type Props = { lectures: Engagement['lectures']; selectedId: string | null; enrolled: number; defaultLecture: Retention | null };

export function LecturesTable({ lectures, selectedId, enrolled, defaultLecture }: Props) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(selectedId ? [selectedId] : []));
  // Link "Nút thắt" ở Tiến độ theo bài đổi ?lecture= → mở thêm bài đó.
  const [followed, setFollowed] = useState(selectedId);
  if (selectedId !== followed) {
    setFollowed(selectedId);
    if (selectedId) setOpen((s) => new Set(s).add(selectedId));
  }
  if (!lectures.length) {
    return (
      <AnalyticsEmpty icon={Video} title="Khoá chưa có bài giảng video">
        Thêm bài giảng video để xem người xem dừng lại ở đâu.
      </AnalyticsEmpty>
    );
  }
  const toggle = (id: string) =>
    setOpen((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  return (
    <Panel
      title="Video"
      description="Bấm vào bài để mở đường giữ chân ngay bên dưới. Đoạn tua lại: số đoạn bị xem lại nhiều hơn hẳn phần còn lại của bài. Mốc rời bỏ: thời điểm nhiều người dừng xem nhất."
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Bài</TableHead>
            <TableHead className="text-right">Thời lượng</TableHead>
            <TableHead className="text-right">Người xem</TableHead>
            <TableHead className="text-right">Xem ≥ 90%</TableHead>
            <TableHead className="text-right">Xem trung bình</TableHead>
            <TableHead className="text-right">Đoạn tua lại</TableHead>
            <TableHead className="text-right">Mốc rời bỏ</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lectures.map((l) => {
            const on = open.has(l.itemId);
            const panelId = `retention-${l.itemId}`;
            return (
              <Fragment key={l.itemId}>
                <TableRow onClick={() => toggle(l.itemId)} className={cn('cursor-pointer', on && 'border-b-0 bg-primary-soft hover:bg-primary-soft')}>
                  <TableCell className="font-medium text-foreground">
                    <button
                      type="button"
                      aria-expanded={on}
                      aria-controls={panelId}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggle(l.itemId);
                      }}
                      className="flex items-center gap-2 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <ChevronRight className={cn('size-4 shrink-0 text-muted-foreground transition-transform', on && 'rotate-90 text-primary')} aria-hidden />
                      <span>
                        <span className="font-mono">{l.label}</span> {l.title}
                      </span>
                    </button>
                  </TableCell>
                  <TableCell className="text-right font-mono">{fmtClock(l.durationSec)}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <span className="font-mono">{fmtNum(l.viewers)}</span>{' '}
                    <span className="text-xs text-muted-foreground">
                      · <span className="font-mono">{fmtShare(l.started)}</span> đã bắt đầu
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono">{fmtShare(l.finished)}</TableCell>
                  <TableCell className="text-right font-mono">{fmtShare(l.avgWatched)}</TableCell>
                  <TableCell className="text-right font-mono">{l.peaks || '—'}</TableCell>
                  <TableCell className="text-right font-mono">{l.drop ? fmtClock(l.drop.fromSec) : '—'}</TableCell>
                </TableRow>
                {on && (
                  <TableRow className="bg-primary-soft hover:bg-primary-soft">
                    <TableCell colSpan={7} className="px-4 pt-0 pb-4">
                      <RetentionPanel id={panelId} itemId={l.itemId} enrolled={enrolled} defaultLecture={defaultLecture} />
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </Panel>
  );
}
