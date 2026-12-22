import { closableAt, isClosable, openPeriods, periodEnd } from './period.js';

describe('periodEnd', () => {
  it('= 00:00 ngày 1 tháng sau theo giờ Việt Nam (UTC+7)', () => {
    expect(periodEnd('2026-09').toISOString()).toBe('2026-09-30T17:00:00.000Z');
    expect(periodEnd('2026-12').toISOString()).toBe('2026-12-31T17:00:00.000Z');
  });
});

describe('closableAt / isClosable', () => {
  it('= 00:00 ngày 8 tháng sau giờ VN, kể cả qua năm', () => {
    expect(closableAt('2026-12').toISOString()).toBe('2027-01-07T17:00:00.000Z');
  });
  it('mở đúng lúc sang ngày 8', () => {
    expect(isClosable('2026-09', new Date('2026-10-07T16:59:59Z'))).toBe(false);
    expect(isClosable('2026-09', new Date('2026-10-07T17:00:00Z'))).toBe(true);
    expect(isClosable('2026-10', new Date('2026-10-20T00:00:00Z'))).toBe(false);
  });
});

describe('openPeriods', () => {
  const now = new Date('2026-12-31T18:00:00Z'); // 01:00 01/01/2027 giờ VN
  it('từ sau kỳ đã chốt cuối tới tháng hiện tại, mới nhất trước', () => {
    expect(openPeriods('2026-11', now)).toEqual(['2027-01', '2026-12']);
    expect(openPeriods('2026-12', now)).toEqual(['2027-01']);
  });
  it('chưa chốt kỳ nào → tháng trước và tháng này', () => {
    expect(openPeriods(null, now)).toEqual(['2027-01', '2026-12']);
  });
});
