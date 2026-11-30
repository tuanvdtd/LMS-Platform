import { describe, expect, it } from 'vitest';
import { createReportSchema } from './moderation.schemas.js';
import { topReason } from './report-rules.js';

const ID = '0190a5b2-7c1e-7000-8000-000000000001';

describe('topReason', () => {
  it('lấy lý do nhiều nhất; hoà thì theo thứ tự hiển thị', () => {
    expect(topReason(['spam', 'copyright', 'spam'])).toBe('spam');
    expect(topReason(['other', 'copyright'])).toBe('copyright');
    expect(topReason([])).toBeNull();
  });
  it('chỉ một báo cáo có hại cũng thành lý do chính', () => {
    expect(topReason(['spam', 'spam', 'harmful'])).toBe('harmful');
  });
});

describe('createReportSchema', () => {
  const base = { targetType: 'course', targetId: ID, reason: 'spam' } as const;
  it('mô tả tuỳ chọn, cắt khoảng trắng, rỗng thành undefined', () => {
    expect(createReportSchema.parse({ ...base, detail: '   ' }).detail).toBeUndefined();
    expect(createReportSchema.parse({ ...base, detail: ' a ' }).detail).toBe('a');
  });
  it('lý do "khác" bắt buộc mô tả', () => {
    expect(createReportSchema.safeParse({ ...base, reason: 'other' }).success).toBe(false);
    expect(createReportSchema.safeParse({ ...base, reason: 'other', detail: 'x' }).success).toBe(true);
  });
  it('chặn loại đối tượng ngoài khoá/bài, mô tả quá 1000, ký tự NUL', () => {
    expect(createReportSchema.safeParse({ ...base, targetType: 'review' }).success).toBe(false);
    expect(createReportSchema.safeParse({ ...base, detail: 'a'.repeat(1001) }).success).toBe(false);
    expect(createReportSchema.safeParse({ ...base, detail: 'a\u0000' }).success).toBe(false);
  });
});
