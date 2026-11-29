import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitOf } from './teach-data.ts';

test('chia đúng khi chia hết', () => {
  assert.deepEqual(splitOf(499_000, 70), { you: 349_300, platform: 149_700 });
  assert.deepEqual(splitOf(299_000, 65), { you: 194_350, platform: 104_650 });
});

test('phần lẻ về nền tảng', () => {
  assert.deepEqual(splitOf(99_999, 70), { you: 69_999, platform: 30_000 });
});
