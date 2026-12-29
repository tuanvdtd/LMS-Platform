import { mergeChange, noticeOf } from './content-notice.js';

const course = { slug: 'react-co-ban', title: 'React cơ bản' };
const item = { id: 'a', title: 'Hooks' };
const none = { added: [], updated: [] };

describe('mergeChange', () => {
  it('gom nhiều bài, mỗi bài chỉ tính một lần', () => {
    const one = mergeChange(none, 'a', 'added');
    const two = mergeChange(mergeChange(one, 'b', 'added'), 'c', 'updated');
    expect(two).toEqual({ added: ['a', 'b'], updated: ['c'] });
    expect(mergeChange(two, 'c', 'updated')).toEqual(two);
  });

  it('bài mới chưa đọc mà thay nội dung tiếp thì vẫn là bài mới', () => {
    const one = mergeChange(none, 'a', 'added');
    expect(mergeChange(one, 'a', 'updated')).toEqual(one);
  });
});

describe('noticeOf', () => {
  it('một bài: nêu tên bài, mở thẳng bài đó', () => {
    expect(noticeOf(course, item, { added: ['a'], updated: [] })).toEqual({
      title: 'Khoá học React cơ bản có nội dung mới',
      body: 'Bài giảng mới: "Hooks"',
      link: '/learn/react-co-ban/lecture/a',
    });
    expect(noticeOf(course, item, { added: [], updated: ['a'] }).body).toBe('Bài "Hooks" vừa được cập nhật nội dung');
  });

  it('nhiều bài: nêu số bài, mở khoá học', () => {
    expect(noticeOf(course, item, { added: ['a', 'b'], updated: ['c'] })).toMatchObject({
      body: '2 bài giảng mới, 1 bài được cập nhật nội dung',
      link: '/learn/react-co-ban',
    });
    expect(noticeOf(course, item, { added: [], updated: ['a', 'c'] }).body).toBe('2 bài được cập nhật nội dung');
  });
});
