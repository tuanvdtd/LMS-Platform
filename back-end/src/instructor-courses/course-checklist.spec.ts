import {
  buildChecklist,
  type ChecklistInput,
  countWords,
  minimumShortfall,
} from './course-checklist.js';

const complete: ChecklistInput = {
  title: 'React',
  subtitle: 'Từ số 0',
  description: 'từ '.repeat(200),
  level: 'beginner',
  thumbnailUrl: 'https://cdn.example.com/t.png',
  learningObjectives: ['a', 'b', 'c', 'd'],
  requirements: ['r'],
  targetAudience: ['t'],
  hasPrimaryTopic: true,
  categoryDepth: 2,
  publishedLectureCount: 5,
  videoSeconds: 30 * 60,
  processingVideos: 0,
  failedVideos: 0,
};

const empty: ChecklistInput = {
  title: 'React',
  subtitle: null,
  description: null,
  level: null,
  thumbnailUrl: null,
  learningObjectives: [],
  requirements: [],
  targetAudience: [],
  hasPrimaryTopic: false,
  categoryDepth: null,
  publishedLectureCount: 0,
  videoSeconds: 0,
  processingVideos: 0,
  failedVideos: 0,
};

const byKey = (input: ChecklistInput) =>
  Object.fromEntries(buildChecklist(input).map((i) => [i.key, i]));

describe('countWords', () => {
  it('rỗng / null / chỉ khoảng trắng → 0', () => {
    expect(countWords(null)).toBe(0);
    expect(countWords('')).toBe(0);
    expect(countWords('   \n\t ')).toBe(0);
  });
  it('nhiều khoảng trắng liên tiếp không sinh từ rỗng', () => {
    expect(countWords('  một   hai\n\tba  ')).toBe(3);
  });
});

describe('buildChecklist', () => {
  it('đủ điều kiện → 3 mục done, thứ tự goals, curriculum, basics', () => {
    expect(buildChecklist(complete)).toEqual([
      { key: 'goals', done: true, missing: [] },
      { key: 'curriculum', done: true, missing: [] },
      { key: 'basics', done: true, missing: [] },
    ]);
  });

  it('khoá trống → goals thiếu đủ 3 ý', () => {
    expect(byKey(empty).goals).toEqual({
      key: 'goals',
      done: false,
      missing: [
        { message: 'Cần thêm 4 mục tiêu học tập', anchor: 'objectives' },
        { message: 'Cần ít nhất 1 yêu cầu', anchor: 'requirements' },
        { message: 'Cần ít nhất 1 đối tượng học viên', anchor: 'audience' },
      ],
    });
  });

  it('khoá trống → curriculum thiếu bài giảng và phút video', () => {
    expect(byKey(empty).curriculum.missing).toEqual([
      { message: 'Cần thêm 5 bài giảng đã xuất bản', anchor: 'curriculum' },
      { message: 'Cần thêm 30 phút video', anchor: 'curriculum' },
    ]);
  });

  it('khoá trống → basics thiếu đủ 6 ý theo đúng thứ tự', () => {
    expect(byKey(empty).basics.missing).toEqual([
      { message: 'Thiếu phụ đề', anchor: 'subtitle' },
      { message: 'Mô tả còn thiếu 200 từ', anchor: 'description' },
      { message: 'Chưa chọn cấp độ', anchor: 'level' },
      { message: 'Chưa chọn thể loại con', anchor: 'category' },
      { message: 'Chưa chọn chủ đề', anchor: 'topic' },
      { message: 'Chưa có ảnh bìa', anchor: 'thumbnail' },
    ]);
  });

  it('sát ngưỡng: thiếu đúng 1', () => {
    const c = byKey({
      ...complete,
      learningObjectives: ['a', 'b', 'c'],
      description: 'từ '.repeat(199),
      publishedLectureCount: 4,
      videoSeconds: 30 * 60 - 1,
    });
    expect(c.goals.missing).toEqual([{ message: 'Cần thêm 1 mục tiêu học tập', anchor: 'objectives' }]);
    expect(c.basics.missing).toEqual([{ message: 'Mô tả còn thiếu 1 từ', anchor: 'description' }]);
    expect(c.curriculum.missing).toEqual([
      { message: 'Cần thêm 1 bài giảng đã xuất bản', anchor: 'curriculum' },
      { message: 'Cần thêm 1 phút video', anchor: 'curriculum' },
    ]);
  });

  it('còn video đang xử lý / xử lý lỗi → curriculum thiếu, nêu số video', () => {
    const c = byKey({ ...complete, processingVideos: 2, failedVideos: 1 }).curriculum;
    expect(c.done).toBe(false);
    expect(c.missing.map((m) => m.message)).toEqual([
      'Còn 2 video đang được xử lý, chưa thể gửi duyệt',
      '1 video xử lý thất bại, vui lòng thay video khác',
    ]);
  });

  it('category cấp 1 không tính; phụ đề chỉ khoảng trắng coi như thiếu', () => {
    const c = byKey({ ...complete, categoryDepth: 1, subtitle: '   ' });
    expect(c.basics.done).toBe(false);
    expect(c.basics.missing.map((m) => m.anchor)).toEqual(['subtitle', 'category']);
  });
});

describe('minimumShortfall', () => {
  const at = (published: number, minutes: number) => ({ published, videoSeconds: minutes * 60 });

  it('sau thao tác vẫn đủ 5 bài và 30 phút → cho qua', () => {
    expect(minimumShortfall(at(6, 40), at(5, 30))).toBeNull();
  });

  it('tụt xuống dưới 5 bài → nêu số bài còn thiếu', () => {
    expect(minimumShortfall(at(5, 60), at(3, 50))).toBe('2 bài giảng');
  });

  it('tụt xuống dưới 30 phút → nêu số phút còn thiếu, làm tròn lên', () => {
    expect(minimumShortfall(at(8, 30), { published: 8, videoSeconds: 30 * 60 - 61 })).toBe('2 phút video');
  });

  it('tụt cả hai → nêu cả hai', () => {
    expect(minimumShortfall(at(5, 30), at(4, 25))).toBe('1 bài giảng và 5 phút video');
  });

  it('vốn đã dưới mức tối thiểu: giữ nguyên hoặc tăng thì cho qua, giảm thêm thì chặn', () => {
    expect(minimumShortfall(at(7, 20), at(7, 20))).toBeNull();
    expect(minimumShortfall(at(7, 20), at(7, 25))).toBeNull();
    expect(minimumShortfall(at(7, 20), at(7, 19))).toBe('11 phút video');
  });

  it('chỉ nêu chỉ số bị giảm, không nêu chỉ số vốn đã thiếu', () => {
    expect(minimumShortfall(at(5, 20), at(4, 20))).toBe('1 bài giảng');
  });
});
