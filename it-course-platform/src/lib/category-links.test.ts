import assert from 'node:assert/strict';
import { test } from 'node:test';
import { categoryHref, homesOfTopic, topicHref, topicShortName, uniqueTopics } from './category-links.ts';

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

const sub = (slug: string, ...topics: string[]) => ({ id: slug, slug, name: slug, courseCount: 1, topics: topics.map((t) => ({ id: t, slug: t, name: t, courseCount: 1 })) });

test('topic nằm ở nhiều danh mục con chỉ tính một lần', () => {
  assert.deepEqual(uniqueTopics([sub('a', 'blender', 'css'), sub('b', 'css', 'unity')]).map((t) => t.slug), ['blender', 'css', 'unity']);
});

test('danh mục xếp chủ đề cao nhất đứng đầu', () => {
  const l1 = (slug: string, ...children: ReturnType<typeof sub>[]) => ({ id: slug, slug, name: slug, courseCount: 1, children });
  const tree = [l1('ai', sub('ml', 'pytorch', 'python')), l1('dev', sub('lang', 'python', 'java'))];
  assert.deepEqual(homesOfTopic(tree, 'python').map((h) => [h.l1.slug, h.l2.slug]), [['dev', 'lang'], ['ai', 'ml']]);
  assert.deepEqual(homesOfTopic(tree, 'go'), []);
});
