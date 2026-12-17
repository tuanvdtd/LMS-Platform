import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isLearnerPath, isPrivatePath } from './private-routes.ts';

test('trang riêng tư: đúng prefix và trang con', () => {
  for (const p of [
    '/my-learning', '/my-learning/x', '/cart', '/orders', '/settings', '/skills', '/certificates',
    '/notifications', '/messages', '/messages/abc', '/learn/react/1', '/onboarding', '/checkout/success',
    '/instructor', '/instructor/courses/1/manage/basics', '/admin', '/admin/payouts', '/home',
    '/posts', '/posts/abc/edit',
  ]) {
    assert.equal(isPrivatePath(p), true, p);
  }
});

test('trang công khai, kể cả path chỉ trùng phần đầu chữ', () => {
  for (const p of [
    '/', '/courses', '/courses/development', '/course/react', '/topic/react', '/instructors/1', '/u/1', '/search',
    '/teach', '/verify/ABC123', '/login', '/register', '/forgot-password', '/reset-password',
    '/learning-x', '/carts', '/instructors', '/administrator', '/homework', '/blog', '/blog/bai-viet', '/postsx',
  ]) {
    assert.equal(isPrivatePath(p), false, p);
  }
});

test('trang của học viên và giảng viên; trang chung và khu quản trị thì không', () => {
  for (const p of ['/skills', '/skills/javascript', '/cart', '/learn/react/lecture/1', '/instructor/courses', '/checkout/success']) {
    assert.equal(isLearnerPath(p), true, p);
  }
  for (const p of ['/', '/home', '/courses', '/course/react', '/blog', '/notifications', '/posts/abc/edit', '/teach', '/admin/skill-bank']) {
    assert.equal(isLearnerPath(p), false, p);
  }
});
