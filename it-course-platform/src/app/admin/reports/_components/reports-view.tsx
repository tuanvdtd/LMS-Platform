'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Inbox, TriangleAlert } from 'lucide-react';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { AdminReportsTableSkeleton } from '@/components/skeletons/admin-reports-skeleton';
import { ClientPagination } from '@/components/shared/client-pagination';
import { Button } from '@/components/ui/button';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { listReports } from '@/lib/api/reports';
import { fullTime, timeAgo } from '@/lib/time-ago';
import { REPORT_PAGE_SIZE, REPORT_REASON_LABEL, REPORT_TARGET_LABEL, type ReportsPage, type ReportTarget } from '@/types/report';

type Tab = 'open' | 'removed';
const TYPES: ReportTarget[] = ['course', 'post'];

// key = "tab|type|page" → đổi bộ lọc là đổi key, hook tải lại.
const load = (key: string): Promise<ReportsPage> => {
  const [tab, type, page] = key.split('|');
  return listReports({ tab: tab as Tab, type: type as ReportTarget, page: Number(page) });
};

export function ReportsView() {
  const sp = useSearchParams();
  const router = useRouter();
  const tab: Tab = sp.get('tab') === 'removed' ? 'removed' : 'open';
  const type: ReportTarget = sp.get('type') === 'post' ? 'post' : 'course';
  const page = Math.max(1, Number(sp.get('page')) || 1);
  const { data, error, loading, reload } = useKeyed(`${tab}|${type}|${page}`, load, { keepPrevious: true });

  const go = (next: Partial<{ tab: Tab; type: ReportTarget; page: number }>) => {
    const f = { tab, type, page, ...next };
    router.replace(`/admin/reports?tab=${f.tab}&type=${f.type}&page=${f.page}`);
  };

  const pages = data ? Math.max(1, Math.ceil(data.total / (data.pageSize || REPORT_PAGE_SIZE))) : 1;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold">Báo cáo vi phạm</h1>

      <section className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <Tabs value={tab} onValueChange={(v) => go({ tab: v as Tab, page: 1 })}>
          <TabsList variant="line" aria-label="Trạng thái báo cáo">
            <TabsTrigger value="open">Chờ xử lý</TabsTrigger>
            <TabsTrigger value="removed">Đã gỡ</TabsTrigger>
          </TabsList>
        </Tabs>
        <div role="group" aria-label="Loại nội dung" className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <Button key={t} size="sm" variant={t === type ? 'secondary' : 'outline'} aria-pressed={t === type} onClick={() => go({ type: t, page: 1 })}>
              {REPORT_TARGET_LABEL[t]}
              {tab === 'open' && data ? ` (${data.openCounts[t]})` : ''}
            </Button>
          ))}
        </div>

        {error ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <TriangleAlert />
              </EmptyMedia>
              <EmptyTitle>Không thể tải danh sách báo cáo</EmptyTitle>
              <EmptyDescription>Vui lòng kiểm tra kết nối và thử lại.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={reload}>
                Thử lại
              </Button>
            </EmptyContent>
          </Empty>
        ) : !data ? (
          <AdminReportsTableSkeleton />
        ) : data.items.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Inbox />
              </EmptyMedia>
              <EmptyTitle>{tab === 'open' ? 'Không có báo cáo nào đang chờ' : 'Chưa có nội dung nào bị gỡ'}</EmptyTitle>
            </EmptyHeader>
            {page > 1 && (
              <EmptyContent>
                <Button variant="outline" onClick={() => go({ page: 1 })}>
                  Về trang 1
                </Button>
              </EmptyContent>
            )}
          </Empty>
        ) : (
          <>
            <div className={loading ? 'opacity-60 transition-opacity' : undefined} aria-busy={loading}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nội dung</TableHead>
                    {tab === 'open' ? (
                      <>
                        <TableHead>Lý do chính</TableHead>
                        <TableHead className="text-right">Số báo cáo</TableHead>
                        <TableHead>Lần gần nhất</TableHead>
                      </>
                    ) : (
                      <>
                        <TableHead>Lý do gỡ</TableHead>
                        <TableHead>Lúc gỡ</TableHead>
                      </>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((r) => {
                    const href = `/admin/reports/${r.targetType}/${r.targetId}`;
                    return (
                      <TableRow key={`${r.targetType}-${r.targetId}`} className="cursor-pointer" onClick={() => router.push(href)}>
                        <TableCell className="max-w-sm whitespace-normal">
                          <Link href={href} onClick={(e) => e.stopPropagation()} className="font-medium [overflow-wrap:anywhere] hover:text-primary hover:underline">
                            {r.title}
                          </Link>
                          <div className="text-xs text-muted-foreground">{r.author?.name ?? 'Không rõ tác giả'}</div>
                        </TableCell>
                        {tab === 'open' ? (
                          <>
                            <TableCell className={r.topReason === 'harmful' ? 'font-medium text-destructive' : undefined}>
                              {r.topReason ? REPORT_REASON_LABEL[r.topReason] : '—'}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">{r.reportCount}</TableCell>
                            <TableCell title={r.lastReportedAt ? fullTime(r.lastReportedAt) : undefined}>
                              {r.lastReportedAt ? timeAgo(r.lastReportedAt) : '—'}
                            </TableCell>
                          </>
                        ) : (
                          <>
                            <TableCell className="max-w-xs whitespace-normal [overflow-wrap:anywhere]">{r.removedReason ?? '—'}</TableCell>
                            <TableCell title={r.removedAt ? fullTime(r.removedAt) : undefined}>{r.removedAt ? timeAgo(r.removedAt) : '—'}</TableCell>
                          </>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            {pages > 1 && (
              <div className="flex justify-end">
                <ClientPagination page={page} pageCount={pages} onPageChange={(p) => go({ page: p })} />
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
