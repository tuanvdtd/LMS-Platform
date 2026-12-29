// Checklist "đã sẵn sàng gửi duyệt". Hàm thuần: đợt 4 dùng lại
// khi gửi duyệt. Định giá/khuyến mại thêm ở đợt 4.
export const MIN_OBJECTIVES = 4;
export const MIN_DESCRIPTION_WORDS = 200;
export const MIN_PUBLISHED_LECTURES = 5;
export const MIN_VIDEO_MINUTES = 30;

export type ChecklistKey = 'goals' | 'curriculum' | 'basics';
export type ChecklistMissing = { message: string; anchor: string };
export type ChecklistItem = { key: ChecklistKey; done: boolean; missing: ChecklistMissing[] };

export type ChecklistInput = {
  title: string;
  subtitle: string | null;
  description: string | null;
  level: string | null;
  thumbnailUrl: string | null;
  learningObjectives: string[];
  requirements: string[];
  targetAudience: string[];
  hasPrimaryTopic: boolean;
  categoryDepth: 1 | 2 | null;
  publishedLectureCount: number;
  videoSeconds: number;
  processingVideos: number; // bài đã xuất bản có video đang encode HLS
  failedVideos: number; // bài đã xuất bản có video encode lỗi
};

export function countWords(text: string | null): number {
  return (text ?? '').trim().split(/\s+/).filter(Boolean).length;
}

type ContentStats = { published: number; videoSeconds: number };

// Chỉ tính phần bị giảm: khoá vốn đã dưới mức tối thiểu vẫn sửa và thêm bài được.
export function minimumShortfall(before: ContentStats, after: ContentStats): string | null {
  const parts: string[] = [];
  if (after.published < MIN_PUBLISHED_LECTURES && after.published < before.published)
    parts.push(`${MIN_PUBLISHED_LECTURES - after.published} bài giảng`);
  if (after.videoSeconds < MIN_VIDEO_MINUTES * 60 && after.videoSeconds < before.videoSeconds)
    parts.push(`${Math.ceil(MIN_VIDEO_MINUTES - after.videoSeconds / 60)} phút video`);
  return parts.length ? parts.join(' và ') : null;
}

const item = (key: ChecklistKey, missing: ChecklistMissing[]): ChecklistItem => ({
  key,
  done: missing.length === 0,
  missing,
});

export function buildChecklist(c: ChecklistInput): ChecklistItem[] {
  const goals: ChecklistMissing[] = [];
  if (c.learningObjectives.length < MIN_OBJECTIVES)
    goals.push({
      message: `Cần thêm ${MIN_OBJECTIVES - c.learningObjectives.length} mục tiêu học tập`,
      anchor: 'objectives',
    });
  if (c.requirements.length < 1) goals.push({ message: 'Cần ít nhất 1 yêu cầu', anchor: 'requirements' });
  if (c.targetAudience.length < 1)
    goals.push({ message: 'Cần ít nhất 1 đối tượng học viên', anchor: 'audience' });

  const curriculum: ChecklistMissing[] = [];
  if (c.publishedLectureCount < MIN_PUBLISHED_LECTURES)
    curriculum.push({
      message: `Cần thêm ${MIN_PUBLISHED_LECTURES - c.publishedLectureCount} bài giảng đã xuất bản`,
      anchor: 'curriculum',
    });
  const minVideoSeconds = MIN_VIDEO_MINUTES * 60;
  if (c.videoSeconds < minVideoSeconds)
    curriculum.push({
      message: `Cần thêm ${Math.ceil((minVideoSeconds - c.videoSeconds) / 60)} phút video`,
      anchor: 'curriculum',
    });

  if (c.processingVideos > 0)
    curriculum.push({
      message: `Còn ${c.processingVideos} video đang được xử lý, chưa thể gửi duyệt`,
      anchor: 'curriculum',
    });
  if (c.failedVideos > 0)
    curriculum.push({ message: `${c.failedVideos} video xử lý thất bại, vui lòng thay video khác`, anchor: 'curriculum' });

  // Tiêu đề luôn có (tạo/PATCH đều bắt 1–60 ký tự) nên không có dòng "thiếu tiêu đề".
  const basics: ChecklistMissing[] = [];
  if (!c.subtitle?.trim()) basics.push({ message: 'Thiếu phụ đề', anchor: 'subtitle' });
  const words = countWords(c.description);
  if (words < MIN_DESCRIPTION_WORDS)
    basics.push({ message: `Mô tả còn thiếu ${MIN_DESCRIPTION_WORDS - words} từ`, anchor: 'description' });
  if (!c.level) basics.push({ message: 'Chưa chọn cấp độ', anchor: 'level' });
  if (c.categoryDepth !== 2) basics.push({ message: 'Chưa chọn thể loại con', anchor: 'category' });
  if (!c.hasPrimaryTopic) basics.push({ message: 'Chưa chọn chủ đề', anchor: 'topic' });
  if (!c.thumbnailUrl) basics.push({ message: 'Chưa có ảnh bìa', anchor: 'thumbnail' });

  return [item('goals', goals), item('curriculum', curriculum), item('basics', basics)];
}
