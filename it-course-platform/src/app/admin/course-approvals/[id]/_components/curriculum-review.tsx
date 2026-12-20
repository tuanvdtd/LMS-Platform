'use client';

import { useCallback, useState } from 'react';
import { ChevronDown, CircleCheck, CircleHelp, Code, ExternalLink, Eye, FileText, Paperclip, PlayCircle, TriangleAlert, type LucideIcon } from 'lucide-react';
import { toast } from 'sonner';
import { VideoPreviewDialog } from '@/app/instructor/(manage)/courses/[id]/manage/_components/curriculum/video-preview-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getApprovalAssetUrl } from '@/lib/api/course-approvals';
import { cn } from '@/lib/utils';
import { type AssetRef, type CurriculumItem, type CurriculumSection, formatDuration, ITEM_TYPE_LABEL, type QuizDetail } from '@/types/curriculum';
import { Panel } from '../../../_components/review-ui';
import { ItemReviewSheet, type ReviewEntry } from './item-review-sheet';

// Màu chỉ để phân loại nội dung (DESIGN: bài giảng primary, quiz tertiary, bài code cam đất).
function kindOf(item: CurriculumItem): { icon: LucideIcon; className: string } {
  if (item.type === 'lecture') return item.document ? { icon: FileText, className: 'bg-primary-soft text-primary' } : { icon: PlayCircle, className: 'bg-primary-soft text-primary' };
  if (item.type === 'coding_exercise') return { icon: Code, className: 'bg-brand-accent-soft text-brand-accent-strong' };
  return { icon: CircleHelp, className: 'bg-tertiary-soft text-tertiary' };
}

