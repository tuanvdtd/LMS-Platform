import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogHref, countFilters, curriculumSummary, formatHoursMinutes, parseCatalogParams } from './catalog.ts';

test('formatHoursMinutes', () => {
  assert.equal(formatHoursMinutes(0), '0 phút');
  assert.equal(formatHoursMinutes(59), '1 phút');
  assert.equal(formatHoursMinutes(2412), '40 phút');
  assert.equal(formatHoursMinutes(3601), '1 giờ');
  assert.equal(formatHoursMinutes(1), '1 phút');
  assert.equal(formatHoursMinutes(3600), '1 giờ');
  assert.equal(formatHoursMinutes(5400), '1 giờ 30 phút');
});

test('parseCatalogParams: bỏ giá trị lạ, page mặc định 1', () => {
  assert.deepEqual(parseCatalogParams({ q: ' react ', level: 'expert', sort: 'popular', page: 'x', price: 'free' }), {
    q: 'react',
    sort: 'popular',
    price: 'free',
    page: 1,
  });
});

test('catalogHref: đổi bộ lọc thì về trang 1, bỏ tham số mặc định', () => {
  assert.equal(catalogHref('/courses', { q: 'go', page: 3 }, { level: ['beginner'] }), '/courses?q=go&level=beginner');
  assert.equal(catalogHref('/courses', { q: 'go', page: 1 }, { page: 2 }), '/courses?q=go&page=2');
  assert.equal(catalogHref('/courses', { sort: 'popular', page: 1 }, { sort: 'newest' }), '/courses');
});

test('sort relevance: mặc định khi có từ khoá, vô nghĩa khi không có', () => {
  assert.equal(parseCatalogParams({ q: 'react', sort: 'relevance' }).sort, 'relevance');
  assert.equal(parseCatalogParams({ sort: 'relevance' }).sort, undefined);
  assert.equal(catalogHref('/courses', { q: 'react', page: 1 }, { sort: 'relevance' }), '/courses?q=react');
  assert.equal(catalogHref('/courses', { q: 'react', page: 1 }, { sort: 'newest' }), '/courses?q=react&sort=newest');
  assert.equal(catalogHref('/courses', { q: 'react', sort: 'newest', page: 1 }, { q: undefined }), '/courses');
  assert.equal(catalogHref('/courses', { q: 'react', sort: 'relevance', page: 1 }, { q: undefined }), '/courses');
});

test('curriculumSummary đếm cả quiz, bài code; thời lượng chỉ tính bài giảng', () => {
  const it = (type: 'lecture' | 'quiz' | 'practice_test' | 'coding_exercise', durationSec: number) => ({ id: '', title: '', type, durationSec, isPreview: false });
  assert.equal(
    curriculumSummary([it('lecture', 1200), it('lecture', 600), it('quiz', 0), it('coding_exercise', 0), it('practice_test', 2700)]),
    '2 bài giảng · 1 quiz · 1 bài code · kiểm tra cuối khoá · 30 phút',
  );
  assert.equal(curriculumSummary([it('lecture', 0)]), '1 bài giảng');
});

test('bộ lọc nhiều lựa chọn đi qua URL rồi đọc lại vẫn nguyên', () => {
  const params = { level: ['beginner' as const, 'advanced' as const], price: 'free' as const, lang: 'en' as const, page: 1 };
  const href = catalogHref('/courses', params, {});
  assert.equal(href, '/courses?level=beginner,advanced&price=free&lang=en');
  assert.deepEqual(parseCatalogParams(Object.fromEntries(new URLSearchParams(href.split('?')[1]))), params);
  assert.equal(countFilters(params), 4);
  assert.equal(parseCatalogParams({ level: 'expert', lang: 'fr' }).level, undefined);
});
