'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { ExternalLink, EyeOff, FileX, Lock, RotateCcw, TriangleAlert, X } from 'lucide-react';
import { toast } from 'sonner';
import { AdminReportDetailSkeleton } from '@/components/skeletons/admin-reports-skeleton';
import { CourseStatusBadge } from '@/components/shared/course-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { adminRemoveCourse, adminRestoreCourse, dismissReports, getReportTarget } from '@/lib/api/reports';
import { apiMessage } from '@/lib/api/checkout';
import { adminRemovePost, adminRestorePost } from '@/lib/api/my-posts';
import { authClient } from '@/lib/auth-client';
import { isAdmin } from '@/lib/instructor-role';
import { fullTime, timeAgo } from '@/lib/time-ago';
import { COURSE_REMOVE_PRESETS, POST_REMOVE_PRESETS, REPORT_HISTORY_LABEL, REPORT_REASON_LABEL, REPORT_TARGET_LABEL, type ReportTarget, type ReportTargetDetail } from '@/types/report';
import type { CourseStatus } from '@/types/instructor-course';
import { AuthorRecord } from '../../../../_components/author-record';
import { BackLink, fmtDateTime, Panel, RejectDialog } from '../../../../_components/review-ui';
import { LockDialog } from '../../../../users/[id]/_components/lock-dialog';

const POST_STATUS_LABEL: Record<string, string> = { draft: 'Bản nháp', published: 'Đang hiển thị', removed: 'Đã gỡ' };
const BACK = '/admin/reports';

