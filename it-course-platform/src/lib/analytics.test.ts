import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dayLabel, deltaPct, fmtShare, monthLabel, weekLabel, fmtPct, givenName, lastActiveText, personalize, withinDays } from './analytics.ts';

test('định dạng số kiểu Việt Nam', () => {
  assert.equal(fmtPct(34.5), '34,5%');
  assert.equal(fmtPct(null), '—');
});

test('tên gọi + thay {ten}', () => {
  assert.equal(givenName('Nguyễn Thị  Mai '), 'Mai');
  assert.equal(personalize('Chào {ten}, {ten} ơi', 'Lê Văn An'), 'Chào An, An ơi');
});

test('lần hoạt động cuối + trong khoảng ngày', () => {
  const now = new Date('2026-11-21T12:00:00Z');
  assert.equal(lastActiveText(null, now), 'Chưa vào học');
  assert.equal(lastActiveText('2026-11-21T01:00:00Z', now), 'Hôm nay');
  assert.equal(lastActiveText('2026-11-18T11:00:00Z', now), '3 ngày trước');
  assert.equal(withinDays('2026-11-15T13:00:00Z', 7, now), true);
  assert.equal(withinDays('2026-11-13T11:00:00Z', 7, now), false);
});

test('fmtShare / deltaPct / nhãn thời gian', () => {
  assert.equal(fmtShare(0.345), '34,5%');
  assert.equal(fmtShare(null), '—');
  assert.equal(deltaPct(110, 100), 10);
  assert.equal(deltaPct(5, 0), undefined);
  assert.equal(dayLabel('2026-11-24'), '24/11');
  assert.equal(weekLabel('2026-11-23'), '23/11');
  assert.equal(monthLabel('2026-11'), 'T11/26');
});
