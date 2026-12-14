'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, CircleCheck, CircleDashed, CircleHelp, ClipboardCheck, CodeXml, FileText, Play, Plus, Trash2, TriangleAlert } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { deleteItem, updateItem } from '@/lib/api/curriculum';
import { cn } from '@/lib/utils';
import { type CurriculumItem, formatDuration, type ItemType } from '@/types/curriculum';
import { useCourse } from '../course-provider';
import { GuardedLink } from '../guarded-link';
import { useCurriculum } from './curriculum-context';
import { DragHandle } from './drag-handle';
import { InlineTitle } from './inline-title';
import { LectureDetailPanel } from './lecture-detail-panel';

// Icon + màu nền theo loại mục (bài giảng PDF dùng icon tài liệu).
export const TYPE_ICON: Record<ItemType, { icon: typeof Play; className: string }> = {
  lecture: { icon: Play, className: 'bg-primary-soft text-primary' },
  quiz: { icon: CircleHelp, className: 'bg-tertiary-soft text-tertiary' },
  practice_test: { icon: ClipboardCheck, className: 'bg-tone-teal-soft text-tone-teal' },
  coding_exercise: { icon: CodeXml, className: 'bg-brand-accent-soft text-brand-accent-strong' },
};

const DONE = { className: 'border-success-border bg-success-soft text-success', icon: CircleCheck };
const TODO = { className: 'border-warning-border bg-warning-soft text-warning', icon: TriangleAlert };
const IDLE = { className: 'border-transparent bg-muted text-muted-foreground', icon: CircleDashed };

function chipOf(item: CurriculumItem): { text: string } & typeof DONE {
  if (item.type === 'quiz') return item.isPublished ? { text: 'Đã có câu hỏi', ...DONE } : { text: 'Chưa có câu hỏi', ...TODO };
  if (item.type === 'coding_exercise') {
    return item.isPublished ? { text: 'Đã kiểm lời giải', ...DONE } : { text: 'Chưa kiểm lời giải', ...TODO };
  }
  if (item.type !== 'lecture') return { text: 'Chưa xuất bản', ...IDLE };
  if (item.lectureKind === 'video') return { text: `Video · ${formatDuration(item.durationSec)}`, ...DONE };
  if (item.lectureKind === 'document') return { text: 'PDF', ...DONE };
  return { text: 'Chưa có nội dung', ...TODO };
}

// label: "Bài giảng 3" — đánh số theo loại trên cả khoá, tính ở CurriculumEditor.
export function ItemRow({ item, label }: { item: CurriculumItem; label: string }) {
  const { courseId, locked, busy, run, openItemId, toggleItem, confirm } = useCurriculum();
  const { dirty } = useCourse();
  const open = openItemId === item.id;
  // Kéo sang phần khác sẽ remount ItemRow → panel đang dirty/đang tải sẽ mất, nên chặn kéo.
  const dragLocked = locked || (open && dirty);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    data: { type: 'item' },
    disabled: dragLocked || busy,
  });
  const chip = chipOf(item);
  const { icon: Icon, className: iconClass } = TYPE_ICON[item.type];
  const TypeIcon = item.lectureKind === 'document' ? FileText : Icon;

  const remove = () => {
    const go = () => void run(() => deleteItem(courseId, item.id));
    const unsaved = open && dirty;
    if (item.lectureKind || item.resources.length || unsaved) {
      confirm(
        `Xoá "${label}: ${item.title}"?${unsaved ? ' Thay đổi chưa lưu sẽ mất.' : ''} File PDF vẫn còn trong thư viện.`,
        go,
      );
    } else go();
  };

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn('group bg-card', isDragging && 'relative z-10 rounded-lg opacity-80 shadow-lg')}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2 pr-3 pl-2 sm:flex-nowrap">
        <DragHandle ref={setActivatorNodeRef} label={`Kéo để đổi chỗ ${label}`} disabled={dragLocked} {...attributes} {...listeners} />
        <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', iconClass)} aria-hidden>
          <TypeIcon className="size-4" />
        </span>
        {/* Nhãn loại nằm trên tên: tên mọi mục bắt đầu cùng một cột dù nhãn dài ngắn khác nhau ("Bài giảng 10", "Bài tập lập trình 1").
            pl = px-2 + viền 1px của ô sửa tên, để nhãn thẳng mép chữ bên dưới. */}
        <div className="flex min-w-40 flex-1 flex-col">
          <span className="pl-[calc(0.5rem+1px)] text-xs font-medium text-muted-foreground">{label}</span>
          <InlineTitle
            className="-mt-0.5"
            value={item.title}
            label={`Tên ${label}`}
            disabled={locked}
            onSave={(title) => run(() => updateItem(courseId, item.id, { title }))}
          />
        </div>
        <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold', chip.className)}>
          <chip.icon className="size-3.5" aria-hidden />
          {chip.text}
        </span>
        {item.type === 'lecture' ? (
          <Button variant="outline" size="sm" className="w-30" aria-expanded={open} onClick={() => toggleItem(item.id)}>
            {item.lectureKind ? (
              <>
                Nội dung
                <ChevronDown data-icon="inline-end" className={cn('transition-transform', open && 'rotate-180')} />
              </>
            ) : (
              <>
                <Plus data-icon="inline-start" />
                Nội dung
              </>
            )}
          </Button>
        ) : item.type === 'quiz' || item.type === 'coding_exercise' ? (
          <GuardedLink
            href={`/instructor/courses/${courseId}/manage/${item.type === 'quiz' ? 'quizzes' : 'exercises'}/${item.id}`}
            transitionTypes={item.type === 'quiz' ? ['nav-forward'] : undefined} // trang soạn quiz trượt vào từ phải (PageSlide)
            className={buttonVariants({ variant: 'outline', size: 'sm', className: 'w-30' })}
          >
            {item.type === 'quiz' ? 'Soạn câu hỏi' : 'Soạn bài tập'}
          </GuardedLink>
        ) : (
          <Button variant="outline" size="sm" className="w-30" disabled title="Sắp có">
            Soạn câu hỏi
          </Button>
        )}
        {/* Desktop: hiện khi hover/focus cho gọn; màn cảm ứng (không hover) luôn hiện. */}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Xoá ${label}`}
          disabled={locked}
          onClick={remove}
          className="sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          <Trash2 />
        </Button>
      </div>
      {open && <LectureDetailPanel item={item} />}
    </li>
  );
}
