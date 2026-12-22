import assert from 'node:assert/strict';
import { test } from 'node:test';
import { durationText, instantOf, nextSlot, TIMES, windowProblem } from './coupon-window.ts';

const day = Date.parse('2026-12-22T00:00:00+07:00');
const D = 86_400_000;

test('instantOf: giờ VN', () => {
  assert.equal(instantOf(day, '20:30'), Date.parse('2026-12-22T20:30:00+07:00'));
});

test('nextSlot: luôn sau hiện tại và nằm trên một mốc chọn được', () => {
  assert.equal(nextSlot(instantOf(day, '19:49')), instantOf(day, '20:00'));
  assert.equal(nextSlot(instantOf(day, '20:00')), instantOf(day, '20:15'));
  assert.equal(nextSlot(instantOf(day, '23:50')), day + D);
  assert.deepEqual([TIMES[0], TIMES[1], TIMES[95], TIMES[96]], ['00:00', '00:15', '23:45', '23:59']);
});

test('windowProblem: giờ bắt đầu đã qua quá 4 phút thì chặn', () => {
  assert.equal(windowProblem(day, day + D, 'free', day + 4 * 60_000), null);
  assert.ok(windowProblem(day, day + D, 'free', day + 4 * 60_000 + 1));
});

test('windowProblem: kết thúc sau bắt đầu, đúng giới hạn từng loại', () => {
  assert.ok(windowProblem(day, day, 'free', day));
  assert.equal(windowProblem(day, day + 5 * D, 'free', day), null);
  assert.ok(windowProblem(day, day + 5 * D + 1, 'free', day));
  assert.equal(windowProblem(day, day + 31 * D, 'fixed_price', day), null);
  assert.ok(windowProblem(day, day + 31 * D + 1, 'fixed_price', day));
});

test('durationText', () => {
  assert.equal(durationText(2 * D + 3 * 3_600_000 + 60_000), '2 ngày 3 giờ');
  assert.equal(durationText(90 * 60_000), '1 giờ 30 phút');
});
