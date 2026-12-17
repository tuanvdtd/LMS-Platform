import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasBottomTabs, isNavActive, nextBarHidden } from './member-nav.ts';

test('mục đang mở', () => {
  assert.ok(isNavActive('/', '/'));
  assert.ok(isNavActive('/home', '/'));
  assert.ok(!isNavActive('/blog', '/'));
  assert.ok(isNavActive('/blog/bai-1', '/blog'));
  assert.ok(isNavActive('/course/js', '/courses'));
  assert.ok(isNavActive('/skills/react', '/skills'));
  assert.ok(!isNavActive('/skills-x', '/skills'));
});

test('thanh tab nhường chỗ ở trang đã có thanh đáy', () => {
  for (const p of ['/course/js', '/cart', '/checkout/success', '/messages/1', '/skills/react']) assert.ok(!hasBottomTabs(p), p);
  for (const p of ['/', '/courses', '/messages', '/skills', '/settings']) assert.ok(hasBottomTabs(p), p);
});

test('ẩn thanh trên theo hướng cuộn', () => {
  assert.equal(nextBarHidden(false, 300, 200), true);
  assert.equal(nextBarHidden(true, 200, 300), false);
  assert.equal(nextBarHidden(true, 303, 300), true);
  assert.equal(nextBarHidden(true, 40, 300), false);
});
