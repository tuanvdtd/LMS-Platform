import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addTopic, domainsOf, removeTopic, setPrimary, toggleDomain } from './course-topics.ts';

const t = (id: string) => ({ id, slug: id, name: id.toUpperCase() });
const ids = (list: { id: string; isPrimary: boolean }[]) => list.map((x) => `${x.id}${x.isPrimary ? '*' : ''}`);

test('topic đầu tiên tự là chủ đề chính, các topic sau không', () => {
  const list = addTopic(addTopic([], t('a')), t('b'));
  assert.deepEqual(ids(list), ['a*', 'b']);
});

test('thêm khi đủ 3 hoặc trùng → giữ nguyên', () => {
  const full = [t('a'), t('b'), t('c')].reduce(addTopic, []);
  assert.equal(addTopic(full, t('d')), full);
  assert.equal(addTopic(full, t('a')), full);
});

test('xoá chủ đề chính → topic đầu còn lại lên thay', () => {
  const list = [t('a'), t('b'), t('c')].reduce(addTopic, []);
  assert.deepEqual(ids(removeTopic(list, 'a')), ['b*', 'c']);
});

test('xoá topic phụ → chủ đề chính giữ nguyên; xoá hết → rỗng', () => {
  const list = [t('a'), t('b')].reduce(addTopic, []);
  assert.deepEqual(ids(removeTopic(list, 'b')), ['a*']);
  assert.deepEqual(removeTopic(removeTopic(list, 'a'), 'b'), []);
});

test('setPrimary chuyển chủ đề chính, đúng 1', () => {
  const list = [t('a'), t('b'), t('c')].reduce(addTopic, []);
  assert.deepEqual(ids(setPrimary(list, 'c')), ['a', 'b', 'c*']);
});

test('phần kiến thức: tích, bỏ tích không để lại khác biệt; bỏ chủ đề thì bỏ luôn phần của nó', () => {
  const d = (id: string, topicId: string) => ({ id, name: id, topicId });
  const list = [d('1', 'a'), d('3', 'b')];
  assert.deepEqual(toggleDomain(toggleDomain(list, d('1', 'a')), d('1', 'a')), list);
  assert.deepEqual(toggleDomain(list, d('2', 'a')).map((x) => x.id), ['1', '2', '3']);
  assert.deepEqual(domainsOf(list, addTopic([], t('b'))).map((x) => x.id), ['3']);
});
