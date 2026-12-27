import assert from 'node:assert/strict';
import { test } from 'node:test';
import { afterSignIn, safeRedirect, withRedirect } from './safe-redirect.ts';

test('giữ đường dẫn nội bộ', () => {
  assert.equal(safeRedirect('/my-learning'), '/my-learning');
  assert.equal(safeRedirect('/courses?q=a'), '/courses?q=a');
});

test('chặn open redirect và giá trị rỗng', () => {
  for (const v of [
    '//evil.com',
    '/\\evil.com',
    'https://evil.com',
    'evil',
    '',
    null,
    undefined,
    '/\t/evil.com',
    '/\n/evil.com',
    '/\t\\evil.com',
  ]) {
    assert.equal(safeRedirect(v), '/', String(v));
  }
});

test('withRedirect gắn ?redirect= khi có đích hợp lệ', () => {
  assert.equal(withRedirect('/register', '/course/react?action=add-to-cart'), '/register?redirect=%2Fcourse%2Freact%3Faction%3Dadd-to-cart');
  assert.equal(withRedirect('/login', undefined), '/login');
  assert.equal(withRedirect('/login', '/'), '/login');
  assert.equal(withRedirect('/login', '//evil.com'), '/login');
});

test('đăng nhập xong: admin và moderator vào khu quản trị, trừ khi có đích được phép', () => {
  for (const role of ['admin', 'moderator', 'user,instructor,admin']) {
    for (const to of [undefined, '/', '/home', '/teach', '/cart', '/learn/react/lecture/1?t=5', '/instructor#x', '//evil.com']) {
      assert.equal(afterSignIn({ role }, to), '/admin', `${role} ${to}`);
    }
    for (const to of ['/admin/reports?tab=open', '/course/react', '/courses?q=a', '/blog/bai-viet#comments', '/u/1']) {
      assert.equal(afterSignIn({ role }, to), to, `${role} ${to}`);
    }
  }
});

test('đăng nhập xong: học viên, giảng viên và người chưa rõ vai trò giữ nguyên đích', () => {
  for (const user of [undefined, { role: null }, { role: 'user' }, { role: 'user,instructor' }]) {
    assert.equal(afterSignIn(user, undefined), '/');
    assert.equal(afterSignIn(user, '/cart'), '/cart');
    assert.equal(afterSignIn(user, '//evil.com'), '/');
  }
});