export function ReportDetail({ type, id }: { type: ReportTarget; id: string }) {
  const admin = isAdmin(authClient.useSession().data?.user);
  const [detail, setDetail] = useState<ReportTargetDetail | null>(null);
  const [loadError, setLoadError] = useState<'notFound' | 'failed' | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [lockOpen, setLockOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // Chỉ setState trong callback (lint react-hooks/set-state-in-effect).
  useEffect(() => {
    let stale = false;
    getReportTarget(type, id).then(
      (d) => {
        if (!stale) {
          setDetail(d);
          setLoadError(null);
        }
      },
      (e) => {
        if (!stale) setLoadError(axios.isAxiosError(e) && e.response?.status === 404 ? 'notFound' : 'failed');
      },
    );
    return () => {
      stale = true;
    };
  }, [type, id, reloadKey]);

  if (loadError) {
    return (
      <div className="flex flex-col gap-4">
        <BackLink href={BACK}>Báo cáo vi phạm</BackLink>
        <div className="rounded-2xl border bg-card p-5">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">{loadError === 'notFound' ? <FileX /> : <TriangleAlert />}</EmptyMedia>
              <EmptyTitle>{loadError === 'notFound' ? 'Không tìm thấy nội dung' : 'Không thể tải chi tiết báo cáo'}</EmptyTitle>
              {loadError === 'failed' && <EmptyDescription>Vui lòng kiểm tra kết nối và thử lại.</EmptyDescription>}
            </EmptyHeader>
            {loadError === 'failed' && (
              <EmptyContent>
                <Button variant="outline" onClick={reload}>
                  Thử lại
                </Button>
              </EmptyContent>
            )}
          </Empty>
        </div>
      </div>
    );
  }
  if (!detail) return <AdminReportDetailSkeleton />;

  const { target, reports, history } = detail;
  const isCourse = type === 'course';
  const removed = isCourse ? target.removedAt !== null : target.status === 'removed';
  const canRestore = admin && (isCourse ? target.removedAt !== null && target.status === 'unpublished' : target.status === 'removed');
  const visible = target.status === 'published';
  const author = target.author;
  const removedCount = author?.record ? author.record.removed.course + author.record.removed.post : 0;
  const preselect = removed && target.removedAt
    ? [{ targetType: type, targetId: id, title: target.title, reason: target.removedReason, removedAt: target.removedAt }]
    : [];

  async function run(action: () => Promise<unknown>, success: string, description?: string) {
    setBusy(true);
    try {
      await action();
      toast.success(success, description ? { description } : undefined);
      setRemoveOpen(false);
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <BackLink href={BACK}>Báo cáo vi phạm</BackLink>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Panel title="Báo cáo" meta={`${reports.length} báo cáo`}>
            {reports.length === 0 ? (
              <p className="text-sm text-muted-foreground">Không còn báo cáo nào đang chờ.</p>
            ) : (
              <ul className="flex flex-col divide-y">
                {reports.map((r) => (
                  <li key={r.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                      <span>
                        <span className="font-medium">{r.reporter.name}</span> ·{' '}
                        <span className={r.reason === 'harmful' ? 'font-medium text-destructive' : undefined}>{REPORT_REASON_LABEL[r.reason]}</span>
                      </span>
                      <span className="text-xs text-muted-foreground" title={fmtDateTime(r.createdAt)}>
                        {fullTime(r.createdAt)}
                      </span>
                    </div>
                    {r.detail && <p className="text-sm whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">{r.detail}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Nhật ký xử lý">
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground">Chưa có thao tác nào.</p>
            ) : (
              <ul className="flex flex-col divide-y">
                {history.map((h) => {
                  const reason = typeof h.data.reason === 'string' ? h.data.reason : null;
                  return (
                    <li key={h.id} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                        <span>
                          <span className="font-medium">{REPORT_HISTORY_LABEL[h.action] ?? h.action}</span>
                          {' · '}
                          {h.actorName ?? 'Hệ thống'}
                        </span>
                        <span className="text-xs text-muted-foreground">{fullTime(h.createdAt)}</span>
                      </div>
                      {reason && <p className="text-sm whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">{reason}</p>}
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>

        <aside className="flex flex-col gap-4 self-start rounded-xl border bg-card p-5 shadow-sm lg:sticky lg:top-20">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground">{REPORT_TARGET_LABEL[type]}</p>
            <h1 className="text-lg font-semibold [overflow-wrap:anywhere]">{target.title}</h1>
            <div>
              {isCourse ? (
                <CourseStatusBadge status={target.status as CourseStatus} />
              ) : (
                <Badge variant={target.status === 'published' ? 'success' : 'secondary'}>{POST_STATUS_LABEL[target.status] ?? target.status}</Badge>
              )}
            </div>
            {visible && target.slug && (
              <Link href={`/${isCourse ? 'course' : 'blog'}/${target.slug}`} target="_blank" className="inline-flex w-fit items-center gap-1 text-sm text-primary hover:underline">
                Xem trang công khai
                <ExternalLink className="size-3.5" aria-hidden />
              </Link>
            )}
          </div>

          {author && (
            <div className="flex flex-col gap-1 border-t pt-4 text-sm">
              <p className="text-xs font-medium text-muted-foreground">Tác giả</p>
              {author.staff || !admin ? (
                <span className="font-medium">{author.name}</span>
              ) : (
                <Link href={`/admin/users/${author.id}`} className="w-fit font-medium hover:text-primary hover:underline">
                  {author.name}
                </Link>
              )}
              <span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{author.email}</span>
              <span className="text-xs text-muted-foreground" title={fmtDateTime(author.createdAt)}>
                Tham gia {timeAgo(author.createdAt)}
              </span>
              {author.locked && (
                <Badge variant="danger" className="mt-1 w-fit">
                  <Lock data-icon="inline-start" />
                  Đang bị khoá
                </Badge>
              )}
            </div>
          )}

          {target.approvedBy && (
            <div className="flex flex-col gap-1 border-t pt-4 text-sm">
              <p className="text-xs font-medium text-muted-foreground">Người duyệt</p>
              <span className="font-medium">{target.approvedBy.name}</span>
              <span className="text-xs text-muted-foreground">Duyệt lúc {fmtDateTime(target.approvedBy.at)}</span>
            </div>
          )}

          {author?.record && (
            <div className="border-t pt-4">
              <AuthorRecord userId={author.id} record={author.record} showRemovals={admin} />
            </div>
          )}

          {removed && (
            <div className="flex flex-col gap-1 border-t pt-4 text-sm">
              <p className="text-xs font-medium text-muted-foreground">Đã gỡ{target.removedAt ? ` lúc ${fmtDateTime(target.removedAt)}` : ''}</p>
              {target.removedReason && <p className="whitespace-pre-line [overflow-wrap:anywhere]">{target.removedReason}</p>}
            </div>
          )}

          <div className="flex flex-col gap-2 border-t pt-4">
            {visible && (
              <Button variant="destructive" disabled={busy} onClick={() => setRemoveOpen(true)}>
                <EyeOff data-icon="inline-start" />
                Gỡ nội dung
              </Button>
            )}
            {canRestore && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  isCourse
                    ? run(() => adminRestoreCourse(id), 'Đã đăng lại khoá học', 'Thay đổi có hiệu lực trong vòng 1 phút.')
                    : run(() => adminRestorePost(id), 'Đã mở lại bài về bản nháp')
                }
              >
                <RotateCcw data-icon="inline-start" />
                {isCourse ? 'Đăng lại khoá' : 'Mở lại bài (về nháp)'}
              </Button>
            )}
            {reports.length > 0 && (
              <Button variant="outline" disabled={busy} onClick={() => run(() => dismissReports(type, id), 'Đã bỏ qua báo cáo')}>
                <X data-icon="inline-start" />
                Bỏ qua báo cáo
              </Button>
            )}
            {admin && author && !author.staff && !author.locked && (
              <>
                <Button
                  variant="outline"
                  disabled={busy || removedCount === 0}
                  aria-describedby={removedCount === 0 ? 'lock-author-hint' : undefined}
                  onClick={() => setLockOpen(true)}
                >
                  <Lock data-icon="inline-start" />
                  Khoá tài khoản tác giả
                </Button>
                {removedCount === 0 && (
                  <p id="lock-author-hint" className="text-xs text-muted-foreground">
                    Tác giả chưa có nội dung nào bị gỡ. Gỡ nội dung vi phạm trước khi khoá tài khoản.
                  </p>
                )}
              </>
            )}
            {!visible && !canRestore && reports.length === 0 && <p className="text-sm text-muted-foreground">Không có thao tác nào khả dụng.</p>}
          </div>
        </aside>
      </div>

      <RejectDialog
        open={removeOpen}
        onOpenChange={setRemoveOpen}
        title={isCourse ? 'Gỡ khoá học này?' : 'Gỡ bài viết này?'}
        description={
          isCourse
            ? 'Khoá học sẽ ngừng bán và không còn hiển thị trong danh mục. Học viên đã ghi danh vẫn tiếp tục học. Giảng viên nhận được lý do để chỉnh sửa và gửi duyệt lại.'
            : 'Bài viết sẽ không còn hiển thị công khai. Tác giả nhận được lý do và không thể tự xuất bản lại. Quản trị viên có thể khôi phục bài về bản nháp.'
        }
        presets={isCourse ? COURSE_REMOVE_PRESETS : POST_REMOVE_PRESETS}
        max={500}
        busy={busy}
        reasonLabel={isCourse ? 'Lý do gỡ khoá' : 'Lý do gỡ bài'}
        placeholder="Tác giả sẽ đọc lý do này."
        confirmLabel="Gỡ nội dung"
        onConfirm={(reason) =>
          isCourse
            ? run(() => adminRemoveCourse(id, reason), 'Đã gỡ khoá học', 'Thay đổi có hiệu lực trong vòng 1 phút.')
            : run(() => adminRemovePost(id, reason), 'Đã gỡ bài', 'Thay đổi có hiệu lực trong vòng 1 phút.')
        }
      />
      <LockDialog
        user={lockOpen && author ? { id: author.id, name: author.name } : null}
        evidence={{ required: true, preselect }}
        onClose={() => setLockOpen(false)}
        onLocked={() => {
          setLockOpen(false);
          reload();
        }}
      />
    </div>
  );
}
