'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ListFooter, ListToolbar } from '@/components/shared/list-controls';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { topicTrend } from '@/lib/skills';
import type { SkillTopic, SkillsOverview } from '@/types/skills';
import { AttemptBars, Change, LevelBadge, LevelLegend, NoMatch, SkillAction, matches } from './skill-parts';

const PAGE = 10;
type Filter = 'goal' | 'measured' | 'all';

export function SkillsTable({ overview, goal, now }: { overview: SkillsOverview; goal: SkillTopic[]; now: number }) {
  const { topics, history } = overview;
  const measured = topics.filter((t) => t.rating !== null).sort((a, b) => a.rating! - b.rating!);
  const all = [...measured, ...topics.filter((t) => t.rating === null)];
  const lists: Record<Filter, SkillTopic[]> = { goal, measured, all };
  const [filter, setFilter] = useState<Filter>(goal.length ? 'goal' : measured.length ? 'measured' : 'all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const rows = q.trim() ? all.filter((t) => matches(t, q)) : lists[filter];
  const shown = rows.slice((page - 1) * PAGE, page * PAGE);

  return (
    <section aria-labelledby="list-title" className="flex flex-col gap-4">
      <h2 id="list-title" className="text-lg font-bold text-foreground">Bài đánh giá kỹ năng</h2>
      <ListToolbar
        label="Lọc kỹ năng"
        filters={[
          ...(goal.length ? [{ value: 'goal' as const, label: 'Theo mục tiêu', count: goal.length }] : []),
          { value: 'measured' as const, label: 'Đã đo', count: measured.length },
          { value: 'all' as const, label: 'Tất cả', count: all.length },
        ]}
        value={filter}
        onFilter={(f) => { setFilter(f); setQ(''); setPage(1); }}
        search={q}
        onSearch={(s) => { setQ(s); setPage(1); }}
        searchLabel="Tìm kỹ năng"
      />
      {rows.length === 0 ? (
        q.trim() ? <NoMatch q={q} /> : <p className="py-8 text-center text-sm text-muted-foreground">Bạn chưa đo kỹ năng nào.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="lg:w-[24%]">Kỹ năng</TableHead>
                <TableHead className="w-[24%] max-lg:hidden">Mức hiện tại</TableHead>
                <TableHead className="max-lg:hidden">Các lần làm bài</TableHead>
                <TableHead className="w-px"><span className="sr-only">Thao tác</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((t) => {
                const { points, change } = topicTrend(history, t.id);
                const level = t.rating === null ? <LevelBadge rating={null} /> : (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-lg font-bold text-foreground">{t.rating} Elo</span>
                      <LevelBadge rating={t.rating} />
                    </div>
                    {change !== null && <Change value={change} />}
                    {t.lastAttemptId && (
                      <Link
                        href={`/skills/${t.slug}?attempt=${t.lastAttemptId}`}
                        aria-label={`Xem kết quả gần nhất: ${t.name}`}
                        className="inline-flex min-h-11 w-fit items-center text-sm font-medium text-primary underline-offset-4 hover:underline sm:min-h-6"
                      >
                        Xem kết quả
                      </Link>
                    )}
                  </div>
                );
                const bars = points.length > 0 && <AttemptBars name={t.name} points={points} />;
                return (
                  <TableRow key={t.id}>
                    <TableCell className="py-3">
                      <p className="font-semibold text-foreground">{t.name}</p>
                      {t.category && <p className="text-xs text-muted-foreground max-lg:hidden">{t.category}</p>}
                      <div className="mt-1 flex flex-col gap-2 lg:hidden">{level}{bars}</div>
                    </TableCell>
                    <TableCell className="py-3 max-lg:hidden">{level}</TableCell>
                    <TableCell className="py-3 max-lg:hidden">{bars || <span className="text-muted-foreground">–</span>}</TableCell>
                    <TableCell className="py-3 text-right"><SkillAction t={t} now={now} /></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      {shown.some((t) => t.rating !== null) && <LevelLegend />}
      {rows.length > PAGE && <ListFooter page={page} pageSize={PAGE} total={rows.length} unit="kỹ năng" onPage={setPage} />}
    </section>
  );
}
