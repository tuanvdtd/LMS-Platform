'use client';

import { useState } from 'react';
import { ListFooter, ListToolbar } from '@/components/shared/list-controls';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { topicTrend } from '@/lib/skills';
import type { SkillTopic } from '@/types/skills';
import { AttemptBars, Change, LevelBadge, LevelLegend, NextUp, NoMatch, SkillAction, matches, type SkillsProps } from './skill-parts';
import { SkillGraph } from './skill-graph';

const PAGE = 10;
type Filter = 'goal' | 'measured' | 'all';

export function SkillsTable({ overview, now, next }: SkillsProps) {
  const { topics, history, edges, suggestedTopicIds } = overview;
  const byId = new Map(topics.map((t) => [t.id, t]));
  const goal = suggestedTopicIds.map((id) => byId.get(id)!);
  const measured = topics.filter((t) => t.pct !== null).sort((a, b) => a.pct! - b.pct!);
  const all = [...measured, ...topics.filter((t) => t.pct === null)];
  const lists: Record<Filter, SkillTopic[]> = { goal, measured, all };
  const [filter, setFilter] = useState<Filter>(goal.length ? 'goal' : measured.length ? 'measured' : 'all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const rows = q.trim() ? all.filter((t) => matches(t, q)) : lists[filter];
  // Các kỹ năng không nối nhau thì sơ đồ chỉ là một cột rời, không nói thêm gì so với bảng.
  const goalIds = new Set(suggestedTopicIds);
  const hasPath = edges.some((e) => goalIds.has(e.topicId) && goalIds.has(e.requiresId));
  const shown = rows.slice((page - 1) * PAGE, page * PAGE);

  return (
    <>
      {next && <NextUp next={next} now={now} />}
      {hasPath && (
        <section aria-labelledby="graph-title">
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
            <h2 id="graph-title" className="text-lg font-bold text-foreground">Lộ trình theo mục tiêu</h2>
            <p className="text-sm text-muted-foreground">
              Đã đo {goal.filter((t) => t.pct !== null).length} trên {goal.length} kỹ năng
            </p>
          </div>
          <SkillGraph topics={goal} edges={edges} nextId={next?.reason === 'suggested' ? next.topic.id : undefined} />
        </section>
      )}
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
                  const level = t.pct === null ? <LevelBadge pct={null} /> : (
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-lg font-bold text-foreground">{t.pct}%</span>
                        <LevelBadge pct={t.pct} />
                      </div>
                      {change !== null && <Change value={change} />}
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
        {shown.some((t) => t.pct !== null) && <LevelLegend />}
        {rows.length > PAGE && <ListFooter page={page} pageSize={PAGE} total={rows.length} unit="kỹ năng" onPage={setPage} />}
      </section>
    </>
  );
}
