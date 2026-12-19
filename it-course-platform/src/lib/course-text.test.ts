import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textBlocks } from './course-text.ts';

test('tách đoạn và danh sách gạch đầu dòng', () => {
  assert.deepEqual(textBlocks('Mở đầu.\n\nBạn sẽ học:\n• Một\n• Hai\nKết.\n\n- Ba'), [
    { type: 'p', text: 'Mở đầu.' },
    { type: 'p', text: 'Bạn sẽ học:' },
    { type: 'ul', items: ['Một', 'Hai'] },
    { type: 'p', text: 'Kết.' },
    { type: 'ul', items: ['Ba'] },
  ]);
});

test('dấu gạch giữa câu không phải danh sách; chuỗi rỗng không ra khối', () => {
  assert.deepEqual(textBlocks('REST - GraphQL'), [{ type: 'p', text: 'REST - GraphQL' }]);
  assert.deepEqual(textBlocks(' \n\n '), []);
});
