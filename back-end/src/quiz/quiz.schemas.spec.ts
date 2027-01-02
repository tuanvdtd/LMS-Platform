import { describe, expect, it } from 'vitest';
import { questionSchema } from './quiz.schemas.js';

const parse = (...contents: string[]) =>
  questionSchema.safeParse({
    type: 'single_choice',
    stem: '1 + 1 = ?',
    options: contents.map((content, i) => ({ content, isCorrect: i === 0 })),
  });
const issues = (...contents: string[]) => parse(...contents).error?.issues.map((i) => [i.path, i.message]);

describe('questionSchema: đáp án trùng', () => {
  it('trùng sau khi bỏ khoảng trắng → lỗi ở đáp án đứng sau', () => {
    expect(issues('2', '3', ' 2 ')).toEqual([[['options', 2, 'content'], 'Đáp án này bị trùng']]);
  });
  it('chỉ khác hoa thường → hợp lệ', () => {
    expect(parse('Let', 'let').success).toBe(true);
  });
  it('hai ô cùng trống → chỉ báo thiếu nội dung', () => {
    expect(issues('', '  ')).toEqual([
      [['options', 0, 'content'], 'Nhập nội dung đáp án'],
      [['options', 1, 'content'], 'Nhập nội dung đáp án'],
    ]);
  });
});
