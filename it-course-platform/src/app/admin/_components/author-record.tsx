'use client';

import { useState } from 'react';
import Link from 'next/link';
import { TriangleAlert } from 'lucide-react';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { ClientPagination } from '@/components/shared/client-pagination';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/admin-users';
import { getUserRemovals } from '@/lib/api/reports';
import { REMOVALS_PAGE_SIZE, type AuthorRecord as Rec, type Removal } from '@/types/report';

// key = "userId|page"; đổi trang giữ danh sách cũ (loading = true) tới khi trang mới về.
const load = (key: string) => {
  const [userId, page] = key.split('|');
  return getUserRemovals(userId, Number(page));
};

export function useRemovals(userId: string, page: number, enabled = true) {
  const r = useKeyed(enabled ? `${userId}|${page}` : null, load, { keepPrevious: true });
  const pages = r.data ? Math.max(1, Math.ceil(r.data.total / (r.data.pageSize || REMOVALS_PAGE_SIZE))) : 1;
  return { ...r, pages };
}

export const TYPE_LABEL = { course: 'Khoá', post: 'Bài' } as const;

export function RemovalsFooter({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (p: number) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs text-muted-foreground tabular-nums">
        Trang {page}/{pages} · {total} nội dung
      </p>
      {pages > 1 && <ClientPagination page={page} pageCount={pages} onPageChange={onPage} />}
    </div>
  );
}

export function RemovalsStatus({ error, empty, onRetry, onFirst }: { error: boolean; empty: boolean; onRetry: () => void; onFirst: () => void }) {
  if (error) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <TriangleAlert className="size-4 shrink-0" aria-hidden />
        Không thể tải danh sách.
        <Button variant="outline" size="sm" onClick={onRetry}>
          Thử lại
        </Button>
      </div>
    );
  }
  if (empty) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        Trang này không còn nội dung.
        <Button variant="outline" size="sm" onClick={onFirst}>
          Về trang 1
        </Button>
      </div>
    );
  }
  return null;
}

export function AuthorRecord({ userId, record, showTitle = true, showRemovals = true }: { userId: string; record: Rec; showTitle?: boolean; showRemovals?: boolean }) {
  const removedTotal = record.removed.course + record.removed.post;
  const clean = removedTotal === 0 && record.reports.total === 0 && record.locks.count === 0;
  const { reports, locks, removed } = record;
  return (
    <div className="flex flex-col gap-3 text-sm">
      {showTitle && <p className="text-xs font-medium text-muted-foreground">Hồ sơ vi phạm</p>}
      {clean ? (
        <p className="text-muted-foreground">Chưa có vi phạm nào.</p>
      ) : (
        <dl className="flex flex-col gap-2.5">
          <Row label="Nội dung bị gỡ" value={String(removedTotal)} sub={removedTotal > 0 ? `${removed.course} khoá, ${removed.post} bài` : undefined} />
          <Row
            label="Báo cáo nhận được"
            value={`${reports.total}${reports.total > 0 ? ` từ ${reports.reporters} người` : ''}`}
            sub={reports.total > 0 ? `đang mở ${reports.open} · đã xử lý ${reports.resolved} · bỏ qua ${reports.dismissed}` : undefined}
          />
          <Row
            label="Từng bị khoá"
            value={locks.count > 0 ? `${locks.count} lần` : 'Chưa'}
            sub={locks.lastAt ? `gần nhất ${formatDate(locks.lastAt)}` : undefined}
          />
        </dl>
      )}
      {showRemovals && removedTotal > 0 && <RemovedList userId={userId} />}
    </div>
  );
}

function Row({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-muted-foreground">{label}</dt>
        <dd className="font-medium tabular-nums">{value}</dd>
      </div>
      {sub && <p className="text-right text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function RemovedList({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload, pages } = useRemovals(userId, page);
  return (
    <div className="flex flex-col gap-2 border-t pt-3">
      <p className="text-xs font-medium text-muted-foreground">Nội dung từng bị gỡ</p>
      {!data && !error ? (
        <div className="flex flex-col gap-2" role="status" aria-busy="true" aria-label="Đang tải danh sách">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      ) : (
        <>
          <RemovalsStatus error={error} empty={!!data && data.items.length === 0} onRetry={reload} onFirst={() => setPage(1)} />
          {data && data.items.length > 0 && (
            <>
              <ul className={loading ? 'flex flex-col divide-y opacity-60 transition-opacity' : 'flex flex-col divide-y'} aria-busy={loading}>
                {data.items.map((r) => (
                  <RemovalItem key={r.targetId} r={r} />
                ))}
              </ul>
              <RemovalsFooter page={page} pages={pages} total={data.total} onPage={setPage} />
            </>
          )}
        </>
      )}
    </div>
  );
}

function RemovalItem({ r }: { r: Removal }) {
  return (
    <li className="flex min-w-0 flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
      <div className="flex items-baseline gap-2">
        <span className="shrink-0 text-xs text-muted-foreground">{TYPE_LABEL[r.targetType]}</span>
        <Link href={`/admin/reports/${r.targetType}/${r.targetId}`} className="min-w-0 truncate font-medium hover:text-primary hover:underline">
          {r.title}
        </Link>
      </div>
      <p className="truncate text-xs text-muted-foreground">
        {formatDate(r.removedAt)}
        {r.reason && ` · ${r.reason}`}
      </p>
    </li>
  );
}
