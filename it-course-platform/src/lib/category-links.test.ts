import assert from 'node:assert/strict';
import { test } from 'node:test';
import { categoryHref, topicHref, topicShortName } from './category-links.ts';

test('link danh mục cấp 1 và cấp 2', () => {
  assert.equal(categoryHref('development'), '/courses/development');
  assert.equal(categoryHref('development', 'web-development'), '/courses/development/web-development');
});

test('link topic', () => {
  assert.equal(topicHref('javascript'), '/topic/javascript');
});

test('topicShortName bỏ phần chú thích cuối tên', () => {
  assert.equal(topicShortName('C# (ngôn ngữ lập trình)'), 'C#');
  assert.equal(topicShortName('Tối ưu hóa tăng cường truy xuất (RAG)'), 'RAG');
  assert.equal(topicShortName('Chứng chỉ mạng Cisco (CCNA) cấp hội viên'), 'Chứng chỉ mạng Cisco (CCNA) cấp hội viên');
  assert.equal(topicShortName('Python'), 'Python');
});
