import { resumeItem } from './resume-item.js';

const items = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
const pick = (last: string | null, ...done: string[]) => resumeItem(items, last, (id) => done.includes(id))?.id ?? null;

describe('resumeItem', () => {
  it('bài mở gần nhất chưa xong → mở lại bài đó', () => expect(pick('c', 'a')).toBe('c'));
  it('bài mở gần nhất đã xong → bài chưa xong kế sau', () => expect(pick('b', 'a', 'b')).toBe('c'));
  it('phía sau xong hết → quay lại bài đầu còn bỏ dở', () => expect(pick('d', 'a', 'c', 'd')).toBe('b'));
  it('chưa mở bài nào hoặc bài đó đã bị gỡ → bài đầu chưa xong', () => {
    expect(pick(null, 'a')).toBe('b');
    expect(pick('x', 'a')).toBe('b');
  });
  it('xong cả khoá → bài mở gần nhất, không có thì bài đầu', () => {
    expect(pick('c', 'a', 'b', 'c', 'd')).toBe('c');
    expect(pick(null, 'a', 'b', 'c', 'd')).toBe('a');
  });
  it('khoá chưa có bài → null', () => expect(resumeItem([], null, () => false)).toBeNull());
});