// "1 giờ 23 phút" / "48 phút".
const totalTime = (sec: number) => {
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ''}`;
};

// Quiz và bài code mở được trong ngăn kéo; viewed ở ReviewActions đếm theo cùng danh sách này.
export const isReviewable = (item: CurriculumItem, quizzes: Record<string, QuizDetail>) => item.type === 'coding_exercise' || !!quizzes[item.id];

// Giáo trình để người duyệt xem trước. Asset lấy qua URL ký của admin.
export function CurriculumReview({
  approvalId,
  sections,
  quizzes,
  viewed,
  onView,
}: {
  approvalId: string;
  sections: CurriculumSection[];
  quizzes: Record<string, QuizDetail>;
  viewed: ReadonlySet<string>;
  onView: (itemId: string) => void;
}) {
  const [video, setVideo] = useState<AssetRef | null>(null);
  // useCallback: loadUrl nằm trong deps effect của Player, đổi tham chiếu sẽ tải lại video.
  const loadUrl = useCallback((assetId: string) => getApprovalAssetUrl(approvalId, assetId), [approvalId]);
  // Tách id khỏi open: lúc ngăn kéo trượt ra vẫn còn nội dung.
  const [current, setCurrent] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  function view(itemId: string) {
    setCurrent(itemId);
    setSheetOpen(true);
    onView(itemId);
  }

  const items = sections.flatMap((s) => s.items);
  const entries: ReviewEntry[] = sections
    .flatMap((s) => s.items.map((item) => ({ item, section: s.title })))
    .map((e, i) => ({ ...e, no: i + 1 }))
    .filter((e) => isReviewable(e.item, quizzes));
  const videoSec = items.reduce((t, i) => t + (i.video ? i.durationSec : 0), 0);
  const count = (type: CurriculumItem['type']) => items.filter((i) => i.type === type).length;
  const summary = [
    `${sections.length} phần`,
    `${count('lecture')} bài giảng`,
    videoSec > 0 && `${totalTime(videoSec)} video`,
    count('quiz') + count('practice_test') > 0 && `${count('quiz') + count('practice_test')} quiz`,
    count('coding_exercise') > 0 && `${count('coding_exercise')} bài code`,
  ]
    .filter(Boolean)
    .join(' · ');

  // Mở tab trước khi await để trình duyệt không chặn popup, rồi trỏ tới URL ký.
  async function openPdf(assetId: string) {
    const tab = window.open('', '_blank');
    try {
      const { url } = await getApprovalAssetUrl(approvalId, assetId);
      if (tab) {
        tab.opener = null;
        tab.location.href = url;
      }
    } catch {
      tab?.close();
      toast.error('Không thể mở tệp, vui lòng thử lại');
    }
  }

  function renderItem(item: CurriculumItem, n: number) {
    const { icon: Icon, className } = kindOf(item);
    const quiz = quizzes[item.id];
    const reviewable = isReviewable(item, quizzes);
    const exercise = item.type === 'coding_exercise';
    const empty = item.type === 'lecture' && !item.video && !item.document;
    return (
      <li
        key={item.id}
        className={cn('flex flex-col gap-3 px-5 py-3', reviewable && 'cursor-pointer transition-colors hover:bg-muted/60')}
        onClick={reviewable ? () => view(item.id) : undefined}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className={cn('grid size-8 shrink-0 place-items-center rounded-md', className)}>
            <Icon className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-pretty text-foreground">
              <span className="text-muted-foreground tabular-nums">{n}.</span> {item.title}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="text-xs text-muted-foreground">
                {ITEM_TYPE_LABEL[item.type]}
                {item.video && item.durationSec > 0 && (
                  <>
                    {' · '}
                    <span className="font-mono tabular-nums">{formatDuration(item.durationSec)}</span>
                  </>
                )}
                {quiz && ` · ${quiz.questions.length} câu hỏi`}
                {empty && <span className="font-medium text-warning"> · Chưa có nội dung</span>}
              </p>
              {exercise && (
                <span className={cn('flex items-center gap-1 text-xs font-medium whitespace-nowrap', item.isPublished ? 'text-success' : 'text-warning')}>
                  {item.isPublished ? <CircleCheck className="size-3.5" aria-hidden /> : <TriangleAlert className="size-3.5" aria-hidden />}
                  {item.isPublished ? 'Đã kiểm lời giải' : 'Chưa kiểm lời giải'}
                </span>
              )}
              {viewed.has(item.id) && (
                <Badge variant="info">
                  <Eye aria-hidden />
                  Đã xem
                </Badge>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {item.video && (
              <Button size="sm" variant="outline" onClick={() => setVideo(item.video)}>
                <PlayCircle data-icon="inline-start" />
                Xem video
              </Button>
            )}
            {item.document && (
              <Button size="sm" variant="outline" onClick={() => openPdf(item.document!.id)}>
                <ExternalLink data-icon="inline-start" />
                Mở PDF
              </Button>
            )}
            {reviewable && (
              // Không gắn onClick: cú bấm nổi lên <li>, cả hàng là vùng mở.
              <Button size="sm" variant="outline" className="max-sm:h-11">
                {quiz ? 'Xem câu hỏi' : 'Xem đề và test'}
              </Button>
            )}
          </div>
        </div>

        {item.resources.length > 0 && (
          <ul className="ml-11 flex flex-col gap-1">
            {item.resources.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => openPdf(r.asset.id)}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-1.5 text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Paperclip className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{r.title}</span>
                  <ExternalLink className="size-3 shrink-0" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </li>
    );
  }

  let n = 0;
  return (
    <>
      <Panel title="Giáo trình" meta={summary} className="overflow-hidden [&>div]:p-0">
        {sections.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">Khoá chưa có phần nào.</p>
        ) : (
          sections.map((s, i) => (
            // Khoá ít phần: mở hết để lướt; nhiều phần: đóng sẵn, tránh bức tường bài.
            <details key={s.id} open={sections.length <= 4} className="group border-b last:border-b-0">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 bg-muted/50 px-5 py-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
                <span className="min-w-0 flex-1 text-sm font-semibold text-foreground">
                  Phần {i + 1}: {s.title}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">{s.items.length} mục</span>
              </summary>
              {s.items.length === 0 ? (
                <p className="px-5 py-3 text-sm text-muted-foreground">Phần này chưa có bài.</p>
              ) : (
                <ul className="divide-y">{s.items.map((item) => renderItem(item, ++n))}</ul>
              )}
            </details>
          ))
        )}
      </Panel>
      <ItemReviewSheet
        approvalId={approvalId}
        entries={entries}
        quizzes={quizzes}
        itemId={current}
        open={sheetOpen}
        onSelect={view}
        onClose={() => setSheetOpen(false)}
      />
      <VideoPreviewDialog asset={video} onClose={() => setVideo(null)} loadUrl={loadUrl} />
    </>
  );
}
