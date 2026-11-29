import assert from 'node:assert/strict';
import { test } from 'node:test';
import { highlight } from './search-highlight.ts';

const marked = (text: string, q: string) =>
  highlight(text, q)
    .map((p) => (p.hit ? `[${p.text}]` : p.text))
    .join('');

test('tô phần đầu từ khớp, không dấu khớp có dấu', () => {
  assert.equal(marked('Học máy cơ bản', 'hoc ma'), '[Học] [má]y cơ bản');
  assert.equal(marked('React Native', 'rea'), '[Rea]ct Native');
  assert.equal(marked('Đồ hoạ', 'do'), '[Đồ] hoạ');
});

test('không tô giữa từ, giữ nguyên chữ gốc', () => {
  assert.equal(marked('TypeScript for JavaScript', 'script'), 'TypeScript for JavaScript');
  assert.equal(marked('Node.js & C++', 'node.js c++'), '[Node].[js] & [C++]');
});

test('chữ dạng tổ hợp (NFD) tô kèm dấu', () => {
  const nfd = 'Học máy'.normalize('NFD');
  assert.equal(highlight(nfd, 'hoc')[0].text, 'Học'.normalize('NFD'));
});

test('không có từ khoá thì trả nguyên văn', () => {
  assert.deepEqual(highlight('React', ''), [{ text: 'React', hit: false }]);
});
